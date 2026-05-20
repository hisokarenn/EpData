import ExportCreator from './export.creator.js';
import HistogramaProduct from './histograma.product.js';
import RelatorioPdfProduct from './relatorio-pdf.product.js';

class ConcreteExportCreator extends ExportCreator {
  criarExport(formatType) {
    switch (formatType.toUpperCase()) {
      case 'HISTOGRAMA_PNG':
        return new HistogramaProduct();
      case 'RELATORIO_PDF':
        return new RelatorioPdfProduct();
      default:
        throw new Error(`O formato de exportação/gráfico '${formatType}' não é suportado pelo EpData.`);
    }
  }
}

export default new ConcreteExportCreator();