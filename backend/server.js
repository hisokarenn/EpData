import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import app from './src/app.js';
import DatabaseSingleton from './src/patterns/singleton/database.singleton.js';

const PORT = process.env.PORT || 3000;

function ensureLocalInfrastructure() {
  console.log('[Boot] Verificando infraestrutura de diretórios...');

  const foldersToEnsure = [
    path.resolve('./database'),    
    path.resolve('./tmp/uploads')
  ];

  foldersToEnsure.forEach(folderPath => {
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath, { recursive: true });
      console.log(`[Boot] Diretório criado com sucesso: ${path.relative(process.cwd(), folderPath)}`);
    }
  });
}

async function startServer() {
  try {
    ensureLocalInfrastructure();

    await DatabaseSingleton.getInstance();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`\n[Server] EpData back-end inicializado com sucesso!`);
      console.log(`[Server] Escutando requisições REST na porta: ${PORT}`);
      console.log(`[Server] Aberto para acessos externos na rede local.`);
    });
  } catch (error) {
    console.error('❌ [Boot] Falha crítica no arranque do servidor EpData:', error.message);
    process.exit(1);
  }
}

startServer();