/**
 * Fixtures e cliente da API usados pelos casos do Ciclo 4 (regressão).
 *
 * - A massa de dados é a mesma do Ciclo 1 (testes/ciclo-1-funcionais/massa-de-dados);
 *   antes de usar um arquivo, o SHA-256 é conferido com o catalogo.json, para garantir
 *   que a regressão roda sobre exatamente os mesmos dados.
 * - Entrada manual e exibição dos resultados usam o código do próprio app
 *   (parseManualInputToNumbers e formatDecimal de frontend/src/utils).
 * - As requisições são as mesmas que o app envia ao backend.
 *
 * Variável: EPDATA_API_URL (padrão http://localhost:3000/api)
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
export const CICLO = path.resolve(AQUI, '..', '..');
export const REPO = path.resolve(CICLO, '..', '..');
export const MASSA = path.join(REPO, 'testes', 'ciclo-1-funcionais', 'massa-de-dados');
/** Variantes sem cabeçalho criadas para o Ciclo 4 (gerar_massa_sem_cabecalho.py). */
export const MASSA4 = path.join(CICLO, 'massa-de-dados');
export const FRONT = path.join(REPO, 'frontend', 'src');
export const BASE = (process.env.EPDATA_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

/**
 * Carrega um utilitário do app a partir do código-fonte (o mesmo arquivo do app, sem cópia).
 * O frontend não declara "type": "module", então o Jest não importa esses .js como ESM;
 * como são funções puras sem imports, basta avaliar o código e devolver os exports.
 */
function utilDoApp(rel, nomes) {
  const src = fs.readFileSync(path.join(FRONT, 'utils', rel), 'utf-8');
  if (/^\s*import\s/m.test(src)) throw new Error(`${rel} tem imports; carregar de outra forma`);
  // eslint-disable-next-line no-new-func
  return new Function(`${src.replace(/^export\s+/gm, '')}\nreturn { ${nomes.join(', ')} };`)();
}
const { parseManualInputToNumbers } = utilDoApp('dataset.formatter.js', ['parseManualInputToNumbers']);
const { formatDecimal } = utilDoApp('formatters.js', ['formatDecimal']);
export { parseManualInputToNumbers, formatDecimal };

export const catalogo = JSON.parse(fs.readFileSync(path.join(MASSA, 'catalogo.json'), 'utf-8')).conjuntos;
export const esperado = (id) => catalogo[id].esperado;

export const commit = (() => {
  try { return execSync('git rev-parse --short HEAD', { cwd: REPO, stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim(); } catch { return '?'; }
})();

export class Bloqueado extends Error {
  constructor(motivo) { super(`BLOQUEADO: ${motivo}`); this.name = 'Bloqueado'; }
}

// ------------------------------------------------------------------ massa de dados
const catalogo4 = fs.existsSync(path.join(MASSA4, 'catalogo.json'))
  ? JSON.parse(fs.readFileSync(path.join(MASSA4, 'catalogo.json'), 'utf-8')).conjuntos : {};
const hashes = {
  ...Object.fromEntries(Object.values(catalogo).flatMap((c) => c.arquivos.map((a) => [a.arquivo, a.sha256]))),
  ...Object.fromEntries(Object.values(catalogo4).map((c) => [c.arquivo, c.sha256])),
};
/** Caminho do arquivo: primeiro a massa do Ciclo 4, depois a do Ciclo 1. */
export const caminhoMassa = (rel) => (fs.existsSync(path.join(MASSA4, rel)) ? path.join(MASSA4, rel) : path.join(MASSA, rel));

/** Lê um arquivo da massa e confere o SHA-256 registrado no catálogo. */
export function lerMassa(rel) {
  const arq = caminhoMassa(rel);
  if (!fs.existsSync(arq)) throw new Bloqueado(`massa de dados ausente: ${rel} (rode gerar_massa_de_dados.py do Ciclo 1 e gerar_massa_sem_cabecalho.py do Ciclo 4)`);
  const buf = fs.readFileSync(arq);
  const sha = crypto.createHash('sha256').update(buf).digest('hex');
  if (hashes[rel] && hashes[rel] !== sha) throw new Bloqueado(`${rel} difere do catálogo (SHA-256 ${sha.slice(0, 12)}…)`);
  return buf;
}
export const listaManual = (id) => lerMassa(`${id}/valores.txt`).toString('utf-8');

// ------------------------------------------------------------------ API
export async function req(metodo, caminho, corpo) {
  const op = { method: metodo, headers: {} };
  if (corpo instanceof FormData) op.body = corpo;
  else if (corpo !== undefined) { op.body = JSON.stringify(corpo); op.headers['Content-Type'] = 'application/json'; }
  let r;
  try { r = await fetch(BASE + caminho, op); } catch (e) {
    throw new Bloqueado(`servidor indisponível em ${BASE} (${e.cause?.code || e.message})`);
  }
  const txt = await r.text();
  let json; try { json = JSON.parse(txt); } catch { json = txt; }
  return { status: r.status, corpo: json };
}

const criados = [];
export async function verificarServidor() {
  const r = await req('GET', '/datasets');
  if (r.status !== 200) throw new Bloqueado(`GET /datasets respondeu ${r.status}`);
}
export const totalDatasets = async () => (await req('GET', '/datasets')).corpo?.datasets?.length;
export const valoresDe = async (id) => (await req('GET', `/datasets/${id}`)).corpo?.dataset?.values?.map((l) => l[0]);

/** Desmontagem: remove os datasets criados pelo caso. */
export async function limpar() {
  while (criados.length) await req('DELETE', `/datasets/${criados.pop()}`).catch(() => {});
}

/** Entrada manual como o app faz: texto digitado -> parse do frontend -> POST /datasets/manual. */
export async function inserirManual(texto, label) {
  let valores;
  try { valores = parseManualInputToNumbers(texto); } catch (e) { return { rejeitadoNoApp: true, mensagem: e.message }; }
  const r = await req('POST', '/datasets/manual', { label, values: valores });
  if (r.status === 201) criados.push(r.corpo.id);
  return { rejeitadoNoApp: false, http: r.status, mensagem: r.corpo?.message, N: r.corpo?.linhas, id: r.corpo?.id };
}

/** Upload como o app faz: multipart com o campo "file". `conteudo` substitui o arquivo (diagnóstico). */
export async function upload(rel, conteudo) {
  const nome = path.basename(rel);
  const fd = new FormData();
  fd.append('file', new Blob([conteudo ?? lerMassa(rel)]), nome);
  const r = await req('POST', '/datasets/upload', fd);
  const id = r.corpo?.datasetSummary?.id;
  if (id) criados.push(id);
  return { arquivo: nome, http: r.status, mensagem: String(r.corpo?.message ?? '').replace(/\s*\n\s*/g, ' '), N: r.corpo?.datasetSummary?.linhas, id };
}

/** O mesmo arquivo sem a primeira linha (cabeçalho). Usado só para isolar a causa de uma falha. */
export const semCabecalho = (rel) => lerMassa(rel).toString('utf-8').split('\n').slice(1).join('\n');

/** Cálculo como a Calculadora faz, convertido no que as telas de resultado exibem. */
export async function calcular(id, isAmostra) {
  const r = await req('POST', `/datasets/${id}/calcular`, { strategyType: 'NAO_AGRUPADOS', isAmostra });
  const d = r.corpo?.dadosGerais || {};
  // Regra de exibição de ResultadoPopulacional/ResultadoAmostral.screen.jsx
  const moda = Array.isArray(d.moda) ? d.moda.map((m) => formatDecimal(m)).join(', ') : d.moda || 'Amodal';
  return {
    http: r.status, n: d.totalElementos,
    exibido: { media: formatDecimal(d.media || 0), mediana: formatDecimal(d.mediana || 0), moda,
      variancia: formatDecimal(d.variancia || 0), desvioPadrao: formatDecimal(d.desvioPadrao || 0) },
  };
}

// ------------------------------------------------------------------ comparação com o esperado
const modaTexto = (m) => (Array.isArray(m) ? m.join(', ') : m);
const modaConfere = (exibida, esp) => (esp === 'sem moda' ? /^(sem moda|amodal)$/i.test(exibida) : exibida === modaTexto(esp));

/** Medidas populacionais esperadas no formato da tela, a partir do catálogo. */
export const popEsperada = (e) => ({ media: e.media, mediana: e.mediana, moda: e.moda,
  variancia: e.variancia_populacional, desvioPadrao: e.desvio_padrao_populacional });
export const amoEsperada = (e) => ({ media: e.media, mediana: e.mediana, moda: e.moda,
  variancia: e.variancia_amostral, desvioPadrao: e.desvio_padrao_amostral });

/** Devolve a lista de divergências entre o exibido e o esperado (vazia = confere). */
export function divergencias(exibido, esp) {
  return Object.entries(esp).flatMap(([k, v]) => {
    const ok = k === 'moda' ? modaConfere(exibido[k], v) : exibido[k] === v;
    return ok ? [] : [`${k}: esperado ${modaTexto(v)}, exibido ${exibido[k]}`];
  });
}

// ------------------------------------------------------------------ inspeção das telas
const fonte = (rel) => fs.readFileSync(path.join(FRONT, rel), 'utf-8');

/** Tamanho de amostra que a Calculadora exibe, lido da regra do código (Math.round/ceil/floor). */
export function nExibidoNaTela(N) {
  const m = fonte('screens/Calculadora/Calculadora.screen.jsx').match(/Math\.(round|ceil|floor)\(\s*[\w.]+\s*\*\s*0\.25\s*\)/);
  if (!m) return { n: null, regra: 'regra não encontrada em Calculadora.screen.jsx' };
  return { n: Math[m[1]](N * 0.25), regra: m[0] };
}

/** Fórmulas exibidas nas telas de resultado (mesmos critérios do CT-FUN-32). */
export function formulasExibidas() {
  const pop = fonte('screens/Calculos/ResultadoPopulacional.screen.jsx');
  const amo = fonte('screens/Calculos/ResultadoAmostral.screen.jsx');
  return {
    'média': /μ = ∑x \/ N/.test(pop) && /X̄ = ∑x \/ n/.test(amo),
    mediana: /['>]\s*Md\s*=/.test(pop + amo),
    moda: /['>]\s*Mo\s*=/.test(pop + amo),
    'variância': /σ² = ∑\(xᵢ - μ\)² \/ N/.test(pop) && /s² = ∑\(xᵢ - X̄\)² \/ \(n - 1\)/.test(amo),
    'desvio padrão': /σ\s*=\s*√|s\s*=\s*√|√/.test(pop + amo),
  };
}
