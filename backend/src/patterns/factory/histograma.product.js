import ExportProduct from './export.product.js';

class HistogramaProduct extends ExportProduct {
  constructor(format = 'PNG') {
    super();
    this.format = format;
  }

  exportar(dadosCalculados) {
    const resultados = dadosCalculados?.resultados || dadosCalculados || {};
    const media = resultados?.media || resultados?.dadosGerais?.media || 'N/A';
    const desvioPadrao = resultados?.desvioPadrao || resultados?.dadosGerais?.desvioPadrao || 'N/A';

    console.log(`[Factory Product] Gerando estrutura ${this.format} do Histograma...`);

    const isJpg = this.format === 'JPG';
    return {
      mimeType: isJpg ? "image/jpeg" : "image/png",
      extension: isJpg ? ".jpg" : ".png",
      data: `BASE64_SIMULADA_HISTOGRAMA_MEDIA_${media}_DESVIO_${desvioPadrao}_FORMATO_${this.format}`,
      metadata: {
        title: "Histograma de Distribuição de Frequências",
        format: this.format,
        config: { type: 'bar', datasetFill: true }
      }
    };
  }
}

export default HistogramaProduct;
