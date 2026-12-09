/**
 * Execução do Ciclo 1 (CT-FUN-01 a CT-FUN-37) no nível de API e inspeção de código.
 *
 * O que este script faz em cada caso:
 *  - reproduz a ação do usuário com o mesmo código do app (parseManualInputToNumbers,
 *    formatDecimal e a regra de exibição da moda das telas de resultado) e as mesmas
 *    requisições que o app envia ao backend;
 *  - compara o que a tela exibiria com o resultado esperado do projeto (EPD-PRJ-001, seção 4.1);
 *  - nos casos de interface (CT-FUN-20, 21, 32, 37), inspeciona o código-fonte;
 *  - CT-FUN-16 e CT-FUN-19 vêm dos scripts Jest (lê a evidência mais recente);
 *  - CT-FUN-34 a 36 exigem dispositivos físicos e ficam como "Não executado".
 *
 * Isto NÃO substitui a execução manual no dispositivo prevista no projeto: serve como
 * pré-execução e como evidência complementar.
 *
 * Uso (backend rodando):  node executar-ciclo1.mjs
 * Variável: EPDATA_API_URL (padrão http://localhost:3000/api)
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CICLO = path.resolve(AQUI, '..');
const REPO = path.resolve(CICLO, '..', '..');
const MASSA = path.join(CICLO, 'massa-de-dados');
const EVID = path.join(CICLO, 'evidencias');
const RESULT = path.join(CICLO, 'resultados');
const FRONT = path.join(REPO, 'frontend', 'src');
const BASE = (process.env.EPDATA_API_URL || 'http://localhost:3000/api').replace(/\/$/, '');

const { parseManualInputToNumbers } = await import(pathToFileURL(path.join(FRONT, 'utils', 'dataset.formatter.js')));
const { formatDecimal } = await import(pathToFileURL(path.join(FRONT, 'utils', 'formatters.js')));
const catalogo = JSON.parse(fs.readFileSync(path.join(MASSA, 'catalogo.json'), 'utf-8')).conjuntos;

const commit = (() => { try { return execSync('git rev-parse --short HEAD', { cwd: REPO }).toString().trim(); } catch { return '?'; } })();
const INICIO = new Date().toISOString();

// ---------------------------------------------------------------- utilitários
const lerTxt = (rel) => fs.readFileSync(path.join(MASSA, rel), 'utf-8');
const lista = (id) => lerTxt(path.join(id, 'valores.txt')).split('\n').filter((l) => l.trim()).map(Number);
const lerFonte = (rel) => fs.readFileSync(path.join(FRONT, rel), 'utf-8');
const criados = [];

async function req(metodo, caminho, corpo) {
  const op = { method: metodo, headers: {} };
  if (corpo instanceof FormData) op.body = corpo;
  else if (corpo !== undefined) { op.body = JSON.stringify(corpo); op.headers['Content-Type'] = 'application/json'; }
  const r = await fetch(BASE + caminho, op);
  const txt = await r.text();
  let json; try { json = JSON.parse(txt); } catch { json = txt; }
  return { status: r.status, corpo: json };
}

/** Inserção manual como o app faz: texto digitado -> parse do frontend -> POST /datasets/manual. */
async function inserirManual(texto, label) {
  let valores;
  try { valores = parseManualInputToNumbers(texto); }
  catch (e) { return { rejeitadoNoApp: true, mensagem: e.message }; }
  const r = await req('POST', '/datasets/manual', { label, values: valores });
  if (r.status === 201) criados.push(r.corpo.id);
  return { rejeitadoNoApp: false, http: r.status, corpo: r.corpo, id: r.corpo?.id };
}

/** Upload como o app faz: multipart com o campo "file". */
async function upload(rel) {
  const nome = path.basename(rel);
  const fd = new FormData();
  fd.append('file', new Blob([fs.readFileSync(path.join(MASSA, rel))]), nome);
  const r = await req('POST', '/datasets/upload', fd);
  const id = r.corpo?.datasetSummary?.id;
  if (id) criados.push(id);
  return { arquivo: nome, http: r.status, mensagem: r.corpo?.message, resumo: r.corpo?.datasetSummary, id };
}

/** Upload de um conteúdo arbitrário (diagnóstico: mesmo arquivo sem a linha de cabeçalho). */
async function uploadConteudo(nome, conteudo) {
  const fd = new FormData();
  fd.append('file', new Blob([conteudo]), nome);
  const r = await req('POST', '/datasets/upload', fd);
  const id = r.corpo?.datasetSummary?.id;
  if (id) criados.push(id);
  return { arquivo: nome, http: r.status, mensagem: r.corpo?.message, linhas: r.corpo?.datasetSummary?.linhas, id };
}

const valoresDe = async (id) => (await req('GET', `/datasets/${id}`)).corpo?.dataset?.values?.map((l) => l[0]);
const totalDatasets = async () => (await req('GET', '/datasets')).corpo?.datasets?.length;

/** Cálculo como a Calculadora faz, convertido no que a tela de resultado exibe. */
async function calcular(id, isAmostra) {
  const r = await req('POST', `/datasets/${id}/calcular`, { strategyType: 'NAO_AGRUPADOS', isAmostra });
  const d = r.corpo?.dadosGerais || {};
  // Regra de exibição de ResultadoPopulacional/ResultadoAmostral.screen.jsx
  const moda = Array.isArray(d.moda) ? d.moda.map((m) => formatDecimal(m)).join(', ') : d.moda || 'Amodal';
  return {
    http: r.status, n: d.totalElementos,
    exibido: { media: formatDecimal(d.media || 0), mediana: formatDecimal(d.mediana || 0), moda,
      variancia: formatDecimal(d.variancia || 0), desvioPadrao: formatDecimal(d.desvioPadrao || 0) },
    bruto: { media: d.media, mediana: d.mediana, moda: d.moda, variancia: d.variancia, desvioPadrao: d.desvioPadrao },
  };
}

const modaEsperada = (m) => (Array.isArray(m) ? m.join(', ') : m);
const modaConfere = (exibida, esperada) =>
  esperada === 'sem moda' ? /^(sem moda|amodal)$/i.test(exibida) : exibida === modaEsperada(esperada);

/** Compara medidas exibidas com o esperado; devolve a lista de divergências. */
function comparar(rotulo, exibido, esperado) {
  const dif = [];
  for (const [k, v] of Object.entries(esperado)) {
    const obtido = exibido[k];
    const ok = k === 'moda' ? modaConfere(obtido, v) : obtido === v;
    if (!ok) dif.push(`${rotulo} ${k}: esperado ${modaEsperada(v)}, exibido ${obtido}`);
  }
  return dif;
}

// ---------------------------------------------------------------- registro
const resultados = [];
const COLUNAS_DIARIO = ['caso', 'titulo', 'requisitos', 'prioridade', 'tipo', 'massa_de_dados', 'data_hora', 'build_commit', 'dispositivo',
  'sistema_operacional', 'rede', 'executor', 'status', 'resultado_esperado', 'resultado_obtido', 'defeito', 'evidencia', 'observacoes'];
const projetado = Object.fromEntries(
  fs.readFileSync(path.join(RESULT, 'diario-de-testes.csv'), 'utf-8').split('\n').slice(1).filter(Boolean)
    .map((l) => l.split(',')).map(([caso, titulo, requisitos, prioridade, tipo, massa]) => [caso, { titulo, requisitos, prioridade, tipo, massa }]),
);
// Como cada nível de execução difere do procedimento projetado (justificativa da divergência).
const DIVERGENCIA = {
  'API (mesmo código e requisições do app)': 'Passos executados por script em vez de toque na tela: a entrada passa pela mesma função de parse do app, as requisições são as mesmas que o app envia e o valor comparado é o que a tela exibe (formatDecimal). A interface não foi vista no dispositivo.',
  'API + inspeção de código-fonte': 'Parte por API (como acima) e parte por inspeção do código da tela, pois não houve dispositivo para observar a interface.',
  'Inspeção de código-fonte': 'Caso de interface verificado por inspeção do código, sem dispositivo.',
  'Automático (Jest, PT-03)': 'Nenhuma: caso automático, executado como projetado (Jest contra o servidor).',
  'Não executável sem dispositivo': 'Exige instalar o app em dispositivo físico (DV-01, DV-02, DV-04, DV-05), indisponível nesta execução.',
};

async function caso(id, nivel, fn) {
  const p = projetado[id];
  const reg = { caso: id, titulo: p.titulo, requisitos: p.requisitos, prioridade: p.prioridade, massa_de_dados: p.massa, nivel,
    resultado_esperado: ESPERADO[id], resultado_obtido: '', status: null, defeito: '', evidencia: '', divergencia: DIVERGENCIA[nivel],
    observacoes: '', inicio: new Date().toISOString(), passos: [] };
  const passo = (descricao, ok, observado) => { reg.passos.push({ descricao, status: ok ? 'Aprovado' : 'Reprovado', observado }); return ok; };
  try {
    const r = await fn(passo);
    Object.assign(reg, r);
    if (!reg.status) reg.status = reg.passos.every((p) => p.status === 'Aprovado') ? 'Aprovado' : 'Reprovado';
  } catch (e) {
    reg.status = 'Bloqueado';
    reg.resultado_obtido = `Erro na execução: ${e.message}`;
  }
  reg.fim = new Date().toISOString();
  reg.ambiente = { api: BASE, commit_repositorio: commit, node: process.version, plataforma: `${process.platform} ${process.arch}` };
  const dir = path.join(EVID, id);
  fs.mkdirSync(dir, { recursive: true });
  const arq = `execucao-api-${reg.inicio.replace(/[:.]/g, '-')}.json`;
  reg.evidencia = [`evidencias/${id}/${arq}`, reg.evidencia].filter(Boolean).join('; ');
  reg.defeito_detalhe = reg.defeito.split(/[;, ]+/).filter((d) => DEFEITOS[d]).map((d) => ({ id: d, ...DEFEITOS[d] }));
  fs.writeFileSync(path.join(dir, arq), JSON.stringify(reg, null, 2) + '\n');
  resultados.push(reg);
  console.log(`${id.padEnd(10)} ${reg.status.padEnd(14)} ${reg.resultado_obtido.slice(0, 110)}`);
  // limpa os datasets criados no caso
  while (criados.length) await req('DELETE', `/datasets/${criados.pop()}`);
}

// Resultado esperado de cada caso, conforme EPD-PRJ-001, seção 4.1 (texto resumido).
const ESPERADO = {
  'CT-FUN-01': 'Dataset aceito com N = 8, valores na ordem informada; nenhuma mensagem de erro; cálculo e amostragem habilitados.',
  'CT-FUN-02': 'Dataset aceito com N = 5; sinais e casas decimais preservados.',
  'CT-FUN-03': 'Cada entrada (abc, 12a, 3..5, --7) rejeitada com mensagem; nenhum dataset criado; app não trava.',
  'CT-FUN-04': 'Confirmação bloqueada ou rejeitada com mensagem; nenhum dataset criado; cálculo e amostragem desabilitados.',
  'CT-FUN-05': 'Dataset aceito com N = 1.',
  'CT-FUN-06': 'Arquivo aceito sem erro; N = 100, valores de 1 a 100; cálculo e amostragem habilitados.',
  'CT-FUN-07': 'Arquivo aceito; dataset com N = 100 idêntico ao do CT-FUN-06.',
  'CT-FUN-08': 'Os 4 arquivos (.txt, .pdf, .xls, .json) rejeitados com mensagem citando .csv e .xlsx; nenhum dataset carregado.',
  'CT-FUN-09': 'Upload rejeitado integralmente com mensagem sobre células vazias; nenhum dataset carregado.',
  'CT-FUN-10': 'Upload rejeitado com mensagem sobre valores nulos; nenhum dataset carregado; nenhum NaN exibido.',
  'CT-FUN-11': 'Upload rejeitado com mensagem sobre valores não numéricos; nenhum dataset carregado.',
  'CT-FUN-12': 'D07a, D07b e D07c rejeitados com mensagem apropriada; app não trava; nenhum dataset carregado.',
  'CT-FUN-13': '(AT-04) Coluna de texto ignorada; arquivo aceito; usuário escolhe "idade" ou "nota".',
  'CT-FUN-14': '(AT-05) x = 3,5; 4,25; 6 e y = 10; 20; 30 (N = 3) nos dois arquivos, ou rejeição com mensagem clara sobre o formato.',
  'CT-FUN-15': 'Amostra com exatamente 25 valores, todos entre 1 e 100.',
  'CT-FUN-16': 'Nenhuma amostra de D02 com valor repetido; em D01 nenhum valor acima da sua frequência no dataset.',
  'CT-FUN-17': 'N = 1 → n = 1; N = 4 → 1; N = 5 → 2; N = 8 → 2; N = 10 → 3.',
  'CT-FUN-18': 'Nos 10 pares as duas amostras são diferentes.',
  'CT-FUN-19': 'As 10 contagens entre 242 e 358.',
  'CT-FUN-20': 'Ação desabilitada ou pedido de carregamento de dados; sem erro técnico; app não trava.',
  'CT-FUN-21': 'Opção claramente identificada abre a Calculadora; voltar retorna ao menu sem erros.',
  'CT-FUN-22': 'Média 5,0000; mediana 4,5000; moda 4; σ² 4,0000; σ 2,0000.',
  'CT-FUN-23': 'Média 5,0000; mediana 5,0000; sem moda; σ² 8,0000; σ 2,8284.',
  'CT-FUN-24': 'Medidas amostrais (divisor n − 1) iguais às da planilha sobre a amostra exibida, diferença ≤ 0,00005; n = 25.',
  'CT-FUN-25': '(AT-03) D13: modas 2 e 3, média e mediana 2,5000. D14: sem moda, média e mediana 3,0000.',
  'CT-FUN-26': 'Média, mediana e moda 5; variância e desvio padrão 0,0000 (populacionais e amostrais); sem erro.',
  'CT-FUN-27': '(AT-06) Populacional: média, mediana e moda 42, σ² e σ 0,0000. Amostral: s² e s "indisponível"; sem NaN/Infinity.',
  'CT-FUN-28': 'Média 1.000.000.010,0000; σ² 22,5000; σ 4,7434; s² 30,0000; s 5,4772.',
  'CT-FUN-29': 'Média 3,3000; mediana 2,2500; sem moda; σ² 24,5850; σ 4,9583; s 5,5436.',
  'CT-FUN-30': 'D11: s 3,1623 e σ 2,8284; D01: s² 4,5714; todos com ao menos 4 casas.',
  'CT-FUN-31': 'Variância amostral de D12 exibida como 30,7312 (NBR 5891).',
  'CT-FUN-32': 'Média, mediana, moda, variância e desvio padrão com fórmula acessível e legível.',
  'CT-FUN-33': 'Fórmula populacional com divisor N → 8,0000; amostral com n − 1 → 10,0000; iguais aos exibidos.',
  'CT-FUN-34': 'Instalação e execução sem falhas em Android 11; média 50,5000 e σ² 833,2500.',
  'CT-FUN-35': 'Instalação e execução sem falhas em iOS 15; resultados iguais aos do CT-FUN-34.',
  'CT-FUN-36': 'Resultados iguais aos do CT-FUN-34; seletor de arquivos e permissões sem falhas.',
  'CT-FUN-37': 'minSdkVersion 30; deployment target iOS 15.0; instalação em Android 10 bloqueada.',
};

// Defeitos registrados (severidade conforme Quadro 11 do EPD-PT-001).
const DEFEITOS = {
  'DEF-01': { titulo: 'Importação rejeita CSV/XLSX com linha de cabeçalho', severidade: 'S2 – Alta', requisitos: 'RF02, RF03, RN01',
    descricao: 'O leitor de arquivos trata a 1ª linha (nome da coluna) como dado e rejeita o arquivo inteiro com "Valor inválido encontrado: \'valores\'". Arquivos válidos (D02, D03) não podem ser importados, e nos arquivos inválidos a mensagem cita o cabeçalho, não o problema real.',
    reproducao: 'Importar massa-de-dados/D02.csv (cabeçalho "valores" + 1..100) → HTTP 422. Sem a linha de cabeçalho o mesmo arquivo é aceito com N = 100.',
    local: 'backend/src/services/dataset.service.js (validateAndProcessCSV: csvParser com headers:false e laço sobre todas as linhas do XLSX)' },
  'DEF-02': { titulo: 'Amostragem aleatória simples (RF04) não implementada', severidade: 'S1 – Crítica', requisitos: 'RF04, RN03, RF06',
    descricao: 'Não existe extração de amostra. O interruptor "amostra" só troca o divisor da variância para n − 1 e calcula sobre o dataset inteiro, enquanto a tela informa "Calculando sobre uma amostra de 25 elementos". É um resultado estatístico incorreto sem aviso (critério S1).',
    reproducao: 'Carregar D02 (N = 100), ligar "amostra" e calcular → n = 100 em todas as extrações, sempre com os mesmos valores.',
    local: 'backend/src/controllers/dataset.controller.js (calculateStatistics) e backend/src/routes/dataset.routes.js (sem rota de amostragem)' },
  'DEF-03': { titulo: 'Tamanho da amostra exibido com arredondamento comum em vez de ⌈0,25 × N⌉', severidade: 'S3 – Média', requisitos: 'RF04, RN03',
    descricao: 'A Calculadora mostra Math.round(0,25 × N): N = 1 → 0 e N = 5 → 1, quando o esperado é 1 e 2 (mínimo 1).',
    reproducao: 'Inserir D18/N01 (valor 1), ligar "amostra" → texto "amostra de 0 elementos".',
    local: 'frontend/src/screens/Calculadora/Calculadora.screen.jsx (tamanhoAmostraCalculado)' },
  'DEF-04': { titulo: 'Células vazias são ignoradas em silêncio na importação', severidade: 'S2 – Alta', requisitos: 'RF03, RN02',
    descricao: 'Encontrado ao isolar a causa do CT-FUN-09: sem o cabeçalho, o D04 (3 células vazias) é aceito com N = 97 e nenhum aviso. A validação aceita dado inválido (critério S2). Hoje fica mascarado pelo DEF-01.',
    reproducao: 'Importar D04.csv sem a 1ª linha → HTTP 200, N = 97.',
    local: 'backend/src/services/dataset.service.js (if (!valorString) continue)' },
  'DEF-05': { titulo: 'Medidas incorretas com um único valor (N = 1)', severidade: 'S1 – Crítica', requisitos: 'RF06',
    descricao: 'Com D17 = 42 a moda aparece como "Amodal" (esperado 42), e a variância e o desvio padrão amostrais aparecem como 0,0000 em vez de "indisponível" (hipótese AT-06). Resultado estatístico incorreto sem aviso.',
    reproducao: 'Inserir 42, calcular populacional e amostral.',
    local: 'backend/src/patterns/strategy/dados-*/…nao-agrupado.js (moda só quando maxFreq > 1; variância = 0 quando n = 1)' },
  'DEF-06': { titulo: 'Mediana, moda e desvio padrão exibidos sem fórmula', severidade: 'S3 – Média', requisitos: 'RF07',
    descricao: 'As telas de resultado mostram fórmulas só para média e variância; mediana, moda e desvio padrão aparecem sem fórmula.',
    reproducao: 'Carregar D01 → Calculadora → Não agrupados → Dados populacionais.',
    local: 'frontend/src/screens/Calculos/ResultadoPopulacional.screen.jsx e ResultadoAmostral.screen.jsx' },
  'DEF-07': { titulo: 'Versões mínimas de SO diferentes do RNF06', severidade: 'S2 – Alta', requisitos: 'RNF06',
    descricao: 'O projeto Expo não declara mínimos; valem os padrões do Expo SDK 54 / React Native 0.81: minSdk 24 (Android 7) e iOS 15.1. Android 7–10 são aceitos e iPhones com iOS 15.0 não instalam o app.',
    reproducao: 'Ver frontend/app.json (sem expo-build-properties) e node_modules/react-native (minSdk 24; min_ios_version_supported 15.1).',
    local: 'frontend/app.json' },
  'DEF-08': { titulo: 'Arquivo com várias colunas: sem escolha de coluna e colunas misturadas', severidade: 'S2 – Alta', requisitos: 'RF02, RN01, RN02',
    descricao: 'O D09 é rejeitado por causa da coluna de texto "id", e não há como escolher "idade" ou "nota" (hipótese AT-04). Isolando a causa no CT-FUN-14: sem cabeçalho, o D10a é aceito como uma lista única [3.5, 10, 4.25, 20, 6, 30], misturando x e y. O D10b (decimal com vírgula e ";") é rejeitado.',
    reproducao: 'Importar D09.csv → 422 "Valor inválido encontrado: \'id\'".',
    local: 'backend/src/services/dataset.service.js (todas as colunas achatadas em headers = [col_0])' },
};

const API = 'API (mesmo código e requisições do app)';
const INSP = 'Inspeção de código-fonte';
const API_INSP = 'API + inspeção de código-fonte';
const ESP = (id) => catalogo[id].esperado;

// ---------------------------------------------------------------- pré-condição
const ping = await req('GET', '/datasets').catch((e) => { console.error(`Servidor indisponível em ${BASE}: ${e.message}`); process.exit(2); });
console.log(`Servidor ${BASE} OK (HTTP ${ping.status}); commit ${commit}\n`);

// ================================================================ IT-01 entrada manual
await caso('CT-FUN-01', API, async (passo) => {
  const D01 = lista('D01');
  const r = await inserirManual(D01.join(' '), 'CT-FUN-01 D01');
  passo('Passos 1–4: informar os 8 valores de D01 e confirmar', r.http === 201 && r.corpo.linhas === 8, r);
  const vals = r.id ? await valoresDe(r.id) : null;
  passo('Conferir N = 8 e valores na ordem informada', JSON.stringify(vals) === JSON.stringify(D01), vals);
  const calc = r.id ? await calcular(r.id, false) : null;
  passo('Opções de cálculo habilitadas (cálculo responde 200)', calc?.http === 200, calc?.http);
  return { resultado_obtido: `HTTP ${r.http}; N = ${r.corpo?.linhas}; valores ${JSON.stringify(vals)}` };
});

await caso('CT-FUN-02', API, async (passo) => {
  const D12 = lista('D12');
  const r = await inserirManual(D12.join(' '), 'CT-FUN-02 D12');
  passo('Informar −3.5 0 2.25 10 7.75 e confirmar', r.http === 201 && r.corpo.linhas === 5, r);
  const vals = r.id ? await valoresDe(r.id) : null;
  passo('Sinais e casas decimais preservados', JSON.stringify(vals) === JSON.stringify(D12), vals);
  return { resultado_obtido: `N = ${r.corpo?.linhas}; lista ${JSON.stringify(vals)}`,
    observacoes: 'Digitado com ponto decimal, como a tela orienta ("Use PONTO para decimais").' };
});

await caso('CT-FUN-03', API, async (passo) => {
  const antes = await totalDatasets();
  const obs = [];
  for (const entrada of ['abc', '12a', '3..5', '--7']) {
    const r = await inserirManual(entrada, `CT-FUN-03 ${entrada}`);
    const api = await req('POST', '/datasets/manual', { label: 'x', values: [entrada] });
    if (api.status === 201) criados.push(api.corpo.id);
    obs.push({ entrada, app: r.rejeitadoNoApp ? r.mensagem : `aceito (HTTP ${r.http})`, api_direta: `${api.status} ${api.corpo?.message}` });
    passo(`Entrada "${entrada}" rejeitada com mensagem`, r.rejeitadoNoApp && !!r.mensagem && api.status === 400, obs.at(-1));
  }
  const depois = await totalDatasets();
  passo('Nenhum dataset criado', antes === depois, { antes, depois });
  return { resultado_obtido: `As 4 entradas rejeitadas no app ("${obs[0].app.slice(0, 60)}...") e na API (400); datasets ${antes}→${depois}` };
});

await caso('CT-FUN-04', API_INSP, async (passo) => {
  const antes = await totalDatasets();
  const vazio = await inserirManual('', 'CT-FUN-04');
  passo('Campo vazio: confirmação rejeitada com mensagem', vazio.rejeitadoNoApp, vazio);
  const espacos = await inserirManual('     ', 'CT-FUN-04');
  passo('Só espaços: confirmação rejeitada com mensagem', espacos.rejeitadoNoApp, espacos);
  const api = await req('POST', '/datasets/manual', { label: 'x', values: [] });
  passo('API também recusa lista vazia', api.status === 400, api);
  const calc = lerFonte('screens/Calculadora/Calculadora.screen.jsx');
  passo('Sem dataset, Calculadora mostra "Nenhum dataset ativo" (cálculo/amostragem desabilitados)',
    /if \(!datasetAtivo\) \{\s*setShowNoDatasetModal\(true\)/.test(calc), 'Calculadora.screen.jsx: handleCalcular');
  passo('Nenhum dataset criado', antes === (await totalDatasets()), antes);
  return { resultado_obtido: `Mensagem: "${vazio.mensagem}"; API: 400 "${api.corpo?.message}"` };
});

await caso('CT-FUN-05', API, async (passo) => {
  const r = await inserirManual('42', 'CT-FUN-05 D17');
  passo('Informar 42 e confirmar: aceito com N = 1', r.http === 201 && r.corpo.linhas === 1, r);
  return { resultado_obtido: `HTTP ${r.http}; N = ${r.corpo?.linhas}` };
});

// ================================================================ IT-02 arquivos
/** Diagnóstico: o mesmo arquivo sem a primeira linha (cabeçalho), para isolar a causa. */
async function semCabecalho(rel) {
  const linhas = lerTxt(rel).split('\n');
  return uploadConteudo(`semcab-${path.basename(rel)}`, linhas.slice(1).join('\n'));
}

await caso('CT-FUN-06', API, async (passo) => {
  const r = await upload('D02.csv');
  passo('Importar D02: aceito sem erro, N = 100', r.http === 200 && r.resumo?.linhas === 100, r);
  const vals = r.id ? await valoresDe(r.id) : null;
  passo('Valores de 1 a 100', JSON.stringify(vals) === JSON.stringify(Array.from({ length: 100 }, (_, i) => i + 1)), vals && `${vals.length} valores`);
  const diag = await semCabecalho('D02.csv');
  return { resultado_obtido: `HTTP ${r.http}: ${r.mensagem}`,
    defeito: r.http !== 200 ? 'DEF-01' : '',
    observacoes: `Diagnóstico (fora do caso): o mesmo arquivo sem a linha de cabeçalho "valores" dá HTTP ${diag.http}, N = ${diag.linhas}.` };
});

await caso('CT-FUN-07', API, async (passo) => {
  const r = await upload('D03.xlsx');
  passo('Importar D03: aceito, N = 100', r.http === 200 && r.resumo?.linhas === 100, r);
  const vals = r.id ? await valoresDe(r.id) : null;
  passo('Dataset idêntico ao do CT-FUN-06 (1 a 100)', JSON.stringify(vals) === JSON.stringify(Array.from({ length: 100 }, (_, i) => i + 1)), vals && `${vals.length} valores`);
  return { resultado_obtido: `HTTP ${r.http}: ${r.mensagem}`,
    defeito: r.http !== 200 ? 'DEF-01' : '' };
});

await caso('CT-FUN-08', API_INSP, async (passo) => {
  const antes = await totalDatasets();
  const tela = lerFonte('screens/Ingestao/IngestaoCSV.screen.jsx');
  const obs = [];
  for (const f of ['D08/dados.txt', 'D08/dados.pdf', 'D08/dados.xls', 'D08/dados.json']) {
    const nome = path.basename(f);
    const passaNoApp = nome.endsWith('.csv') || nome.endsWith('.xlsx') || nome.endsWith('.xls'); // regra da tela
    const r = await upload(f);
    const ok = r.http >= 400 && /\.csv/.test(r.mensagem || '') && /\.xlsx/.test(r.mensagem || '');
    obs.push(`${nome}: ${passaNoApp ? 'app envia ao servidor' : 'app recusa ("selecione apenas arquivos com extensão .csv ou .xlsx")'}; servidor ${r.http} "${r.mensagem}"`);
    passo(`Importar ${nome}: rejeitado com mensagem citando .csv e .xlsx`, ok, obs.at(-1));
  }
  passo('Nenhum dataset carregado', antes === (await totalDatasets()), antes);
  return { resultado_obtido: obs.join(' | '),
    observacoes: tela.includes("fileName.endsWith('.xls')") ? 'A tela deixa .xls passar para o servidor (IngestaoCSV.screen.jsx), mas o servidor recusa com a mensagem correta.' : '' };
});

async function casoRejeicao(id, arquivo, regexMotivo, motivo, valoresInvalidos, defeitoDiag = '') {
  await caso(id, API, async (passo) => {
    const antes = await totalDatasets();
    const r = await upload(arquivo);
    passo(`Importar ${arquivo}: upload rejeitado`, r.http >= 400, r);
    const citaMotivo = regexMotivo.test(r.mensagem || '') || valoresInvalidos.some((v) => (r.mensagem || '').includes(`'${v}'`));
    passo(`Mensagem trata de ${motivo}`, citaMotivo, r.mensagem);
    passo('Nenhum dataset carregado', antes === (await totalDatasets()), antes);
    const diag = await semCabecalho(arquivo);
    const diagTxt = diag.http === 200
      ? `ACEITO com N = ${diag.linhas} (as linhas inválidas são ignoradas em silêncio)`
      : `rejeitado (${diag.http}): ${String(diag.mensagem).split('\n')[1] || diag.mensagem}`;
    return {
      resultado_obtido: `HTTP ${r.http}: ${String(r.mensagem).replace(/\n/g, ' ')}`,
      defeito: [citaMotivo ? '' : 'DEF-01', diag.http === 200 ? defeitoDiag : ''].filter(Boolean).join(', '),
      observacoes: `A rejeição é causada pelo cabeçalho, não pelo problema testado (${motivo}). Para isolar a causa (análise do defeito, não é caso novo), o mesmo arquivo sem a linha de cabeçalho é ${diagTxt}.`,
    };
  });
}
await casoRejeicao('CT-FUN-09', 'D04.csv', /vazi/i, 'células vazias', [], 'DEF-04');
await casoRejeicao('CT-FUN-10', 'D05.csv', /nul|NaN/i, 'valores nulos (NaN, null, NA)', ['NaN', 'null', 'NA']);
await casoRejeicao('CT-FUN-11', 'D06.csv', /^$/, 'valores não numéricos (12a, abc, 1O0)', ['12a', 'abc', '1O0']);

await caso('CT-FUN-12', API, async (passo) => {
  const antes = await totalDatasets();
  const obs = [];
  for (const f of ['D07/D07a.csv', 'D07/D07b.csv', 'D07/D07c.csv']) {
    const r = await upload(f);
    obs.push(`${path.basename(f)}: ${r.http} "${String(r.mensagem).split('\n')[0]}"`);
    passo(`Importar ${path.basename(f)}: rejeitado com mensagem`, r.http >= 400 && !!r.mensagem, obs.at(-1));
  }
  passo('Servidor continua respondendo (não trava)', (await req('GET', '/datasets')).status === 200, null);
  passo('Nenhum dataset carregado', antes === (await totalDatasets()), antes);
  return { resultado_obtido: obs.join(' | ') };
});

await caso('CT-FUN-13', API, async (passo) => {
  const r = await upload('D09.csv');
  passo('Importar D09: arquivo aceito (coluna id ignorada)', r.http === 200, r);
  passo('Sistema oferece escolha entre "idade" e "nota"', false, 'O backend grava todos os valores numa coluna única (headers = [col_0]); não há escolha de coluna.');
  return { resultado_obtido: `HTTP ${r.http}: ${String(r.mensagem).replace(/\n/g, ' ')}`,
    defeito: 'DEF-01, DEF-08' };
});

await caso('CT-FUN-14', API, async (passo) => {
  const obs = [];
  for (const f of ['D10/D10a.csv', 'D10/D10b.csv']) {
    const r = await upload(f);
    const vals = r.id ? await valoresDe(r.id) : null;
    const msg = String(r.mensagem || '').replace(/\n/g, ' ');
    obs.push({ arquivo: path.basename(f), http: r.http, mensagem: msg, valores: vals });
    const ok = r.http === 200 ? JSON.stringify(vals) === JSON.stringify([3.5, 10, 4.25, 20, 6, 30]) : /decimal|delimit|separador/i.test(msg);
    passo(`Importar ${path.basename(f)}: x = 3,5; 4,25; 6 e y = 10; 20; 30, ou rejeição com mensagem clara sobre o formato`, ok, obs.at(-1));
  }
  const diagA = await semCabecalho('D10/D10a.csv');
  const diagB = await semCabecalho('D10/D10b.csv');
  const va = diagA.id ? await valoresDe(diagA.id) : null;
  const vb = diagB.id ? await valoresDe(diagB.id) : null;
  return { resultado_obtido: obs.map((o) => `${o.arquivo}: ${o.http} ${o.mensagem.slice(0, 70)}`).join(' | '),
    defeito: 'DEF-01, DEF-08',
    observacoes: `Os dois arquivos são rejeitados pelo cabeçalho ("x" / "x;y") e a mensagem não trata do formato. Para isolar a causa, sem cabeçalho: D10a → ${diagA.http} ${va ? JSON.stringify(va) : ''}; ` +
      `D10b → ${diagB.http} ${vb ? JSON.stringify(vb) : String(diagB.mensagem).split('\n')[1]}. O leitor junta as colunas x e y numa lista só.` };
});

// ================================================================ IT-03 amostragem
async function carregarD02() {
  const up = await upload('D02.csv');
  if (up.id) return { id: up.id, via: 'upload' };
  const r = await inserirManual(Array.from({ length: 100 }, (_, i) => i + 1).join(' '), 'D02 (manual)');
  return { id: r.id, via: `inserção manual (o upload de D02 falha: ${up.http})` };
}
const calculadoraFonte = lerFonte('screens/Calculadora/Calculadora.screen.jsx');
const nNaTela = (N) => Math.round(N * 0.25); // Calculadora.screen.jsx: tamanhoAmostraCalculado
const temRotaAmostra = !/amostra/i.test(fs.readFileSync(path.join(REPO, 'backend/src/routes/dataset.routes.js'), 'utf-8')) ? false : true;

await caso('CT-FUN-15', API_INSP, async (passo) => {
  const d = await carregarD02();
  const c = await calcular(d.id, true);
  passo('Acionar a extração: existe ação que extrai e exibe a amostra', temRotaAmostra, 'Não há rota de amostragem no backend nem tela que exiba os valores sorteados; o interruptor "amostra" só troca o divisor para n − 1.');
  passo('Amostra com exatamente 25 valores', c.n === 25, { n_usado_no_calculo: c.n, texto_na_tela: `amostra de ${nNaTela(100)} elementos` });
  return { resultado_obtido: `A tela diz "amostra de ${nNaTela(100)} elementos", mas os cálculos usam n = ${c.n} (o dataset inteiro); D02 carregado por ${d.via}`,
    defeito: 'DEF-02' };
});

function lerEvidenciaJest(casoId) {
  const dir = path.join(EVID, casoId);
  const arq = fs.readdirSync(dir).filter((f) => /^execucao-\d/.test(f)).sort().at(-1);
  return arq ? { arquivo: path.join('evidencias', casoId, arq), ...JSON.parse(fs.readFileSync(path.join(dir, arq), 'utf-8')) } : null;
}
for (const id of ['CT-FUN-16', 'CT-FUN-19']) {
  await caso(id, 'Automático (Jest, PT-03)', async (passo) => {
    const ev = lerEvidenciaJest(id);
    if (!ev) return { status: 'Não executado', resultado_obtido: 'Rode antes: npm test' };
    for (const p of ev.passos) passo(p.descricao, p.status === 'Aprovado', p.erro || p.observado);
    return { status: ev.status, resultado_obtido: ev.passos.filter((p) => p.erro).map((p) => p.erro).join(' | ') || 'todos os passos aprovados',
      defeito: ev.status === 'Reprovado' ? 'DEF-02' : '', evidencia: `${ev.arquivo}; resultados/automacao/junit-ciclo1.xml; resultados/automacao/console-jest.txt` };
  });
}

await caso('CT-FUN-17', API_INSP, async (passo) => {
  const linhas = [];
  for (const N of [1, 4, 5, 8, 10]) {
    const r = await inserirManual(lista(`D18/N${String(N).padStart(2, '0')}`).join(' '), `CT-FUN-17 N=${N}`);
    const c = await calcular(r.id, true);
    const esperado = Math.max(1, Math.ceil(0.25 * N));
    linhas.push(`N=${N}: esperado ${esperado}, tela ${nNaTela(N)}, cálculo ${c.n}`);
    passo(`N = ${N} → n = ${esperado}`, nNaTela(N) === esperado && c.n === esperado, { esperado, texto_na_tela: nNaTela(N), n_no_calculo: c.n });
  }
  return { resultado_obtido: linhas.join('; '),
    defeito: 'DEF-02, DEF-03' };
});

await caso('CT-FUN-18', API, async (passo) => {
  const d = await carregarD02();
  const pares = [];
  for (let i = 0; i < 10; i++) {
    const a = await calcular(d.id, true); const b = await calcular(d.id, true);
    pares.push(JSON.stringify(a.bruto) !== JSON.stringify(b.bruto));
  }
  const iguais = pares.filter((x) => !x).length;
  passo('10 pares de extrações: conjuntos diferentes em todos', iguais === 0, { pares_iguais: iguais });
  return { resultado_obtido: `${iguais} de 10 pares idênticos (sempre o dataset inteiro, n = 100)`, defeito: 'DEF-02' };
});

await caso('CT-FUN-20', API_INSP, async (passo) => {
  passo('Sem dataset, a Calculadora exibe "Nenhum dataset ativo" e pede o carregamento',
    calculadoraFonte.includes('Nenhum dataset ativo') && /handleCalcular[\s\S]{0,120}setShowNoDatasetModal\(true\)/.test(calculadoraFonte), 'Calculadora.screen.jsx');
  const r = await req('POST', '/datasets/999999/calcular', { strategyType: 'NAO_AGRUPADOS', isAmostra: true });
  passo('Servidor responde sem erro técnico para dataset inexistente', r.status === 404, r);
  return { resultado_obtido: `Modal "Nenhum dataset ativo" com botão para a Home; API ${r.status} "${r.corpo?.message}"`,
    observacoes: 'O interruptor de amostra continua clicável sem dataset, mas nenhum cálculo é disparado. Confirmar visualmente no dispositivo.' };
});

await caso('CT-FUN-24', API, async (passo) => {
  const d = await carregarD02();
  const c = await calcular(d.id, true);
  passo('Extrair a amostra e obter os 25 valores exibidos', false, 'Nenhuma amostra é exibida pelo app (RF04 não implementado).');
  passo('Medidas amostrais com n = 25', c.n === 25, { n: c.n, exibido: c.exibido });
  const dif = comparar('D02 amostral (dataset inteiro)', c.exibido, { media: ESP('D02').media, variancia: ESP('D02').variancia_amostral, desvioPadrao: ESP('D02').desvio_padrao_amostral });
  return { resultado_obtido: `n = ${c.n}; média ${c.exibido.media}; s² ${c.exibido.variancia}; s ${c.exibido.desvioPadrao}`,
    defeito: 'DEF-02',
    observacoes: `Sobre o dataset inteiro o divisor n − 1 está correto (${dif.length ? dif.join('; ') : 'confere com 841,6667 e 29,0115'}).` };
});

// ================================================================ IT-04 menu
await caso('CT-FUN-21', INSP, async (passo) => {
  const tabs = lerFonte('routes/app.tabs.jsx');
  const home = lerFonte('screens/Home/Home.screen.jsx');
  passo('Menu tem opção que abre a Calculadora', /name="Calculadora"\s+component=\{CalculadoraScreen\}/.test(tabs) && home.includes("navigate('Calculadora')"), 'Aba "Análise" e botão "Estatística Descritiva" na Home');
  passo('Comando de voltar retorna ao menu', calculadoraFonte.includes("navigate('MainApp', { screen: 'HomeTab' })"), 'Botão voltar → HomeTab');
  return { resultado_obtido: 'Aba "Análise" e botão "Estatística Descritiva" (seção "Cálculos") abrem a Calculadora; voltar leva à Home',
    observacoes: 'Nenhum rótulo diz "Calculadora Estatística"; avaliar no dispositivo se a opção está "claramente identificada".' };
});

// ================================================================ IT-05 cálculos
async function casoCalculo(id, conjunto, { pop = {}, amo = {} }, extra = {}, defeitoSeFalhar = '') {
  await caso(id, API, async (passo) => {
    const r = await inserirManual(lista(conjunto).join(' '), `${id} ${conjunto}`);
    const dif = [];
    const obtido = [];
    if (Object.keys(pop).length) {
      const c = await calcular(r.id, false);
      const d = comparar('Populacional', c.exibido, pop);
      passo(`Cálculos populacionais de ${conjunto}`, d.length === 0, c.exibido);
      dif.push(...d); obtido.push(`pop: ${Object.keys(pop).map((k) => `${k} ${c.exibido[k]}`).join(', ')}`);
    }
    if (Object.keys(amo).length) {
      const c = await calcular(r.id, true);
      const d = comparar('Amostral', c.exibido, amo);
      passo(`Cálculos amostrais de ${conjunto}`, d.length === 0, { exibido: c.exibido, bruto: c.bruto });
      dif.push(...d); obtido.push(`amo: ${Object.keys(amo).map((k) => `${k} ${c.exibido[k]}`).join(', ')}`);
    }
    return { resultado_obtido: obtido.join(' | '), defeito: dif.length ? defeitoSeFalhar : '',
      ...extra, observacoes: [dif.length ? `Divergências: ${dif.join('; ')}.` : '', extra.observacoes].filter(Boolean).join(' ') };
  });
}
const P = (e) => ({ media: e.media, mediana: e.mediana, moda: e.moda, variancia: e.variancia_populacional, desvioPadrao: e.desvio_padrao_populacional });

await casoCalculo('CT-FUN-22', 'D01', { pop: P(ESP('D01')) });
await casoCalculo('CT-FUN-23', 'D11', { pop: P(ESP('D11')) }, { observacoes: 'O app exibe "Amodal"; considerado equivalente a "sem moda" (AT-03).' });

// CT-FUN-25 tem dois conjuntos
await caso('CT-FUN-25', API, async (passo) => {
  const obtido = []; const dif = [];
  for (const [conj, esp] of [['D13', ESP('D13')], ['D14', ESP('D14')]]) {
    const r = await inserirManual(lista(conj).join(' '), `CT-FUN-25 ${conj}`);
    const c = await calcular(r.id, false);
    const d = comparar(conj, c.exibido, { moda: esp.moda, media: esp.media, mediana: esp.mediana });
    passo(`${conj}: moda, média e mediana`, d.length === 0, c.exibido);
    dif.push(...d); obtido.push(`${conj}: moda ${c.exibido.moda}, média ${c.exibido.media}, mediana ${c.exibido.mediana}`);
  }
  return { resultado_obtido: obtido.join(' | '), defeito: dif.join('; ') };
});

const D15 = ESP('D15');
await casoCalculo('CT-FUN-26', 'D15', { pop: P(D15), amo: { variancia: D15.variancia_amostral, desvioPadrao: D15.desvio_padrao_amostral } });
const D17 = ESP('D17');
await casoCalculo('CT-FUN-27', 'D17', { pop: P(D17), amo: { variancia: D17.variancia_amostral, desvioPadrao: D17.desvio_padrao_amostral } },
  { observacoes: 'Esperado segundo a hipótese AT-06 (variância amostral com N = 1 "indisponível"). Com um único valor a moda é 42 (há uma moda, não "sem moda").' }, 'DEF-05');
const D16 = ESP('D16');
await casoCalculo('CT-FUN-28', 'D16', { pop: { media: D16.media, variancia: D16.variancia_populacional, desvioPadrao: D16.desvio_padrao_populacional },
  amo: { variancia: D16.variancia_amostral, desvioPadrao: D16.desvio_padrao_amostral } });
const D12 = ESP('D12');
await casoCalculo('CT-FUN-29', 'D12', { pop: P(D12), amo: { desvioPadrao: D12.desvio_padrao_amostral } });

await caso('CT-FUN-30', API, async (passo) => {
  const r11 = await inserirManual(lista('D11').join(' '), 'CT-FUN-30 D11');
  const a11 = await calcular(r11.id, true); const p11 = await calcular(r11.id, false);
  passo('D11: desvio padrão amostral 3,1623 (arredonda para cima)', a11.exibido.desvioPadrao === '3.1623', a11.exibido.desvioPadrao);
  passo('D11: desvio padrão populacional 2,8284 (mantém)', p11.exibido.desvioPadrao === '2.8284', p11.exibido.desvioPadrao);
  const r01 = await inserirManual(lista('D01').join(' '), 'CT-FUN-30 D01');
  const a01 = await calcular(r01.id, true);
  passo('D01: variância amostral 4,5714', a01.exibido.variancia === '4.5714', a01.exibido.variancia);
  passo('Todos com ao menos 4 casas', [a11, p11, a01].every((c) => /\.\d{4}$/.test(c.exibido.desvioPadrao)), 'formatDecimal → toFixed(4)');
  return { resultado_obtido: `D11 s = ${a11.exibido.desvioPadrao}, σ = ${p11.exibido.desvioPadrao}; D01 s² = ${a01.exibido.variancia}` };
});

await caso('CT-FUN-31', API, async (passo) => {
  const r = await inserirManual(lista('D12').join(' '), 'CT-FUN-31 D12');
  const c = await calcular(r.id, true);
  passo('Variância amostral de D12 exibida como 30,7312 (NBR 5891, empate → par)', c.exibido.variancia === '30.7312', { exibido: c.exibido.variancia, bruto: c.bruto.variancia });
  return { resultado_obtido: `s² exibida ${c.exibido.variancia} (valor devolvido pela API ${c.bruto.variancia})`,
    defeito: '',
    observacoes: 'O código usa toFixed(4) (sem regra de empate da NBR 5891). O resultado depende da representação binária do número; verificar com outros empates no Ciclo 4.' };
});

// ================================================================ IT-06 fórmulas
const telaPop = lerFonte('screens/Calculos/ResultadoPopulacional.screen.jsx');
const telaAmo = lerFonte('screens/Calculos/ResultadoAmostral.screen.jsx');
await caso('CT-FUN-32', INSP, async (passo) => {
  const temFormula = {
    'média': /μ = ∑x \/ N/.test(telaPop) && /X̄ = ∑x \/ n/.test(telaAmo),
    mediana: /['>]\s*Md\s*=/.test(telaPop + telaAmo),
    moda: /['>]\s*Mo\s*=/.test(telaPop + telaAmo),
    'variância': /σ² = ∑\(xᵢ - μ\)² \/ N/.test(telaPop) && /s² = ∑\(xᵢ - X̄\)² \/ \(n - 1\)/.test(telaAmo),
    'desvio padrão': /σ\s*=\s*√|s\s*=\s*√|√/.test(telaPop + telaAmo),
  };
  for (const [k, v] of Object.entries(temFormula)) passo(`Fórmula exibida para ${k}`, v, v ? 'presente' : 'ausente');
  const faltam = Object.entries(temFormula).filter(([, v]) => !v).map(([k]) => k);
  return { resultado_obtido: `Fórmulas presentes: ${Object.keys(temFormula).filter((k) => temFormula[k]).join(', ')}; ausentes: ${faltam.join(', ')}`,
    defeito: faltam.length ? 'DEF-06' : '' };
});

await caso('CT-FUN-33', API_INSP, async (passo) => {
  const r = await inserirManual(lista('D11').join(' '), 'CT-FUN-33 D11');
  const p = await calcular(r.id, false); const a = await calcular(r.id, true);
  const soma = lista('D11').reduce((s, x) => s + (x - 5) ** 2, 0); // 40
  passo('Fórmula populacional σ² = ∑(xᵢ − μ)²/N → 40/5 = 8,0000 = exibido', telaPop.includes('σ² = ∑(xᵢ - μ)² / N') && p.exibido.variancia === formatDecimal(soma / 5), p.exibido.variancia);
  passo('Fórmula amostral s² = ∑(xᵢ − X̄)²/(n − 1) → 40/4 = 10,0000 = exibido', telaAmo.includes('s² = ∑(xᵢ - X̄)² / (n - 1)') && a.exibido.variancia === formatDecimal(soma / 4), a.exibido.variancia);
  return { resultado_obtido: `σ² = ${p.exibido.variancia} (divisor N); s² = ${a.exibido.variancia} (divisor n − 1)` };
});

// ================================================================ IT-10 plataformas
for (const [id, disp] of [['CT-FUN-34', 'DV-01 (Android 11)'], ['CT-FUN-35', 'DV-04 (iOS 15)'], ['CT-FUN-36', 'DV-02 e DV-05 (versões recentes)']]) {
  await caso(id, 'Não executável sem dispositivo', async (passo) => {
    const up = await upload('D02.csv');
    passo('Parte servidor do passo 3: importar D02', up.http === 200, `${up.http} ${String(up.mensagem).split('\n')[1] || up.mensagem}`);
    return { status: 'Bloqueado',
      resultado_obtido: `Não executado: requer o dispositivo ${disp} para instalar e executar o app.`,
      defeito: up.http === 200 ? '' : 'DEF-01',
      observacoes: `Mesmo com o dispositivo, o passo 3 seria bloqueado: o servidor recusa o D02 (HTTP ${up.http}, DEF-01).${id === 'CT-FUN-35' ? ' Além disso, o app exige iOS 15.1 (DEF-07), então não instala em iOS 15.0.' : ''}` };
  });
}

await caso('CT-FUN-37', INSP, async (passo) => {
  const nm = path.join(REPO, 'frontend', 'node_modules');
  const minSdk = (fs.readFileSync(path.join(nm, 'react-native/gradle/libs.versions.toml'), 'utf-8').match(/minSdk = "(\d+)"/) || [])[1];
  const ios = (fs.readFileSync(path.join(nm, 'react-native/scripts/cocoapods/helpers.rb'), 'utf-8').match(/min_ios_version_supported\s+return '([\d.]+)'/) || [])[1];
  const app = JSON.parse(fs.readFileSync(path.join(REPO, 'frontend/app.json'), 'utf-8'));
  const expo = JSON.parse(fs.readFileSync(path.join(nm, 'expo/package.json'), 'utf-8')).version;
  const semNativo = !fs.existsSync(path.join(REPO, 'frontend/android')) && !fs.existsSync(path.join(REPO, 'frontend/ios'));
  const sobrescrito = JSON.stringify(app).includes('minSdkVersion') || JSON.stringify(app).includes('deploymentTarget');
  passo('minSdkVersion = 30 (Android 11)', minSdk === '30', `minSdk efetivo ${minSdk} (Android 7.0), padrão do Expo SDK ${expo}; app.json não define expo-build-properties`);
  passo('Deployment target iOS = 15.0', ios === '15.0', `deployment target efetivo ${ios}, padrão do React Native`);
  passo('Instalação em Android 10 bloqueada', false, `Não executado (sem dispositivo). Com minSdk ${minSdk} a instalação em Android 10 (API 29) seria permitida.`);
  return { resultado_obtido: `minSdk ${minSdk}; iOS ${ios}; projeto Expo gerenciado (sem pastas android/ios: ${semNativo}); valores não sobrescritos no app.json: ${!sobrescrito}`,
    defeito: 'DEF-07' };
});

// ---------------------------------------------------------------- consolidação
resultados.sort((a, b) => a.caso.localeCompare(b.caso));
const FIM = new Date().toISOString();
const qtd = (st) => resultados.filter((r) => r.status === st).length;
const total = resultados.length;
const executados = total - qtd('Bloqueado');
const aprov = qtd('Aprovado');
const passRate = executados ? (100 * aprov / executados) : 0;
const pct = (x) => x.toFixed(1).replace('.', ',');
const esc = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const csv = (s) => { const t = String(s ?? '').replace(/\r?\n/g, ' '); return /[",]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const ambiente = {
  commit, node: process.version, so: `${process.platform} ${process.arch}`, api: BASE,
  dispositivo: 'Nenhum (execução por API e inspeção de código no computador do testador)',
};

// JSON consolidado
fs.mkdirSync(path.join(RESULT, 'automacao'), { recursive: true });
fs.writeFileSync(path.join(RESULT, 'automacao', 'execucao-ciclo1-api.json'),
  JSON.stringify({ inicio: INICIO, fim: FIM, ambiente, totais: { total, executados, aprovados: aprov, reprovados: qtd('Reprovado'), bloqueados: qtd('Bloqueado'), pass_rate: passRate }, defeitos: DEFEITOS, resultados }, null, 2) + '\n');

// Diário de testes (1 linha por execução)
const linhasDiario = resultados.map((r) => ({
  caso: r.caso, titulo: r.titulo, requisitos: r.requisitos, prioridade: r.prioridade, tipo: projetado[r.caso].tipo,
  massa_de_dados: r.massa_de_dados, data_hora: r.inicio, build_commit: commit, dispositivo: r.nivel === 'Não executável sem dispositivo' ? '—' : 'Nenhum (API/inspeção)',
  sistema_operacional: `Servidor ${process.platform} ${process.arch}, Node ${process.version}`, rede: BASE, executor: 'automacao/executar-ciclo1.mjs',
  status: r.status, resultado_esperado: r.resultado_esperado, resultado_obtido: r.resultado_obtido, defeito: r.defeito, evidencia: r.evidencia,
  observacoes: [r.observacoes, `Divergência: ${r.divergencia}`].filter(Boolean).join(' '),
}));
fs.writeFileSync(path.join(RESULT, 'diario-de-testes.csv'),
  [COLUNAS_DIARIO.join(','), ...linhasDiario.map((l) => COLUNAS_DIARIO.map((c) => csv(l[c])).join(','))].join('\n') + '\n');

// Defeitos com os casos afetados
const casosDoDefeito = (d) => resultados.filter((r) => r.defeito.split(/[;, ]+/).includes(d)).map((r) => r.caso);
const mdDefeitos = [
  '# Registro de defeitos – Ciclo 1', '',
  `Execução de ${INICIO} · commit \`${commit}\` · severidade conforme Quadro 11 do Plano de Teste (EPD-PT-001). Situação de todos: **Novo**.`, '',
  ...Object.entries(DEFEITOS).flatMap(([id, d]) => [
    `## ${id} – ${d.titulo}`, '',
    `| Campo | Valor |`, '|---|---|',
    `| Severidade | ${d.severidade} |`, `| Requisitos | ${d.requisitos} |`, `| Casos | ${casosDoDefeito(id).join(', ')} |`,
    `| Build / commit | \`${commit}\` (servidor local, Node ${process.version}) |`,
    `| Descrição | ${esc(d.descricao)} |`, `| Como reproduzir | ${esc(d.reproducao)} |`, `| Local provável | ${esc(d.local)} |`,
    `| Evidência | ${casosDoDefeito(id).map((c) => `evidencias/${c}/`).join(', ')} |`, '',
  ]),
].join('\n');
fs.writeFileSync(path.join(RESULT, 'defeitos.md'), mdDefeitos);

// Resumo de execução
const altas = resultados.filter((r) => r.prioridade === 'Alta');
const s1s2 = Object.entries(DEFEITOS).filter(([, d]) => /^S[12]/.test(d.severidade));
const resumo = [
  '# Resumo de execução – Ciclo 1 (Testes Funcionais)', '',
  'Projeto de testes de origem: EPD-PRJ-001 (Trabalho 2), seção 4.1 – casos CT-FUN-01 a CT-FUN-37.',
  'Registro de cada execução: [diario-de-testes.csv](diario-de-testes.csv) · defeitos: [defeitos.md](defeitos.md) · detalhes: [automacao/execucao-ciclo1-api.md](automacao/execucao-ciclo1-api.md).', '',
  '## Ambiente efetivamente utilizado', '', '| Item | Valor |', '|---|---|',
  `| Commit do repositório (app e backend) | \`${commit}\` (branch ciclo1-Teste) |`,
  `| Servidor | backend/server.js local, ${BASE}, Node ${process.version}, ${process.platform} ${process.arch}; banco SQLite descartável, criado para a execução |`,
  `| Frontend | código de frontend/src no mesmo commit (parse da entrada, formatação e telas); Expo SDK 54, React Native 0.81 |`,
  '| Dispositivo Android / iOS | Nenhum nesta execução |',
  '| Massa de dados | `massa-de-dados/catalogo.json` (SHA-256 de cada arquivo), gerada por `automacao/gerar_massa_de_dados.py` |',
  `| Período | ${INICIO} a ${FIM} |`, '',
  '## Totais', '', '| Status | Quantidade |', '|---|---|',
  `| Aprovado | ${aprov} |`, `| Reprovado | ${qtd('Reprovado')} |`, `| Bloqueado | ${qtd('Bloqueado')} |`, `| **Total** | **${total}** |`, '',
  `Executados: ${executados} de ${total} · Pass rate (aprovados ÷ executados): **${pct(passRate)}%** · Prioridade Alta executados: ${altas.filter((r) => r.status !== 'Bloqueado').length} de ${altas.length}`, '',
  '## Critérios de saída do Ciclo 1 (EPD-PT-001, Quadro 15)', '', '| Critério | Meta | Obtido | Situação |', '|---|---|---|---|',
  `| CT executados | 37 | ${executados} | ${executados === 37 ? 'Atingido' : 'Não atingido'} |`,
  `| Pass rate | ≥ 95% | ${pct(passRate)}% | ${passRate >= 95 ? 'Atingido' : 'Não atingido'} |`,
  `| CT de prioridade Alta executados | 100% | ${pct(100 * altas.filter((r) => r.status !== 'Bloqueado').length / altas.length)}% | ${altas.every((r) => r.status !== 'Bloqueado') ? 'Atingido' : 'Não atingido'} |`,
  `| Defeitos S1 e S2 em aberto | 0 | ${s1s2.length} (${s1s2.map(([id]) => id).join(', ')}) | ${s1s2.length ? 'Não atingido' : 'Atingido'} |`, '',
  '## Resultado por caso', '', '| Caso | Requisitos | Prioridade | Status | Defeito |', '|---|---|---|---|---|',
  ...resultados.map((r) => `| ${r.caso} | ${r.requisitos} | ${r.prioridade} | ${r.status} | ${r.defeito || '—'} |`), '',
  '## Defeitos registrados', '', '| ID | Casos | Requisito | Severidade | Situação |', '|---|---|---|---|---|',
  ...Object.entries(DEFEITOS).map(([id, d]) => `| ${id} – ${d.titulo} | ${casosDoDefeito(id).join(', ')} | ${d.requisitos} | ${d.severidade} | Novo |`), '',
].join('\n');
fs.writeFileSync(path.join(RESULT, 'resumo-execucao.md'), resumo);

// Tabela detalhada
const md = [
  '# Execução do Ciclo 1 – registro detalhado por caso', '',
  `Data: ${INICIO} · Commit: \`${commit}\` · Servidor: ${BASE} · Node ${process.version}`, '',
  '| Identificador | Requisito | Prioridade | Resultado esperado | Resultado obtido | Status | Evidência | Defeito | Nível de execução / observações |',
  '|---|---|---|---|---|---|---|---|---|',
  ...resultados.map((r) => `| ${r.caso} | ${r.requisitos} | ${r.prioridade} | ${esc(r.resultado_esperado)} | ${esc(r.resultado_obtido)} | **${r.status}** | ${esc(r.evidencia)} | ${r.defeito || '—'} | ${esc(r.nivel)}. ${esc(r.observacoes)} |`),
  '',
].join('\n');
fs.writeFileSync(path.join(RESULT, 'automacao', 'execucao-ciclo1-api.md'), md);
console.log(`\nTotal ${total} · Aprovado ${aprov} · Reprovado ${qtd('Reprovado')} · Bloqueado ${qtd('Bloqueado')} · pass rate ${pct(passRate)}%`);
