import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import fs from 'fs';

class DatabaseSingleton {
  constructor() {
    if (DatabaseSingleton.instance) {
      return DatabaseSingleton.instance;
    }

    this.db = null;
    this.isInitializing = false;
    DatabaseSingleton.instance = this;
  }

  // Retorna estritamente a conexão ativa do banco de dados
  async getInstance() {
    if (!this.db) {
      await this.init();
    }
    return this.db; // Retorna a conexão aberta do SQLite direto!
  }

  // Inicializa a conexão física de forma segura contra concorrência
  async init() {
    if (this.db) return this.db;
    if (this.isInitializing) return; // Evita múltiplas chamadas simultâneas no boot

    this.isInitializing = true;

    try {
      const dbDir = path.resolve('./database');
      if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir);
      }

      const dbPath = path.join(dbDir, 'epdata.sqlite');

      this.db = await open({
        filename: dbPath,
        driver: sqlite3.Database
      });

      console.log(`[Database] Conexão única estabelecida com sucesso (Singleton).`);

      await this._createTables();
      return this.db;
    } catch (error) {
      console.error('[Database] Erro crítico ao inicializar o banco:', error);
      throw error;
    } finally {
      this.isInitializing = false;
    }
  }

  async _createTables() {
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS datasets (
        id TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        source_type TEXT NOT NULL,
        row_count INTEGER NOT NULL,
        col_count INTEGER NOT NULL,
        raw_data TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS dataset_values (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        dataset_id TEXT NOT NULL,
        row_index INTEGER NOT NULL,
        col_index INTEGER NOT NULL,
        value REAL NOT NULL,
        FOREIGN KEY (dataset_id) REFERENCES datasets(id) ON DELETE CASCADE
      );
    `);

    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS aulas (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        descricao TEXT,
        duracao TEXT,
        video_url TEXT NOT NULL,
        ordem INTEGER NOT NULL,
        ativo INTEGER DEFAULT 1
      );
    `);
    
    await this.db.exec(`
      CREATE TABLE IF NOT EXISTS aulas (
        id TEXT PRIMARY KEY,
        titulo TEXT NOT NULL,
        descricao TEXT,
        duracao TEXT,
        video_url TEXT NOT NULL,
        ordem INTEGER NOT NULL,
        ativo INTEGER DEFAULT 1
      );
    `);
  }
}

const instance = new DatabaseSingleton();
export default instance;