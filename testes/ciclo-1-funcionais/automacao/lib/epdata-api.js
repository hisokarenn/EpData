/**
 * Cliente HTTP da API do EpData usado pelos casos automatizados do Ciclo 1.
 *
 * Configuracao por variaveis de ambiente:
 *   EPDATA_API_URL       URL base da API (padrao: http://localhost:3000/api)
 *   EPDATA_AMOSTRA_ROTA  rota que devolve os elementos da amostra, se existir,
 *                        no formato "METODO /caminho/{id}" (ex.: "POST /datasets/{id}/amostra").
 *                        A resposta deve trazer um array em `amostra`, `valores` ou `sample`.
 *
 * Sem EPDATA_AMOSTRA_ROTA, a amostra e obtida pela unica rota que o sistema
 * oferece hoje para dados amostrais: POST /datasets/{id}/calcular com
 * isAmostra = true. Essa rota informa o tamanho usado (dadosGerais.totalElementos),
 * mas nao os elementos sorteados.
 */
const BASE = (process.env.EPDATA_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');
const ROTA_AMOSTRA = (process.env.EPDATA_AMOSTRA_ROTA || '').trim();

class Bloqueado extends Error {
  constructor(motivo) {
    super(`BLOQUEADO: ${motivo}`);
    this.name = 'Bloqueado';
  }
}

async function requisicao(metodo, caminho, corpo) {
  let resposta;
  try {
    resposta = await fetch(BASE + caminho, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : {},
      body: corpo ? JSON.stringify(corpo) : undefined,
    });
  } catch (erro) {
    throw new Bloqueado(`servidor indisponivel em ${BASE} (${erro.cause?.code || erro.message})`);
  }
  const texto = await resposta.text();
  let json;
  try { json = JSON.parse(texto); } catch { json = texto; }
  return { status: resposta.status, corpo: json };
}

async function verificarServidor() {
  const r = await requisicao('GET', '/datasets');
  if (r.status !== 200) throw new Bloqueado(`GET /datasets respondeu ${r.status}`);
  return { url: BASE, status: r.status };
}

/** Fixture: cria o dataset por entrada manual (RF01) e devolve o id. */
async function criarDatasetManual(label, valores) {
  const r = await requisicao('POST', '/datasets/manual', { label, values: valores });
  if (r.status !== 201 || !r.corpo?.id) {
    throw new Bloqueado(`nao foi possivel criar o dataset "${label}" (HTTP ${r.status}: ${JSON.stringify(r.corpo)})`);
  }
  return r.corpo.id;
}

/** Fixture: remove o dataset criado pelo teste (desmontagem). */
async function excluirDataset(id) {
  if (id === undefined || id === null) return;
  await requisicao('DELETE', `/datasets/${id}`).catch(() => {});
}

/**
 * Pede uma amostra ao sistema. Devolve { n, valores, fonte, tipoDados }.
 * `valores` e null quando a API nao expoe os elementos sorteados.
 */
async function extrairAmostra(id) {
  if (ROTA_AMOSTRA) {
    const [metodo, rota] = ROTA_AMOSTRA.split(/\s+/);
    const r = await requisicao(metodo.toUpperCase(), rota.replace('{id}', id));
    const valores = r.corpo?.amostra ?? r.corpo?.valores ?? r.corpo?.sample;
    if (r.status >= 400 || !Array.isArray(valores)) {
      throw new Bloqueado(`${ROTA_AMOSTRA} respondeu ${r.status} sem array de amostra`);
    }
    return { n: valores.length, valores: valores.map(Number), fonte: ROTA_AMOSTRA, tipoDados: null };
  }

  const r = await requisicao('POST', `/datasets/${id}/calcular`, { strategyType: 'NAO_AGRUPADOS', isAmostra: true });
  if (r.status !== 200) {
    throw new Error(`POST /datasets/${id}/calcular (isAmostra=true) respondeu ${r.status}: ${JSON.stringify(r.corpo)}`);
  }
  return {
    n: r.corpo?.dadosGerais?.totalElementos,
    valores: null,
    fonte: 'POST /datasets/{id}/calcular (isAmostra=true)',
    tipoDados: r.corpo?.tipoDados ?? null,
  };
}

/**
 * Elementos efetivamente incluidos na amostra.
 * - Se a API expoe os elementos, sao eles.
 * - Se nao expoe, mas informa n = N, a "amostra" e necessariamente o dataset inteiro.
 * - Caso contrario nao ha como saber quais registros foram sorteados: caso bloqueado.
 */
function elementosDaAmostra(amostra, dataset) {
  if (amostra.valores) return amostra.valores;
  if (amostra.n === dataset.length) return [...dataset];
  throw new Bloqueado(
    `a API informa n = ${amostra.n}, mas nao expoe quais registros foram sorteados ` +
    '(defina EPDATA_AMOSTRA_ROTA quando existir rota que devolva a amostra)'
  );
}

function frequencias(valores) {
  const f = new Map();
  for (const v of valores) f.set(v, (f.get(v) || 0) + 1);
  return f;
}

module.exports = {
  BASE, ROTA_AMOSTRA, Bloqueado,
  verificarServidor, criarDatasetManual, excluirDataset, extrairAmostra, elementosDaAmostra, frequencias,
};
