import { exec, spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

// Configuração das pastas do projeto
const PASTA_BACK = './backend';
const PASTA_FRONT = './frontend'; // Substitua pelo nome exato da sua pasta do front (ex: './frontend')

// Utilitário para colorir o terminal de forma multiplataforma
const cores = {
  verde: (texto) => `\x1b[32m${texto}\x1b[0m`,
  vermelho: (texto) => `\x1b[31m${texto}\x1b[0m`,
  amarelo: (texto) => `\x1b[33m${texto}\x1b[0m`,
  azul: (texto) => `\x1b[34m${texto}\x1b[0m`,
};

console.log(cores.azul('=================================================='));
console.log(cores.azul('       EpData - Inicializador Universal MVC       '));
console.log(cores.azul('==================================================\n'));

// =====================================================================
// 1. VERIFICAÇÃO DE DEPENDÊNCIAS (node_modules)
// =====================================================================
console.log(cores.amarelo('[1/3] Verificando integridade das pastas...'));

if (!fs.existsSync(PASTA_BACK)) {
  console.log(cores.vermelho(`❌ ERRO: A pasta do back-end ('${PASTA_BACK}') não foi encontrada.`));
  process.exit(1);
}

if (!fs.existsSync(PASTA_FRONT)) {
  // Tenta buscar com a grafia padrão minúscula caso mude
  const pastaFrontReal = fs.existsSync('./frontend') ? './frontend' : './frontend';
  if (!fs.existsSync(pastaFrontReal)) {
    console.log(cores.vermelho(`❌ ERRO: A pasta do front-end não foi encontrada.`));
    process.exit(1);
  }
}

// Checa node_modules do Back
if (!fs.existsSync(path.join(PASTA_BACK, 'node_modules'))) {
  console.log(cores.vermelho('❌ ERRO: As dependências do BACK-END não estão instaladas.'));
  console.log(cores.amarelo(`💡 RESOLUÇÃO: Execute 'cd ${PASTA_BACK} && npm install' primeiro.\n`));
  process.exit(1);
}

// Checa node_modules do Front
const caminhoFrontModules = fs.existsSync('./frontend') ? './frontend/node_modules' : './frontend/node_modules';
if (!fs.existsSync(caminhoFrontModules)) {
  console.log(cores.vermelho('❌ ERRO: As dependências do FRONT-END não estão instaladas.'));
  console.log(cores.amarelo("💡 RESOLUÇÃO: Execute 'cd frontend && npm install' primeiro.\n"));
  process.exit(1);
}

console.log(cores.verde('✔ Pastas e dependências validadas com sucesso.'));

// =====================================================================
// 2. INICIALIZAÇÃO DO BACK-END (Node.js API)
// =====================================================================
console.log(cores.amarelo('\n[2/3] Ligando o Servidor API Back-end...'));

// Detecta se o sistema é Windows para ajustar o comando de execução
const isWindows = os.platform() === 'win32';
const comandoNpm = isWindows ? 'npm.cmd' : 'npm';

// Inicia o processo do backend de forma assíncrona e isolada
const backendProcess = spawn(comandoNpm, ['start'], {
  cwd: PASTA_BACK,
  stdio: 'ignore', // Roda silenciosamente em segundo plano
  shell: true
});

// Captura se o processo do backend morrer logo no início por erro de porta travada
backendProcess.on('error', (err) => {
  console.log(cores.vermelho('❌ ERRO: Falha crítica ao tentar subir o servidor do back-end.'));
  process.exit(1);
});

// Aguarda 3 segundos para garantir que a porta 3000 do servidor suba com sucesso
setTimeout(() => {
  console.log(cores.verde('✔ Servidor Back-end online e sincronizado.'));
  inicializarFrontend();
}, 3000);

// =====================================================================
// 3. INICIALIZAÇÃO DO FRONT-END (React Native / Expo Go)
// =====================================================================
function inicializarFrontend() {
  console.log(cores.amarelo('\n[3/3] Inicializando o Metro Bundler do Expo Go...'));
  
  const pastaFrontReal = fs.existsSync('./frontend') ? './frontend' : './frontend';

  // Abre o front-end repassando os inputs/outputs direto para o terminal atual
  const frontendProcess = spawn(comandoNpm, ['run', 'start', '--', '-c'], {
    cwd: pastaFrontReal,
    stdio: 'inherit', // Herda o terminal para exibir o QR Code do Expo perfeitamente
    shell: true
  });

  // Gerenciamento de encerramento do processo (Ctrl + C)
  // Garante que se o usuário fechar o Expo, o processo do backend em background seja derrubado junto
  const encerrarSistemas = () => {
    console.log(cores.amarelo('\n\n👋 Desligando servidores e liberando portas do sistema...'));
    backendProcess.kill();
    frontendProcess.kill();
    console.log(cores.verde('✔ Todos os processos encerrados com segurança.'));
    process.exit(0);
  };

  process.on('SIGINT', encerrarSistemas);
  process.on('SIGTERM', encerrarSistemas);
}