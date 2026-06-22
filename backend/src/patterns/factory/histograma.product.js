import ExportProduct from './export.product.js';

class HistogramaProduct extends ExportProduct {
  constructor(format = 'PNG') {
    super();
    this.format = format;
  }

  exportar(dadosCalculados) {
    const matrizFrequencias = dadosCalculados?.matrizFrequencias || [];
    const resultados = dadosCalculados?.resultados || {};
    const nomeDataset = dadosCalculados?.nomeDataset || 'Dataset';
    const graficoSelecionado = dadosCalculados?.graficoSelecionado || 'HISTOGRAMA';

    let csvContent = '';
    if (graficoSelecionado === 'HISTOGRAMA') {
      csvContent = 'Classe,Limite_Inferior,Limite_Superior,Frequencia_Absoluta,Frequencia_Relativa,Frequencia_Acumulada\n';
      matrizFrequencias.forEach((item, index) => {
        csvContent += `K${index + 1},${item.li ?? ''},${item.ls ?? ''},${item.fi ?? ''},${item.fr ?? ''},${item.Fac ?? ''}\n`;
      });
    } else {
      csvContent = 'Classe,Frequencia_Acumulada\n0,0\n';
      matrizFrequencias.forEach((item, index) => {
        csvContent += `K${index + 1},${item.Fac ?? ''}\n`;
      });
    }

    const base64Data = Buffer.from(csvContent, 'utf-8').toString('base64');

    return {
      mimeType: 'text/csv',
      extension: '.csv',
      base64Data,
      metadata: {
        title: `${graficoSelecionado === 'HISTOGRAMA' ? 'Histograma' : 'Ogiva'} - ${nomeDataset}`,
        format: 'CSV',
        linhas: matrizFrequencias.length,
      }
    };
  }
}

export default HistogramaProduct;
