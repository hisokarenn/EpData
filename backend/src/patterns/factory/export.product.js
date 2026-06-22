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