
import DatabaseSingleton from '../patterns/singleton/database.singleton.js';
import { randomUUID } from 'crypto';

class DatasetModel {
  //Salva os metadados do dataset e sua matriz de valores em uma transação segura
  async create({ label, sourceType, headers, matrix }) {
    const db = await DatabaseSingleton.getInstance();

    const datasetId = randomUUID();

    await db.run(
      `
      INSERT INTO datasets
      (
        id,
        label,
        source_type,
        row_count,
        col_count,
        raw_data
      )
      VALUES (?, ?, ?, ?, ?, ?)
    `,
      [
        datasetId,
        label,
        sourceType,
        matrix.length,
        headers.length,
        JSON.stringify(matrix)
      ]
    );

    return datasetId;
  }

  async findValuesById(id) {
    const db = await DatabaseSingleton.getInstance();

    return await db.get(
        `
      SELECT raw_data
      FROM datasets
      WHERE id = ?
    `,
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