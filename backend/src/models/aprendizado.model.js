import DatabaseSingleton from '../patterns/singleton/database.singleton.js';

class AprendizadoModel {

  async buscarAulas() {

    const db =
      await DatabaseSingleton.getInstance();

    return db.all(`
      SELECT *
      FROM aulas
      WHERE ativo = 1
      ORDER BY ordem
    `);
  }

  async buscarApostilas() {

    const db =
      await DatabaseSingleton.getInstance();

    return db.all(`
      SELECT *
      FROM apostilas
      WHERE ativo = 1
    `);
  }
}

export default new AprendizadoModel();
