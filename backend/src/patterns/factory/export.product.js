import ExcelJS from 'exceljs';

export default class ExportProduct {

  async format(values) {
    throw new Error("O método format() deve ser implementado.");
  }
  getExtension() {
    throw new Error("O método getExtension() deve ser implementado.");
  }
  getMimeType() {
    throw new Error("O método getMimeType() deve ser implementado.");
  }
}

// Produto Concreto 1: CSV
export class CsvExportProduct extends ExportProduct {
  async format(values) {
    return values.join('\n');
  }
  getExtension() {
    return 'csv';
  }
  getMimeType() {
    return 'text/csv';
  }
}

// Produto Concreto 2: XLSX
export class XlsxExportProduct extends ExportProduct {
  async format(values) {
    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet('Dataset');

    worksheet.columns = [
      { header: 'Valor', key: 'valor', width: 18 },
    ];

    values.forEach((valor) => {
      worksheet.addRow({ valor });
    });

    // writeBuffer() retorna um Buffer/ArrayBuffer com o .xlsx completo e válido
    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }
  getExtension() {
    return 'xlsx';
  }
  getMimeType() {
    return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  }
}