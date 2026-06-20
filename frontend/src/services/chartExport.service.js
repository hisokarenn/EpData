// src/services/chartExport.service.js
//
// Singleton: instância única responsável por orquestrar todo o fluxo de
// exportação de gráficos — captura da view (react-native-view-shot),
// delegação para a Factory/Strategy correta (PNG/JPG/PDF), persistência
// local (expo-file-system, API nova) e compartilhamento (expo-sharing).
//
// RNF07 (300 DPI): react-native-view-shot não tem opção de "DPI" ou
// "pixelRatio" — a forma oficialmente documentada de controlar a resolução
// de saída é informar width/height em PIXELS FÍSICOS. O ref do <ViewShot>
// não expõe measure() (sua API imperativa só tem capture() — captureRef()
// continua sendo a forma oficial de capturar a partir desse ref, isso não
// muda), então a medição da view é feita do lado da tela via onLayout (ver
// useChartExport.js) e chega aqui já em pixels lógicos (dp). Convertemos
// para físicos com o PixelRatio do dispositivo e aplicamos um fator de
// escala extra para garantir que o resultado final atinja a densidade
// mínima exigida.

import { captureRef } from 'react-native-view-shot';
import { PixelRatio } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import ChartExportCreator from '../patterns/factory/chartExport.creator.js';
import { MIN_DPI } from '../patterns/factory/chartExport.strategy.js';

// react-native-view-shot não expõe uma opção "pixelRatio" — a forma
// oficialmente documentada de controlar a resolução final é passar width/height
// em PIXELS FÍSICOS (não em pixels lógicos/dp). Por isso calculamos o fator
// de escala necessário e aplicamos sobre as dimensões medidas da view.
const DPI_REFERENCIA_TELA = 96;
const FATOR_ESCALA_ALVO = MIN_DPI / DPI_REFERENCIA_TELA; // ≈ 3.125x

// RF09: agora o gráfico pode crescer livremente na horizontal (todas as
// classes/pontos, sem recorte de scroll — ver GraficoHistograma.screen.jsx),
// então width/altura física vindos do onLayout podem ser bem grandes com
// muitos dados. Sem um teto, width*escalaDispositivo*FATOR_ESCALA_ALVO pode
// gerar um bitmap grande o bastante pra estourar memória (principalmente ao
// embutir no PDF). Limitamos a maior dimensão a esse valor, reduzindo as
// duas proporcionalmente para não distorcer o gráfico — ainda assim bem
// acima do necessário pra manter nitidez em 300 DPI num documento normal.
const MAX_DIMENSAO_CAPTURA_PX = 6000;

class ChartExportService {
  constructor() {
    // Guarda contra múltiplas instâncias (Singleton).
    if (ChartExportService._instance) {
      return ChartExportService._instance;
    }
    this._creator = new ChartExportCreator();
    ChartExportService._instance = this;
  }

  /**
   * Captura a view do gráfico em alta resolução.
   *
   * RNF07 (300 DPI): recebemos as dimensões lógicas (dp) já medidas pela
   * tela via onLayout — captureRef(viewRef) continua sendo a forma correta
   * e oficial de capturar a partir do ref do <ViewShot>; o que muda é só a
   * origem do width/height: antes vinha de viewRef.current.measure() (que
   * não existe no ref encaminhado pelo ViewShot), agora vem do onLayout
   * disparado pela própria view (ver useChartExport.js).
   *
   * @param {React.RefObject} viewRef - ref do <ViewShot> que envolve o gráfico
   * @param {'PNG'|'JPG'} formatoCaptura
   * @param {{width: number, height: number}} dimensoesLogicas - dimensões em dp, capturadas via onLayout
   */
  async _capturarView(viewRef, formatoCaptura, dimensoesLogicas = {}) {
    if (!viewRef?.current) {
      throw new Error('Não há gráfico renderizado para exportar.');
    }

    const opcoesBase = {
      format: formatoCaptura === 'JPG' ? 'jpg' : 'png',
      quality: 1,
      result: 'base64',
    };

    // onLayout devolve dimensões em pixels lógicos (dp), assim como
    // measure() devolvia — a conversão para "pixels físicos do dispositivo"
    // via PixelRatio permanece a mesma de antes.
    const { width: largura = 0, height: altura = 0 } = dimensoesLogicas;
    const escalaDispositivo = PixelRatio.get();
    const larguraFisica = largura * escalaDispositivo;
    const alturaFisica = altura * escalaDispositivo;

    // Fallback de segurança: se a dimensão não tiver chegado a tempo (ex:
    // onLayout ainda não disparou quando o usuário tocou em exportar),
    // deixamos a lib usar o tamanho nativo da view sem forçar width/height,
    // em vez de gerar uma captura inválida.
    let opcoesCaptura = opcoesBase;

    if (larguraFisica > 0 && alturaFisica > 0) {
      let larguraAlvo = larguraFisica * FATOR_ESCALA_ALVO;
      let alturaAlvo = alturaFisica * FATOR_ESCALA_ALVO;

      // Teto de segurança: reduz width/height proporcionalmente (mesma
      // razão, sem distorcer) se a maior dimensão estourar o limite.
      const maiorDimensao = Math.max(larguraAlvo, alturaAlvo);
      if (maiorDimensao > MAX_DIMENSAO_CAPTURA_PX) {
        const fatorReducao = MAX_DIMENSAO_CAPTURA_PX / maiorDimensao;
        larguraAlvo *= fatorReducao;
        alturaAlvo *= fatorReducao;
      }

      opcoesCaptura = {
        ...opcoesBase,
        width: Math.round(larguraAlvo),
        height: Math.round(alturaAlvo),
      };
    }

    const base64 = await captureRef(viewRef, opcoesCaptura);

    return { base64 };
  }

  /**
   * Fluxo completo: captura -> gera artefato (Factory/Strategy) -> salva -> compartilha.
   *
   * @param {React.RefObject} viewRef
   * @param {'PNG'|'JPG'|'PDF'} formatType
   * @param {object} contexto - { nomeDataset, tipoGrafico, tabelaFrequencias, medidas }
   * @param {{width: number, height: number}} dimensoesLogicas - dimensões (dp) da view do gráfico, vindas do onLayout
   */
  async exportar(viewRef, formatType, contexto = {}, dimensoesLogicas = {}) {
    const formatoNormalizado = formatType.toUpperCase();

    // PDF embute a própria imagem capturada (sempre em PNG, para manter
    // qualidade máxima dentro do relatório); PNG/JPG capturam diretamente
    // no formato final solicitado.
    const formatoCaptura = formatoNormalizado === 'JPG' ? 'JPG' : 'PNG';
    const capture = await this._capturarView(viewRef, formatoCaptura, dimensoesLogicas);

    const arquivo = await this._creator.gerarArquivo(capture, contexto, formatoNormalizado);

    const arquivoDestino = new File(Paths.document, arquivo.nomeArquivo);
    arquivoDestino.write(arquivo.base64Data, { encoding: 'base64' });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(arquivoDestino.uri, {
        mimeType: arquivo.mimeType,
        dialogTitle: `Exportar ${contexto.tipoGrafico || 'Gráfico'} (${arquivo.extension.toUpperCase()})`,
      });
    }

    return arquivoDestino.uri;
  }
}

// Exporta a instância única (Singleton) — qualquer import deste módulo
// em qualquer parte do app recebe sempre o mesmo objeto.
export default new ChartExportService();