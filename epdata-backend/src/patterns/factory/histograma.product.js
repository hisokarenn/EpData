import ExportProduct from './export.product.js';

class HistogramaProduct extends ExportProduct {
  exportar(dadosCalculados) {
    // Aqui estruturamos os metadados necessários para o React Native renderizar localmente ou em buffer
    const { media, desvioPadrao } = dadosCalculados.resultados;
    
    console.log(`[Factory Product] Gerando estrutura binária/gráfica do Histograma...`);

    return {
      mimeType: "image/png",
      extension: ".png",
      // Simulando a saída de um buffer de imagem gerado pelo servidor
      data: `BASE64_SIMULADA_HISTOGRAMA_MEDIA_${media}_DESVIO_${desvioPadrao}`,
      metadata: {
        title: "Histograma de Distribuição de Frequências",
        config: { type: 'bar', datasetFill: true }
      }
    };
  }
}

export default HistogramaProduct;