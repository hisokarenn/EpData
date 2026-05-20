
import DatabaseSingleton from '../patterns/singleton/database.singleton.js';
import { randomUUID } from 'crypto';

class DatasetModel {
  //Salva os metadados do dataset e sua matriz de valores em uma transação segura
  async create({ label, sourceType, headers, matrix }) {
    const db = await DatabaseSingleton.getInstance();
    const datasetId = randomUUID();

    await db.run('BEGIN TRANSACTION');

    try {
      // 1. Insere na tabela 'datasets'
      await db.run(
        `INSERT INTO datasets (id, label, source_type, row_count, col_count) VALUES (?, ?, ?, ?, ?)`,
        [datasetId, label, sourceType, matrix.length, headers.length]
      );

      // 2. Prepara e insere na tabela 'dataset_values'
      const insertValueStmt = await db.prepare(
        `INSERT INTO dataset_values (dataset_id, row_index, col_index, value) VALUES (?, ?, ?, ?)`
      );

      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          await insertValueStmt.run([datasetId, r, c, matrix[r][c]]);
        }
      }

      await insertValueStmt.finalize();
      await db.run('COMMIT');
      
      return datasetId;
    } catch (error) {
      await db.run('ROLLBACK');
      throw error;
    }
  }

//Busca todas as coordenadas (linhas e colunas) de um dataset específico pelo ID
  async findValuesById(id) {
    const db = await DatabaseSingleton.getInstance();
    return await db.all(
      'SELECT row_index, col_index, value FROM dataset_values WHERE dataset_id = ? ORDER BY row_index, col_index',
      [id]
    );
  }

  //Busca os metadados (como o nome da etiqueta/label) de um dataset
  async findMetadataById(id) {
    const db = await DatabaseSingleton.getInstance();
    return await db.get('SELECT label FROM datasets WHERE id = ?', [id]);
  }

  //Lista todos os datasets salvos no histórico
  async findAll() {
    const db = await DatabaseSingleton.getInstance();
    return await db.all('SELECT * FROM datasets ORDER BY created_at DESC');
  }

  //Deleta um dataset e seus valores em cascata
  async deleteById(id) {
    const db = await DatabaseSingleton.getInstance();
    return await db.run('DELETE FROM datasets WHERE id = ?', [id]);
  }
}

export default new DatasetModel();