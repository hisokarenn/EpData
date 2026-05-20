import DatabaseSingleton from './src/patterns/singleton/database.singleton.js';

async function inspectDatabase() {
  console.log('\n🔍 --- INSPECIONANDO O BANCO DE DADOS (SQLite Singleton) ---');
  
  try {
    // Obtém a conexão direta usando o padrão correto
    const db = await DatabaseSingleton.getInstance();

    // 1. Consulta a tabela de Metadados (datasets)
    const datasets = await db.all('SELECT * FROM datasets ORDER BY created_at DESC');
    
    console.log(`\n📊 TABELA 'datasets' (${datasets.length} registros encontrados):`);
    if (datasets.length === 0) {
      console.log('  ⚠️ Nenhum dataset cadastrado ainda.');
    } else {
      console.table(datasets);
    }

    // 2. Consulta a tabela de Valores Indexados (dataset_values)
    const values = await db.all(`
      SELECT dv.id, dv.dataset_id, d.label, dv.row_index, dv.col_index, dv.value 
      FROM dataset_values dv
      JOIN datasets d ON dv.dataset_id = d.id
      LIMIT 15
    `);

    console.log(`\n🔢 TABELA 'dataset_values' (Exibindo as primeiras 15 coordenadas):`);
    if (values.length === 0) {
      console.log('  ⚠️ Nenhum valor numérico armazenado.');
    } else {
      console.table(values);
    }

  } catch (error) {
    console.error('❌ Erro ao inspecionar tabelas:', error);
  } finally {
    console.log('\n🏁 --- FIM DA INSPEÇÃO ---\n');
    process.exit(0);
  }
}

inspectDatabase();