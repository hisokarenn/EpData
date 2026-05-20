import ExportProduct from './export.product.js';

class RelatorioPdfProduct extends ExportProduct {
  exportar(dadosCalculados) {
    console.log(`[Factory Product] Compilando relatório analítico no formato PDF...`);
    
    const { resultados, formulas, tipoDados } = dadosCalculados;

    // Estrutura hierárquica simulando o payload pronto para um gerador como o 'pdfkit'
    return {
      mimeType: "application/pdf",
      extension: ".pdf",
      data: `BUFFER_SIMULADO_PDF_EPDATA_REPORT`,
      contentDocument: {
        header: "Universidade Federal do Amazonas - Instituto de Ciências Exatas e Tecnologia",
        title: `Relatório de Análise Estatística - Base: ${tipoDados}`,
        summary: resultados,
        educationalFormulas: formulas
      }
    };
  }
}

export default RelatorioPdfProduct;