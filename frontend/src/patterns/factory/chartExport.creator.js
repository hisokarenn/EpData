// src/patterns/factory/chartExport.creator.js
//
// Factory Method: escolhe a Strategy concreta certa (PNG/JPG/PDF) dado o
// formato solicitado, espelhando o mesmo padrão do ExportCreator do backend
// (src/patterns/factory/export.creator.js).

import {
  PngChartExportStrategy,
  JpgChartExportStrategy,
  PdfChartExportStrategy,
} from './chartExport.strategy.js';

export default class ChartExportCreator {
  /**
   * Factory Method Clássico
   */
  factoryMethod(formatType) {
    switch (formatType.toUpperCase()) {
      case 'PNG':
        return new PngChartExportStrategy();
      case 'JPG':
      case 'JPEG':
        return new JpgChartExportStrategy();
      case 'PDF':
        return new PdfChartExportStrategy();
      default:
        throw new Error(`Formato de exportação "${formatType}" não suportado.`);
    }
  }

  /**
   * Lógica de negócio unificada para gerar o artefato final de exportação.
   *
   * @param {object} capture - resultado da captura da view (base64, width, height)
   * @param {object} contexto - { nomeDataset, tipoGrafico, tabelaFrequencias, medidas }
   * @param {string} formatType - 'PNG' | 'JPG' | 'PDF'
   */
  async gerarArquivo(capture, contexto, formatType) {
    const strategy = this.factoryMethod(formatType);
    const resultado = await strategy.gerar(capture, contexto);

    const safeLabel = (contexto?.nomeDataset || 'grafico').replace(/[^a-zA-Z0-9_-]/g, '_');
    const nomeArquivo = `epdata_${safeLabel}_${Date.now()}.${resultado.extension}`;

    return {
      nomeArquivo,
      base64Data: resultado.base64Data,
      mimeType: resultado.mimeType,
      extension: resultado.extension,
    };
  }
}