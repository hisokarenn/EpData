
import DatabaseSingleton from '../patterns/singleton/database.singleton.js';
import { randomUUID } from 'crypto';

class DatasetModel {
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
  async findById(id) {
    const db = await DatabaseSingleton.getInstance();

    return await db.get(
      `
    SELECT *
    FROM datasets
    WHERE id = ?
    `,
      [id]
    );
  }

  async updateById(id, { label, matrix }) {
    const db = await DatabaseSingleton.getInstance();

    return await db.run(
      `
    UPDATE datasets
    SET
      label = ?,
      row_count = ?,
      raw_data = ?
    WHERE id = ?
    `,
      [
        label,
        matrix.length,
        JSON.stringify(matrix),
        id
      ]
    );
  }

  async findMetadataById(id) {
    const db = await DatabaseSingleton.getInstance();
    return await db.get('SELECT label FROM datasets WHERE id = ?', [id]);
  }

  async findAll() {
    const db = await DatabaseSingleton.getInstance();
    return await db.all('SELECT * FROM datasets ORDER BY created_at DESC');
  }

  async deleteById(id) {
    const db = await DatabaseSingleton.getInstance();
    return await db.run('DELETE FROM datasets WHERE id = ?', [id]);
  }
}

export default new DatasetModel();