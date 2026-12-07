
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import net from 'node:net';
import { fileURLToPath } from 'node:url';

// ======================================================
// CONFIGURAÇÕES
// ======================================================

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const BACKEND = path.join(ROOT, 'backend');
const FRONTEND = path.join(ROOT, 'frontend');

const SISTEMA = process.platform;
const WINDOWS = SISTEMA === 'win32';

const NPM = WINDOWS ? 'npm.cmd' : 'npm';

const processos = [];

let encerrando = false;

const CORES = {
  azul: '\x1b[34m',
  verde: '\x1b[32m',
  amarelo: '\x1b[33m',
  vermelho: '\x1b[31m',
  ciano: '\x1b[36m',
  reset: '\x1b[0m'
};

// ======================================================
// UTILITÁRIOS
// ======================================================

function log(mensagem, cor = 'reset') {
  console.log(`${CORES[cor]}${mensagem}${CORES.reset}`);
}

function esperar(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function lerVariavelEnv(arquivo, variavel) {
  if (!fs.existsSync(arquivo)) return null;

  const conteudo = fs.readFileSync(arquivo, 'utf8');

  const regex = new RegExp(
    `^\\s*${variavel}\\s*=\\s*(.*?)\\s*$`,
    'm'
  );

  const resultado = conteudo.match(regex);

  if (!resultado) return null;

  return resultado[1].replace(/^["']|["']$/g, '');
}

// ======================================================
// DETECÇÃO DE PORTA
// ======================================================

function obterPortaBackend() {
  const envPath = path.join(BACKEND, '.env');

  const portaEnv = lerVariavelEnv(envPath, 'PORT');

  const porta = Number(
    process.env.PORT || portaEnv || 3000
  );

  if (!Number.isInteger(porta) || porta < 1 || porta > 65535) {
    throw new Error('Porta do backend inválida.');
  }

  return porta;
}

function verificarPorta(porta) {
  return new Promise(resolve => {
    const socket = net.createConnection({
      host: '127.0.0.1',
      port: porta
    });

    socket.setTimeout(1500);

    socket.once('connect', () => {
      socket.destroy();
      resolve(true);
    });

    socket.once('error', () => resolve(false));

    socket.once('timeout', () => {
      socket.destroy();
      resolve(false);
    });
  });
}

// ======================================================
// DETECÇÃO DO IP LOCAL
// ======================================================

function obterIPLocal() {
  const interfaces = os.networkInterfaces();

  for (const lista of Object.values(interfaces)) {
    for (const iface of lista || []) {
      if (
        iface.family === 'IPv4' &&
        !iface.internal &&
        !iface.address.startsWith('169.254.')
      ) {
        return iface.address;
      }
    }
  }

  return '127.0.0.1';
}

// ======================================================
// INSTALAÇÃO DAS DEPENDÊNCIAS
// ======================================================

function executarNpm(argumentos, pasta) {
  execFileSync(NPM, argumentos, {
    cwd: pasta,
    stdio: 'inherit',
    shell: WINDOWS
  });
}

function instalarDependencias(pasta, nome) {
  const packagePath = path.join(pasta, 'package.json');
  const modulesPath = path.join(pasta, 'node_modules');
  const lockPath = path.join(pasta, 'package-lock.json');

  if (!fs.existsSync(packagePath)) {
    throw new Error(`${nome}: package.json não encontrado.`);
  }

  const packageJson = JSON.parse(
    fs.readFileSync(packagePath, 'utf8')
  );

  const possuiDependencias =
    Object.keys(packageJson.dependencies || {}).length > 0 ||
    Object.keys(packageJson.devDependencies || {}).length > 0;

  if (!possuiDependencias) {
    log(`✔ ${nome}: nenhuma dependência para instalar.`, 'verde');
    return;
  }

  if (fs.existsSync(modulesPath)) {
    log(`✔ ${nome}: dependências já instaladas.`, 'verde');
    return;
  }

  log(`📦 Instalando dependências do ${nome}...`, 'ciano');

  if (fs.existsSync(lockPath)) {
    executarNpm(['ci'], pasta);
  } else {
    executarNpm(['install'], pasta);
  }

  log(`✔ Dependências do ${nome} instaladas!`, 'verde');
}

// ======================================================
// CONFIGURAÇÃO DOS ARQUIVOS .ENV
// ======================================================

function configurarBackend() {
  const envPath = path.join(BACKEND, '.env');

  if (!fs.existsSync(envPath)) {
    fs.writeFileSync(
      envPath,
      'GEMINI_API_KEY=\n',
      'utf8'
    );

    log('✔ Arquivo backend/.env criado.', 'verde');
  } else {
    log('✔ Arquivo backend/.env encontrado.', 'verde');
  }

  const chave = lerVariavelEnv(envPath, 'GEMINI_API_KEY');

  if (!chave) {
    log(
      '⚠ GEMINI_API_KEY não configurada. O chatbot poderá não funcionar.',
      'amarelo'
    );
  }
}

function configurarFrontend(apiUrl) {
  const envPath = path.join(FRONTEND, '.env');

  let conteudo = fs.existsSync(envPath)
    ? fs.readFileSync(envPath, 'utf8')
    : '';

  const linha = `EXPO_PUBLIC_API_URL=${apiUrl}`;

  if (/^EXPO_PUBLIC_API_URL\s*=.*$/m.test(conteudo)) {
    conteudo = conteudo.replace(
      /^EXPO_PUBLIC_API_URL\s*=.*$/m,
      linha
    );
  } else {
    conteudo = conteudo.trimEnd();
    conteudo += conteudo ? `\n${linha}\n` : `${linha}\n`;
  }

  fs.writeFileSync(envPath, conteudo, 'utf8');

  console.log(`API configurada: ${apiUrl}`);
}

// ======================================================
// INICIALIZAÇÃO DOS PROCESSOS
// ======================================================

function iniciarProcesso(comando, argumentos, pasta, nome) {
  const processo = spawn(comando, argumentos, {
    cwd: pasta,
    stdio: 'inherit',
    shell: WINDOWS,
    detached: !WINDOWS,
    windowsHide: false
  });

  processos.push({
    processo,
    nome
  });

  processo.on('error', erro => {
    log(`Erro ao iniciar ${nome}: ${erro.message}`, 'vermelho');

    pararProcessos(1);
  });

  processo.on('exit', codigo => {
    if (encerrando) return;

    if (codigo !== 0 && codigo !== null) {
      log(
        `${nome} encerrou com código ${codigo}.`,
        'vermelho'
      );

      pararProcessos(codigo);
    }
  });

  return processo;
}

// ======================================================
// AGUARDAR BACKEND
// ======================================================

async function aguardarBackend(porta, timeout = 30000) {
  const inicio = Date.now();

  while (Date.now() - inicio < timeout) {
    if (encerrando) return false;

    if (await verificarPorta(porta)) {
      return true;
    }

    await esperar(500);
  }

  return false;
}

// ======================================================
// ENCERRAMENTO DOS PROCESSOS
// ======================================================

async function pararProcessos(codigo = 0) {
  if (encerrando) return;

  encerrando = true;

  log('\nEncerrando o EpData...', 'amarelo');

  const tarefas = processos.map(({ processo }) => {
    if (!processo.pid || processo.exitCode !== null) {
      return Promise.resolve();
    }

    return new Promise(resolve => {
      if (WINDOWS) {
        const tarefa = spawn(
          'taskkill',
          ['/pid', String(processo.pid), '/T', '/F'],
          {
            stdio: 'ignore',
            windowsHide: true
          }
        );

        tarefa.on('error', () => resolve());
        tarefa.on('close', () => resolve());

      } else {
        try {
          process.kill(-processo.pid, 'SIGTERM');
        } catch {
          // Processo já encerrado
        }

        const timeout = setTimeout(() => {
          try {
            process.kill(-processo.pid, 'SIGKILL');
          } catch {
            // Processo já encerrado
          }

          resolve();
        }, 3000);

        processo.once('exit', () => {
          clearTimeout(timeout);
          resolve();
        });
      }
    });
  });

  await Promise.all(tarefas);

  log('✔ Encerramento concluído.', 'verde');

  process.exitCode = codigo;
}

process.on('SIGINT', () => pararProcessos(0));
process.on('SIGTERM', () => pararProcessos(0));

// ======================================================
// INICIALIZAÇÃO PRINCIPAL
// ======================================================

async function iniciar() {
  try {
    console.clear();

    log('============================================', 'azul');
    log('             EPDATA - INICIALIZADOR', 'azul');
    log('============================================', 'azul');

    log(`Sistema operacional: ${WINDOWS ? 'Windows' : 'Linux'}`, 'ciano');
    log(`Node.js: ${process.version}\n`, 'ciano');

    // Verificação da estrutura
    if (!fs.existsSync(BACKEND) || !fs.existsSync(FRONTEND)) {
      throw new Error(
        'Diretórios backend ou frontend não encontrados.'
      );
    }

    if (!fs.existsSync(path.join(BACKEND, 'server.js'))) {
      throw new Error('backend/server.js não encontrado.');
    }

    // ETAPA 1
    log('[1/4] VERIFICANDO DEPENDÊNCIAS', 'amarelo');

    instalarDependencias(BACKEND, 'Backend');
    instalarDependencias(FRONTEND, 'Frontend');

    // ETAPA 2
    log('\n[2/4] CONFIGURANDO O SISTEMA', 'amarelo');

    configurarBackend();

    const porta = obterPortaBackend();
    const ip = obterIPLocal();
    const apiUrl = `http://${ip}:${porta}/api`;

    configurarFrontend(apiUrl);

    // ETAPA 3
    log('\n[3/4] INICIALIZANDO BACKEND', 'amarelo');

    const backendAtivo = await verificarPorta(porta);

    if (backendAtivo) {
      log(
        `✔ Já existe um serviço respondendo na porta ${porta}.`,
        'verde'
      );
    } else {
      iniciarProcesso(
        NPM,
        ['start'],
        BACKEND,
        'Backend'
      );

      log('Aguardando o backend iniciar...', 'ciano');

      const iniciado = await aguardarBackend(porta);

      if (!iniciado) {
        throw new Error(
          `Backend não respondeu na porta ${porta} após 30 segundos.`
        );
      }

      log('✔ Backend iniciado com sucesso!', 'verde');
    }

    // ETAPA 4
    log('\n[4/4] INICIALIZANDO FRONTEND', 'amarelo');

    log(`API: ${apiUrl}`, 'ciano');

    log(
      'Abra o Expo Go e escaneie o QR Code apresentado abaixo.\n',
      'ciano'
    );

    iniciarProcesso(
      NPM,
      ['run', 'start'],
      FRONTEND,
      'Frontend Expo'
    );

    log('============================================', 'verde');
    log('          EPDATA INICIALIZADO!', 'verde');
    log('============================================', 'verde');

    log('\nPressione CTRL + C para encerrar.\n', 'amarelo');

  } catch (erro) {
    log(`\n❌ ERRO: ${erro.message}`, 'vermelho');

    await pararProcessos(1);
  }
}

iniciar();
