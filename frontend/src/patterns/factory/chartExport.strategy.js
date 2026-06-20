// src/patterns/factory/chartExport.strategy.js
//
// Strategy Pattern: cada formato de exportação de gráfico (PNG/JPG/PDF) sabe
// como transformar uma captura de tela (base64) em um arquivo final pronto
// para salvar em disco. Espelha o mesmo padrão usado no backend
// (export.product.js), mantendo a consistência arquitetural do projeto.

import * as Print from 'expo-print';

// RNF07: resolução mínima de 300 DPI. react-native-view-shot não tem opção
// de "DPI" diretamente — a captura é controlada via width/height em pixels
// físicos (ver chartExport.service.js), usando esta constante como alvo.
export const MIN_DPI = 300;

// Interface/Classe Base da Strategy
export default class ChartExportStrategy {
  /**
   * @param {object} capture - { base64, width, height } resultado da captura da view
   * @param {object} contexto - { nomeDataset, tabelaFrequencias, medidas, tipoGrafico }
   * @returns {Promise<{ base64Data: string, extension: string, mimeType: string }>}
   */
  // eslint-disable-next-line no-unused-vars
  async gerar(capture, contexto) {
    throw new Error('O método gerar() deve ser implementado.');
  }

  getExtension() {
    throw new Error('O método getExtension() deve ser implementado.');
  }

  getMimeType() {
    throw new Error('O método getMimeType() deve ser implementado.');
  }
}

// Estratégia concreta: PNG
// A captura já é feita diretamente em PNG pelo serviço (ver chartExport.service.js),
// então aqui só repassamos o base64 recebido.
export class PngChartExportStrategy extends ChartExportStrategy {
  async gerar(capture) {
    return {
      base64Data: capture.base64,
      extension: this.getExtension(),
      mimeType: this.getMimeType(),
    };
  }
  getExtension() {
    return 'png';
  }
  getMimeType() {
    return 'image/png';
  }
}

// Estratégia concreta: JPG
// A captura já é feita diretamente em JPG pelo serviço, então aqui também
// só repassamos o base64. Mantemos a classe separada (em vez de reaproveitar
// a de PNG) porque cada formato é uma estratégia própria e independente —
// isso facilita adicionar regras específicas de JPG no futuro (ex: marca d'água)
// sem mexer no PNG.
export class JpgChartExportStrategy extends ChartExportStrategy {
  async gerar(capture) {
    return {
      base64Data: capture.base64,
      extension: this.getExtension(),
      mimeType: this.getMimeType(),
    };
  }
  getExtension() {
    return 'jpg';
  }
  getMimeType() {
    return 'image/jpeg';
  }
}

// Estratégia concreta: PDF
// Monta um relatório simples em HTML (capa + imagem do gráfico + tabela de
// frequências + medidas estatísticas) e usa expo-print para rasterizar
// esse HTML em um PDF real, salvo localmente.
export class PdfChartExportStrategy extends ChartExportStrategy {
  async gerar(capture, contexto = {}) {
    const html = this._montarHtml(capture, contexto);
    const resultado = await Print.printToFileAsync({ html, base64: true });

    // printToFileAsync com base64:true normalmente já devolve o conteúdo
    // pronto em resultado.base64. Como fallback (caso alguma plataforma não
    // popule esse campo), lemos o arquivo gerado em resultado.uri diretamente.
    const base64Data = resultado.base64 || await this._lerComoBase64(resultado.uri);

    if (!base64Data) {
      throw new Error('Não foi possível gerar o conteúdo do PDF.');
    }

    return {
      base64Data,
      extension: this.getExtension(),
      mimeType: this.getMimeType(),
    };
  }

  async _lerComoBase64(uri) {
    if (!uri) return null;
    // Import local para não obrigar o restante do app a depender de
    // expo-file-system dentro desta strategy quando não for PDF.
    const { File } = await import('expo-file-system');
    const file = new File(uri);
    return file.base64Sync();
  }

  _montarHtml(capture, contexto) {
    const {
      nomeDataset = 'Dataset',
      tipoGrafico = 'Gráfico',
      tabelaFrequencias = [],
      medidas = {},
      geradoEm = new Date(),
    } = contexto;

    const linhasTabela = tabelaFrequencias
      .map((item, index) => `
        <tr>
          <td>K${index + 1}</td>
          <td>${item.fi ?? '-'}</td>
          <td>${item.Fac ?? '-'}</td>
        </tr>
      `)
      .join('');

    const linhasMedidas = Object.entries(medidas || {})
      .map(([chave, valor]) => `
        <tr>
          <td>${chave}</td>
          <td>${typeof valor === 'number' ? valor.toFixed(4) : valor}</td>
        </tr>
      `)
      .join('');

    return `
      <html>
        <head>
          <meta charset="utf-8" />
          <style>
            @page { margin: 24px; }
            body {
              font-family: 'Helvetica Neue', Arial, sans-serif;
              color: #1B4332;
              padding: 16px;
            }
            h1 { font-size: 22px; margin-bottom: 4px; }
            .subtitle { color: #555; font-size: 12px; margin-bottom: 20px; }
            img { width: 100%; max-width: 680px; display: block; margin: 0 auto 24px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 24px; }
            th, td {
              border: 1px solid #ccc;
              padding: 6px 10px;
              font-size: 12px;
              text-align: left;
            }
            th { background-color: #F4FAF3; color: #1B4332; }
            .section-title { font-size: 14px; font-weight: bold; margin: 18px 0 8px; }
          </style>
        </head>
        <body>
          <h1>Relatório — ${nomeDataset}</h1>
          <div class="subtitle">
            ${tipoGrafico} · gerado em ${geradoEm.toLocaleString('pt-BR')}
          </div>

          <img src="data:image/png;base64,${capture.base64}" />

          <div class="section-title">Tabela de Frequências</div>
          <table>
            <thead>
              <tr><th>Classe</th><th>Frequência (fᵢ)</th><th>Freq. Acumulada (F_ac)</th></tr>
            </thead>
            <tbody>
              ${linhasTabela || '<tr><td colspan="3">Sem dados</td></tr>'}
            </tbody>
          </table>

          <div class="section-title">Medidas Estatísticas</div>
          <table>
            <tbody>
              ${linhasMedidas || '<tr><td colspan="2">Sem dados</td></tr>'}
            </tbody>
          </table>
        </body>
      </html>
    `;
  }

  getExtension() {
    return 'pdf';
  }
  getMimeType() {
    return 'application/pdf';
  }
}