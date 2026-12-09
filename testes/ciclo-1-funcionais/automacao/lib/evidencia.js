/**
 * Registro de evidencias dos casos automatizados.
 * Cada execucao grava um JSON em evidencias/<CASO>/execucao-<data-hora>.json com
 * ambiente, passos, observacoes e status (Aprovado, Reprovado ou Bloqueado).
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIR_EVIDENCIAS = process.env.EPDATA_DIR_EVIDENCIAS
  ? path.resolve(process.env.EPDATA_DIR_EVIDENCIAS)
  : path.resolve(__dirname, '..', '..', 'evidencias');

function commitAtual() {
  try {
    return execSync('git rev-parse --short HEAD', { cwd: __dirname, stdio: ['ignore', 'pipe', 'ignore'] })
      .toString().trim();
  } catch {
    return 'desconhecido';
  }
}

class RegistroExecucao {
  constructor(caso, titulo, requisitos) {
    this.dados = {
      caso, titulo, requisitos,
      inicio: new Date().toISOString(),
      fim: null,
      ambiente: {
        api: process.env.EPDATA_API_URL || 'http://localhost:3000/api',
        rota_amostra: process.env.EPDATA_AMOSTRA_ROTA || '(nenhuma: usa /calcular com isAmostra=true)',
        commit_repositorio: commitAtual(),
        node: process.version,
        plataforma: `${process.platform} ${process.arch}`,
      },
      passos: [],
      status: null,
    };
  }

  /** Executa um passo e guarda o resultado; repassa a falha para o Jest. */
  async passo(descricao, fn) {
    const registro = { descricao, status: null, observado: null, erro: null };
    this.dados.passos.push(registro);
    try {
      registro.observado = (await fn()) ?? null;
      registro.status = 'Aprovado';
    } catch (erro) {
      registro.status = erro.name === 'Bloqueado' ? 'Bloqueado' : 'Reprovado';
      registro.erro = erro.message;
      if (erro.observado) registro.observado = erro.observado;
      throw erro;
    }
  }

  salvar() {
    const st = this.dados.passos.map((p) => p.status);
    this.dados.status = st.includes('Bloqueado') ? 'Bloqueado'
      : st.includes('Reprovado') || st.includes(null) ? 'Reprovado' : 'Aprovado';
    this.dados.fim = new Date().toISOString();
    const dir = path.join(DIR_EVIDENCIAS, this.dados.caso);
    fs.mkdirSync(dir, { recursive: true });
    const arquivo = path.join(dir, `execucao-${this.dados.inicio.replace(/[:.]/g, '-')}.json`);
    fs.writeFileSync(arquivo, JSON.stringify(this.dados, null, 2) + '\n', 'utf-8');
    // eslint-disable-next-line no-console
    console.log(`[${this.dados.caso}] status: ${this.dados.status} | evidencia: ${path.relative(process.cwd(), arquivo)}`);
    return arquivo;
  }
}

/** Erro de verificacao que carrega o que foi observado (vai para a evidencia). */
function falha(mensagem, observado) {
  const e = new Error(mensagem);
  e.observado = observado;
  return e;
}

module.exports = { RegistroExecucao, falha };
