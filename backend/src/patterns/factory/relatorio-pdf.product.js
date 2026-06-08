import ExportProduct from './export.product.js';

class RelatorioPdfProduct extends ExportProduct {
  exportar(dadosCalculados) {
    const resultados = dadosCalculados?.resultados || dadosCalculados || {};
    const nomeDataset = dadosCalculados?.nomeDataset || 'EpData';
    const matrizFrequencias = dadosCalculados?.matrizFrequencias || [];

    // Gera relatório como CSV estruturado (exportação funcional sem dependência de lib PDF)
    const dataAtual = new Date().toLocaleString('pt-BR');
    let csvContent = `Relatório Estatístico EpData\n`;
    csvContent += `Dataset:,${nomeDataset}\n`;
    csvContent += `Gerado em:,${dataAtual}\n\n`;

    csvContent += `MEDIDAS DESCRITIVAS\n`;
    csvContent += `Métrica,Valor\n`;
    if (resultados.media !== undefined) csvContent += `Média,${resultados.media}\n`;
    if (resultados.mediana !== undefined) csvContent += `Mediana,${resultados.mediana}\n`;
    if (resultados.moda !== undefined) csvContent += `Moda,${Array.isArray(resultados.moda) ? resultados.moda.join(' | ') : resultados.moda}\n`;
    if (resultados.variancia !== undefined) csvContent += `Variância,${resultados.variancia}\n`;
    if (resultados.desvioPadrao !== undefined) csvContent += `Desvio Padrão,${resultados.desvioPadrao}\n`;
    if (resultados.coeficienteVariacao !== undefined) csvContent += `Coef. de Variação (%),${resultados.coeficienteVariacao}\n`;

    if (matrizFrequencias.length > 0) {
      csvContent += `\nTABELA DE FREQUÊNCIAS\n`;
      csvContent += `Classe,Li,Ls,fi,fr,Fac\n`;
      matrizFrequencias.forEach((item, i) => {
        csvContent += `K${i + 1},${item.li ?? ''},${item.ls ?? ''},${item.fi ?? ''},${item.fr ?? ''},${item.Fac ?? ''}\n`;
      });
    }

    const base64Data = Buffer.from(csvContent, 'utf-8').toString('base64');

    return {
      mimeType: 'text/csv',
      extension: '.csv',
      base64Data,
      metadata: {
        title: `Relatório Estatístico - ${nomeDataset}`,
        format: 'CSV',
        geradoEm: dataAtual,
      }
    };
  }
}

export default RelatorioPdfProduct;
