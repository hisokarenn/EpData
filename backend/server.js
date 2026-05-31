import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import app from './src/app.js';
import DatabaseSingleton from './src/patterns/singleton/database.singleton.js';

const PORT = process.env.PORT || 3000;

//Script de Boot Automático: Garante a infraestrutura de pastas locais
function ensureLocalInfrastructure() {
  console.log('[Boot] Verificando infraestrutura de diretórios...');

  const foldersToEnsure = [
    path.resolve('./database'),    
    path.resolve('./tmp/uploads')   // Pasta para o descarregamento de arquivos de até 50MB
  ];

  foldersToEnsure.forEach(folderPath => {
    if (!fs.existsSync(folderPath)) {
      // Cria a pasta de forma recursiva se ela não existir
      fs.mkdirSync(folderPath, { recursive: true });
      console.log(`[Boot] Diretório criado com sucesso: ${path.relative(process.cwd(), folderPath)}`);
    }
  });
}

//Inicialização controlada da aplicação
// Inicialização controlada da aplicação
async function startServer() {
  try {
    // 1. Executa a checagem automática de diretórios
    ensureLocalInfrastructure();

    // 2. Inicializa a instância única do banco de dados (Singleton)
    await DatabaseSingleton.getInstance();
    
    // 3. CORREÇÃO CRÍTICA: Passando '0.0.0.0' para abrir as portas do Ubuntu para o celular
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