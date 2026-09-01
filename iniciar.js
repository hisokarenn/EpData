import { spawn, execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const PASTA_BACK = './backend';
const PASTA_FRONT = './frontend'; 

const cores = {
  verde: (texto) => `\x1b[32m${texto}\x1b[0m`,
  vermelho: (texto) => `\x1b[31m${texto}\x1b[0m`,
  amarelo: (texto) => `\x1b[33m${texto}\x1b[0m`,
  azul: (texto) => `\x1b[34m${texto}\x1b[0m`,
  ciano: (texto) => `\x1b[36m${texto}\x1b[0m`,
};

console.log(cores.azul('=================================================='));
console.log(cores.azul('       EpData - Inicializador Universal MVC       '));
console.log(cores.azul('==================================================\n'));

// =====================================================================
// FUNÇÕES AUXILIARES
// =====================================================================

// Descobre o IP local da máquina na rede Wi-Fi/Cabo
function obterIPLocal() {
  const interfaces = os.networkInterfaces();
  for (const nomeInterface of Object.keys(interfaces)) {
    for (const iface of interfaces[nomeInterface]) {
      // Ignora IPs internos (localhost) e pega apenas IPv4
      if (iface.family === 'IPv4' && !iface.internal) {
        return iface.address;
      }
    }
  }
  return '10.0.2.2'; // Fallback para o IP do Emulador Android caso não ache rede
}
// =====================================================================
// 1. VERIFICAÇÃO E INSTALAÇÃO DE DEPENDÊNCIAS
// =====================================================================
console.log(cores.amarelo('[1/4] Verificando integridade e dependências...'));

const isWindows = os.platform() === 'win32';
const comandoNpm = isWindows ? 'npm.cmd' : 'npm';

// Verifica e instala Back-end
if (!fs.existsSync(path.join(PASTA_BACK, 'node_modules'))) {
  console.log(cores.ciano('📦 Dependências do Back-end ausentes. Instalando agora... (Isso pode levar alguns minutos)'));
  execSync(`${comandoNpm} install`, { cwd: PASTA_BACK, stdio: 'inherit' });
  console.log(cores.verde('✔ Dependências do Back-end instaladas!'));
}

// Verifica e instala Front-end
if (!fs.existsSync(path.join(PASTA_FRONT, 'node_modules'))) {
  console.log(cores.ciano('\n📦 Dependências do Front-end ausentes. Instalando agora... (Isso pode levar alguns minutos)'));
  execSync(`${comandoNpm} install`, { cwd: PASTA_FRONT, stdio: 'inherit' });
  console.log(cores.verde('✔ Dependências do Front-end instaladas!'));
}

console.log(cores.verde('\n✔ Pastas e dependências validadas com sucesso.'));

// =====================================================================
// 2. CONFIGURAÇÃO AUTOMÁTICA DOS ARQUIVOS .ENV
// =====================================================================
console.log(cores.amarelo('\n[2/4] Verificando variáveis de ambiente (.env)...'));

const envBackPath = path.join(PASTA_BACK, '.env');
const envFrontPath = path.join(PASTA_FRONT, '.env');

// Cria .env do Back-end se não existir
if (!fs.existsSync(envBackPath)) {
  const envBackContent = `GEMINI_API_KEY=COLOQUE_SUA_CHAVE_AQUI\n`;
  fs.writeFileSync(envBackPath, envBackContent);
  console.log(cores.vermelho('⚠️  ARQUIVO .env DO BACK-END CRIADO!'));
  console.log(cores.amarelo('👉 LEMBRETE: Vá na pasta backend/.env e coloque sua chave real do Gemini.\n'));
} else {
  console.log(cores.verde('✔ .env do Back-end encontrado.'));
}

// Cria .env do Front-end se não existir
if (!fs.existsSync(envFrontPath)) {
  const ipLocal = obterIPLocal();
  const envFrontContent = `EXPO_PUBLIC_API_URL=http://${ipLocal}:3000/api\n`;
  fs.writeFileSync(envFrontPath, envFrontContent);
  console.log(cores.ciano(`🔧 ARQUIVO .env DO FRONT-END CRIADO! IP detectado: ${ipLocal}`));
} else {
  console.log(cores.verde('✔ .env do Front-end encontrado.'));
}

// =====================================================================
// 3. INICIALIZAÇÃO DO BACK-END (Node.js API)
// =====================================================================
console.log(cores.amarelo('\n[3/4] Ligando o Servidor API Back-end...'));

const backendProcess = spawn(comandoNpm, ['start'], {
  cwd: PASTA_BACK,
  stdio: 'ignore',
  shell: true
});

backendProcess.on('error', (err) => {
  console.log(cores.vermelho('❌ ERRO: Falha crítica ao tentar subir o servidor do back-end.'));
  process.exit(1);
});

// Aguarda 3 segundos para garantir que a porta suba
setTimeout(() => {
  console.log(cores.verde('✔ Servidor Back-end online e sincronizado.'));
  inicializarFrontend();
}, 3000);

// =====================================================================
// 4. INICIALIZAÇÃO DO FRONT-END (React Native / Expo Go)
// =====================================================================
function inicializarFrontend() {
  console.log(cores.amarelo('\n[4/4] Inicializando o Metro Bundler do Expo Go...'));
  
  const frontendProcess = spawn(comandoNpm, ['run', 'start', '--', '-c'], {
    cwd: PASTA_FRONT,
    stdio: 'inherit',
    shell: true
  });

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