import fs from 'fs';
import readline from 'readline';
import { randomUUID } from 'crypto';
import DatasetModel from '../models/dataset.model.js';

class DatasetService {
  async validateAndProcessCSV(filePath) {
    return new Promise((resolve, reject) => {
      const parsedData = [];
      let isFirstLine = true;
      let headers = [];
      let hasError = false;

      const fileStream = fs.createReadStream(filePath);
      const rl = readline.createInterface({
        input: fileStream,
        crlfDelay: Infinity
      });

      rl.on('line', (line) => {
        if (hasError) return;
        const columns = line.split(/[;,]/).map(col => col.trim());

        if (isFirstLine) {
          headers = columns;
          isFirstLine = false;
          return;
        }

        if (columns.length === 0 || (columns.length === 1 && columns[0] === '')) {
          return;
        }

        for (let i = 0; i < columns.length; i++) {
          const value = columns[i];
          if (value === '' || value.toLowerCase() === 'nan' || value.toLowerCase() === 'null') {
            hasError = true;
            rl.close();
            fileStream.destroy();
            this._deleteTmpFile(filePath);
            return reject(new Error(`Base não tratada encontrada. Célula vazia ou nula detectada.`));
          }

          const numericValue = Number(value.replace(',', '.'));
          if (isNaN(numericValue)) {
            hasError = true;
            rl.close();
            fileStream.destroy();
            this._deleteTmpFile(filePath);
            return reject(new Error(`Formato Inválido. O caractere não numérico "${value}" foi encontrado.`));
          }
          columns[i] = numericValue;
        }
        parsedData.push(columns);
      });

      rl.on('close', async () => {
        if (!hasError) {
          this._deleteTmpFile(filePath);
          
          try {
            // PERSISTÊNCIA VIA SINGLETON
            const datasetId = await this.saveDatasetToDatabase({
              label: 'Upload CSV',
              sourceType: 'FILE',
              headers,
              matrix: parsedData
            });

            resolve({
              id: datasetId,
              headers,
              rowCount: parsedData.length,
              colCount: headers.length,
              matrix: parsedData
            });
          } catch (dbError) {
            reject(new Error(`Erro ao salvar os dados validados no banco local: ${dbError.message}`));
          }
        }
      });

      fileStream.on('error', (err) => {
        this._deleteTmpFile(filePath);
        reject(err);
      });
    });
  }

  async processManualData(label, values) {
      if (values.length === 0) {
        throw new Error('A lista de valores inserida manualmente não pode estar vazia.');
      }

      const matrix = [];
      const validatedValuesForResponse = [];

      for (let i = 0; i < values.length; i++) {
        const element = values[i];

        // Se for um elemento composto (Dados Agrupados: [valor, frequencia])
        if (Array.isArray(element)) {
          if (element.length !== 2) {
            throw new Error(`O bloco na posição ${i} deve conter exatamente um par [valor, frequência].`);
          }
          
          const xi = Number(element[0]);
          const fi = Number(element[1]);

          if (isNaN(xi) || isNaN(fi)) {
            throw new Error(`Os componentes agrupados [${element[0]}, ${element[1]}] precisam ser estritamente numéricos.`);
          }

          matrix.push([xi, fi]);
          validatedValuesForResponse.push([xi, fi]);

        } else {
          // Se for um elemento isolado (Dados Não Agrupados: valor bruto)
          const numeric = Number(element);
          if (isNaN(numeric)) {
            throw new Error(`O valor manual "${element}" não é um número válido.`);
          }
          
          matrix.push([numeric]); // Salva como coluna única na matriz do banco
          validatedValuesForResponse.push(numeric);
        }
      }

      // PERSISTÊNCIA VIA SINGLETON
      // Se for dado não agrupado, salvamos com 1 coluna. Se for agrupado, com 2 colunas.
      const colCount = Array.isArray(values[0]) ? 2 : 1;
      const sourceType = 'MANUAL';

      const datasetId = await this.saveDatasetToDatabase({
        label,
        sourceType,
        headers: colCount === 2 ? ['valor_xi', 'frequencia_fi'] : [label],
        matrix
      });

      return {
        id: datasetId,
        label,
        values: validatedValuesForResponse
      };
    }


   //Método auxiliar para persistir os dados delegando a operação para o Model (MVC)
  async saveDatasetToDatabase({ label, sourceType, headers, matrix }) {
    // A lógica SQL foi encapsulada no Model, respeitando as camadas arquiteturais
    return await DatasetModel.create({ label, sourceType, headers, matrix });
  }

  _deleteTmpFile(filePath) {
    if (fs.existsSync(filePath)) {
      fs.unlink(filePath, (err) => {
        if (err) console.error(`[Aviso] Erro ao deletar arquivo temporário:`, err);
      });
    }
  }
}

export default new DatasetService();