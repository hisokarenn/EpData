import fs from 'fs';
import path from 'path';
import csvParser from 'csv-parser';
import XLSX from 'xlsx';
import ExportCreator from '../patterns/factory/export.creator.js';
import DatasetModel from '../models/dataset.model.js';

class DatasetService {
  async processManualData(label, values) {
    if (!values || !Array.isArray(values) || values.length === 0) {
      throw new Error("A lista de valores não pode estar vazia.");
    }

    const valoresTratados = values.map(v => {
      const num = Number(v);
      if (isNaN(num)) {
        throw new Error(`O valor '${v}' não é um número válido.`);
      }
      return num;
    });

    const headers = ['Valores'];
    const matrix = valoresTratados.map(elemento => [elemento]);

    const datasetId = await DatasetModel.create({
      label,
      sourceType: 'MANUAL',
      headers,
      matrix
    });

    return {
      id: datasetId,
      nome: label,
      label: label,
      linhas: valoresTratados.length,
      totalElementos: valoresTratados.length,
      colunas: 1
    };
  }

  async getDatasetById(id) {

    const dataset =
      await DatasetModel.findById(id);

    if (!dataset) {
      throw new Error('Dataset não encontrado.');
    }

    return {
      id: dataset.id,
      label: dataset.label,
      sourceType: dataset.source_type,
      rowCount: dataset.row_count,
      colCount: dataset.col_count,
      values: JSON.parse(dataset.raw_data)
    };
  }

  async updateDataset(id, label, values) {

    if (!values || !Array.isArray(values)) {
      throw new Error('Valores inválidos.');
    }

    const valoresTratados =
      values.map(v => {

        const numero = Number(v);

        if (isNaN(numero)) {
          throw new Error(
            `Valor inválido encontrado: ${v}`
          );
        }

        return numero;
      });

    const matrix =
      valoresTratados.map(
        valor => [valor]
      );

    await DatasetModel.updateById(
      id,
      {
        label,
        matrix
      }
    );

    return {
      success: true,
      id,
      label,
      linhas: matrix.length
    };
  }

  async validateAndProcessCSV(filePath) {
    const extension = path
      .extname(filePath)
      .toLowerCase()
      .replace('.', '');

    // XLSX
    if (extension === 'xlsx' || extension === 'xls') {
      try {
        const workbook = XLSX.readFile(filePath);
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const resultadosBrutos = XLSX.utils.sheet_to_json(
          worksheet,
          {
            header: 1,
            defval: null
          }
        );

        if (resultadosBrutos.length === 0) throw new Error("A planilha do Excel está vazia.");

        const nomeArquivo = filePath.split('/').pop().split('?')[0] || 'upload.xlsx';

        const allValues = [];
        for (let r = 0; r < resultadosBrutos.length; r++) {

          const row = resultadosBrutos[r];

          if (!Array.isArray(row)) continue;

          for (let c = 0; c < row.length; c++) {

            const valorRaw = row[c];

            if (
              valorRaw === undefined ||
              valorRaw === null ||
              valorRaw === ''
            ) {
              continue;
            }

            const valorStr =
              typeof valorRaw === 'string'
                ? valorRaw.trim().replace(',', '.')
                : String(valorRaw);

            const valorNumerico = Number(valorStr);

            if (
              Number.isNaN(valorNumerico) ||
              !Number.isFinite(valorNumerico)
            ) {
              throw new Error(
                `Base de dados não tratada detectada.\n` +
                `Valor inválido encontrado: '${valorRaw}' na linha ${r + 1}.\n` +
                `O sistema aceita apenas datasets previamente tratados contendo exclusivamente valores numéricos.`
              );
            }

            allValues.push(valorNumerico);
          }
        }

        if (allValues.length === 0) throw new Error("Nenhum dado numérico válido encontrado na planilha.");

        const headers = ['col_0'];
        const matrix =
          allValues.map(valor => [valor]);
        const datasetId = await DatasetModel.create({
          label: nomeArquivo,
          sourceType: 'XLSX',
          headers,
          matrix
        });

        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

        return { id: datasetId, nome: nomeArquivo, linhas: allValues.length, totalElementos: allValues.length };

      } catch (err) {
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        throw err;
      }
    }

    // CSV
    else {
      return new Promise((resolve, reject) => {
        const allValues = [];
        let hasError = false;
        let errorMsg = '';

        fs.createReadStream(filePath)
          .pipe(csvParser({ headers: false, skipLines: 0 }))

          .on('data', (data) => {
            if (hasError) return;

            const rowValues = Object.values(data);

            for (const rawVal of rowValues) {

              if (rawVal === undefined || rawVal === null) {
                continue;
              }

              let valorString = String(rawVal).trim();

              if (!valorString) {
                continue;
              }

              valorString = valorString.replace(',', '.');

              const valorNumerico = Number(valorString);

              if (isNaN(valorNumerico)) {

                hasError = true;

                errorMsg =
                  `Base de dados não tratada detectada.\n` +
                  `Valor inválido encontrado: '${rawVal}'.\n` +
                  `O sistema aceita apenas datasets previamente tratados contendo exclusivamente valores numéricos.`;

                return;
              }

              allValues.push(valorNumerico);
            }
          })

          .on('end', async () => {
            try {

              if (hasError) {
                throw new Error(errorMsg);
              }

              if (allValues.length < 2) {
                throw new Error(
                  'A base enviada não possui dados suficientes para análise estatística.'
                );
              }

              const nomeArquivo =
                filePath.split('/').pop().split('?')[0] || 'upload.csv';

              const headers = ['col_0'];

              const matrix =
                allValues.map(valor => [valor]);

              const datasetId = await DatasetModel.create({
                label: nomeArquivo,
                sourceType: 'CSV',
                headers,
                matrix
              });

              if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              }

              resolve({
                id: datasetId,
                nome: nomeArquivo,
                linhas: allValues.length,
                totalElementos: allValues.length
              });

            } catch (err) {

              if (fs.existsSync(filePath)) {
                fs.unlinkSync(filePath);
              }

              reject(err);
            }
          })

          .on('error', () => {

            if (fs.existsSync(filePath)) {
              fs.unlinkSync(filePath);
            }

            reject(
              new Error('Falha física na leitura do arquivo CSV.')
            );
          });
      });
    }
  }

  async exportarDataset(datasetId, formatType) {
    // 1. Busca os valores armazenados no banco através do Model
    const dataset = await DatasetModel.findById(datasetId);
    if (!dataset) throw new Error("Dataset não encontrado.");

   // Converte a string JSON contida em raw_data para array real antes do map
    const matrizValores = JSON.parse(dataset.raw_data);
    const valoresIsolados = matrizValores.map(linha => linha[0]);

    // 2. Utiliza a Factory para montar a estrutura física do arquivo
    const exportFactory = new ExportCreator();
    return await exportFactory.gerarArquivo(dataset.label, valoresIsolados, formatType);
  }

}


export default new DatasetService();
