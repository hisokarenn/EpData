import ExportCreator from './export.creator.js';
import HistogramaProduct from './histograma.product.js';
import RelatorioPdfProduct from './relatorio-pdf.product.js';

class ConcreteExportCreator extends ExportCreator {
  // CORREÇÃO BUG 6: suporta todos os formatos que o frontend envia (PNG, JPG, PDF)
  criarExport(formatType) {
    switch (formatType.toUpperCase()) {
      case 'PNG':
      case 'JPG':
      case 'HISTOGRAMA_PNG':
        return new HistogramaProduct(formatType.toUpperCase());
      case 'PDF':
      case 'RELATORIO_PDF':
        return new RelatorioPdfProduct();
      default:
        throw new Error(`O formato de exportação '${formatType}' não é suportado pelo EpData.`);
    }
  }
}

export default new ConcreteExportCreator();
