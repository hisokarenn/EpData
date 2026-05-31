import ExportProduct from './export.product.js';

class RelatorioPdfProduct extends ExportProduct {
  exportar(dadosCalculados) {
    const resultados = dadosCalculados?.resultados || dadosCalculados || {};

    console.log('[Factory Product] Gerando estrutura do Relatório PDF...');

    return {
      mimeType: "application/pdf",
      extension: ".pdf",
      data: `BASE64_SIMULADA_RELATORIO_PDF_DATASET_${dadosCalculados?.nomeDataset || 'EpData'}`,
      metadata: {
        title: "Relatório Estatístico EpData",
        format: "PDF",
        geradoEm: new Date().toISOString()
      }
    };
  }
}

export default RelatorioPdfProduct;
