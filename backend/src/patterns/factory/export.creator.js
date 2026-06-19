import { CsvExportProduct, XlsxExportProduct } from './export.product.js';

export default class ExportCreator {

  factoryMethod(formatType) {
    switch (formatType.toUpperCase()) {
      case 'CSV':
        return new CsvExportProduct();
      case 'XLSX':
        return new XlsxExportProduct();
      default:
        throw new Error(`Formato de exportação "${formatType}" não suportado.`);
    }
  }

  async gerarArquivo(label, values, formatType) {
    const produto = this.factoryMethod(formatType);
    const dadosFormatados = await produto.format(values);
    const safeLabel = label.replace(/[^a-zA-Z0-9_-]/g, '_');
    const nomeArquivo = `${safeLabel}_${Date.now()}.${produto.getExtension()}`;

    return {
      nomeArquivo,
      conteudo: dadosFormatados,
      mimeType: produto.getMimeType()
    };
  }
}