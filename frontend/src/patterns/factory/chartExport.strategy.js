import * as Print from 'expo-print';

export const MIN_DPI = 300;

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

export class PdfChartExportStrategy extends ChartExportStrategy {
  async gerar(capture, contexto = {}) {
    const html = this._montarHtml(capture, contexto);
    const resultado = await Print.printToFileAsync({ html, base64: true });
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