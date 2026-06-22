import { captureRef } from 'react-native-view-shot';
import { PixelRatio } from 'react-native';
import { File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import ChartExportCreator from '../patterns/factory/chartExport.creator.js';
import { MIN_DPI } from '../patterns/factory/chartExport.strategy.js';

const DPI_REFERENCIA_TELA = 96;
const FATOR_ESCALA_ALVO = MIN_DPI / DPI_REFERENCIA_TELA; // ≈ 3.125x

const MAX_DIMENSAO_CAPTURA_PX = 6000;

class ChartExportService {
  constructor() {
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

    const { width: largura = 0, height: altura = 0 } = dimensoesLogicas;
    const escalaDispositivo = PixelRatio.get();
    const larguraFisica = largura * escalaDispositivo;
    const alturaFisica = altura * escalaDispositivo;

    let opcoesCaptura = opcoesBase;

    if (larguraFisica > 0 && alturaFisica > 0) {
      let larguraAlvo = larguraFisica * FATOR_ESCALA_ALVO;
      let alturaAlvo = alturaFisica * FATOR_ESCALA_ALVO;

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

export default new ChartExportService();