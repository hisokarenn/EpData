/**
 * Consolida a execução do Ciclo 4 (regressão), no mesmo modelo do Ciclo 1.
 *
 * Lê as evidências JSON (evidencias/CT-REG-0x/ e evidencias/suite/CT-FUN-16/) e gera:
 *   resultados/diario-de-testes.csv                       1 linha por caso (rodada válida, sem cabeçalho)
 *   resultados/automacao/diario-rodada1-com-cabecalho.csv  1ª rodada, com as bases originais (histórico)
 *   resultados/resumo-execucao.md
 *   resultados/defeitos.md
 *   resultados/execucao-ciclo4.json                       dados consolidados (usados pelo gerador do .docx)
 *
 * Uso: node consolidar-ciclo4.mjs
 * Rodadas: a mais recente de cada caso é a rodada válida (2ª, bases sem cabeçalho); a primeira é o histórico.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const CICLO = path.resolve(AQUI, '..');
const EVID = path.join(CICLO, 'evidencias');
const RES = path.join(CICLO, 'resultados');
const DEF_CICLO1 = path.resolve(CICLO, '..', 'ciclo-1-funcionais', 'resultados', 'defeitos.md');

const BUILD = '697e0df (branch ciclo4-Teste; código do app idêntico ao da build 8289705 do Ciclo 1)';
const EXECUTOR = 'Karen (Test Lead) – execução automatizada (Jest + Newman)';
const DISPOSITIVO = 'Nenhum (API e inspeção do código do app)';
const SO = 'Servidor: Linux x64, Node v24.19.0';
const REDE = 'Loopback (backend local em http://localhost:3999/api)';

// Metadados do projeto (EPD-PRJ-001, seção 4.4) e da forma de execução
const CASOS = {
  'CT-REG-01': { itens: 'IT-02, IT-03, IT-05, IT-06', projetado: 'Manual/Automático', tipo: 'Automatizado (Jest)', junit: '' },
  'CT-REG-02': { itens: 'IT-02, IT-03, IT-05, IT-06', projetado: 'Manual/Automático', tipo: 'Automatizado (Jest)', junit: '' },
  'CT-REG-03': { itens: 'IT-01, IT-03, IT-05, IT-06', projetado: 'Manual/Automático', tipo: 'Automatizado (Jest)', junit: '' },
  'CT-REG-04': { itens: 'IT-01, IT-02', projetado: 'Manual/Automático', tipo: 'Automatizado (Jest + Newman)', junit: 'resultados/newman/newman-reg04.json (Newman dentro do caso); resultados/newman/junit-newman-reg04.xml (Newman pela linha de comando, 11h59)' },
  'CT-REG-05': { itens: 'IT-05', projetado: 'Automático', tipo: 'Automatizado (Jest)', junit: '' },
  'CT-REG-06': { itens: '—', projetado: 'Manual/Automático', tipo: 'Automatizado (Jest): verificação da pré-condição', junit: '' },
  'CT-REG-07': { itens: 'IT-10', projetado: 'Manual/Automático', tipo: 'Automatizado (inspeção da build); dispositivos indisponíveis', junit: '' },
  'CT-REG-08': { itens: 'IT-07', projetado: 'Automático', tipo: 'Automatizado (Jest)', junit: 'resultados/automacao/junit-CT-REG-08.xml' },
  'CT-FUN-16': { itens: 'IT-03', projetado: 'Automático', tipo: 'Automatizado (Jest, script do Ciclo 1) – suíte de regressão 4.4.1', junit: 'resultados/automacao/junit-suite-CT-FUN-16.xml',
    titulo: 'Amostra sem reposição', requisitos: 'RF04, RN03', prioridade: 'Alta', massa: 'D01, D02',
    esperado: 'Nenhuma amostra de D02 com valor repetido (25 valores distintos); em D01 nenhum valor acima da sua frequência no dataset (n = 2).' },
};

// Capturas de tela do terminal da execução oficial (evidencias/capturas-terminal), por caso
const CAPTURAS = {
  'CT-REG-01': [['TR1.png', 'npm test -- CT-REG-01: Reprovado (amostra com n = 100; fórmulas ausentes)']],
  'CT-REG-02': [['TR2.png', 'npm test -- CT-REG-02: Reprovado (amostra com n = 100; fórmulas ausentes)']],
  'CT-REG-03': [['TR3.png', 'npm test -- CT-REG-03: Reprovado (amostra com n = 8; fórmulas ausentes)']],
  'CT-REG-04': [['TR4.png', 'npm test -- CT-REG-04: Reprovado (D04 aceito; contagem final de datasets; passo 2 manual bloqueado)'],
    ['newman.png', 'npm run newman (1/3): requisições 00 a 04 – D04 aceito com HTTP 200 (asserções 1 a 3 falham); D05, D06 e D07a rejeitados'],
    ['newman(2).png', 'npm run newman (2/3): requisições 05 a 11 – D07b, D07c, D08a a D08d e "abc" rejeitados com a mensagem do motivo'],
    ['newman(3).png', 'npm run newman (3/3): contagem final (asserção 4 falha) e totais – 13 requisições, 42 asserções, 4 falhas']],
  'CT-REG-05': [['TR5.png', 'npm test -- CT-REG-05: Aprovado']],
  'CT-REG-06': [['TR6.png', 'npm test -- CT-REG-06: Bloqueado (nenhum defeito "Resolvido")']],
  'CT-REG-07': [['TR7.png', 'npm test -- CT-REG-07: Bloqueado (DV-01, DV-02, DV-04 e DV-05 indisponíveis)']],
  'CT-REG-08': [['TR8.png', 'npm test -- CT-REG-08: Bloqueado (linha de base do CT-INT-06 inexistente); 3 medições aprovadas']],
  'CT-FUN-16': [['suite CT-FUN-16.png', 'npm run suite:ct-fun-16: Reprovado (D02 n = 100; D01 n = 8 nas 500 amostras)']],
};

// Divergência entre o projetado e o executado, por caso
const DIVERGENCIA = {
  'CT-REG-01': 'Executado por script (mesmas requisições e mesmo código de parse/formatação do app), sem dispositivo; fórmulas verificadas por inspeção das telas. Entrada D02 sem a linha de cabeçalho (o original é recusado pelo DEF-01).',
  'CT-REG-02': 'Como no CT-REG-01, com D03 sem a linha de cabeçalho.',
  'CT-REG-03': 'Executado por script, sem dispositivo; a entrada passa pela mesma função de parse do app.',
  'CT-REG-04': 'Passo 1 conforme o projeto (Newman), contra o servidor local em vez do staging; D04, D05 e D06 sem a linha de cabeçalho. Passo 2 (manual, Android e iOS) não executado.',
  'CT-REG-05': 'Nenhuma: caso automático executado como projetado (Jest contra o servidor da build).',
  'CT-REG-06': 'Pré-condição não atendida: nenhum defeito "Resolvido".',
  'CT-REG-07': 'Dispositivos DV-01, DV-02, DV-04 e DV-05 indisponíveis; só a configuração da build foi verificada.',
  'CT-REG-08': 'Medido no servidor local (loopback), sem Wi-Fi e sem dispositivo; D19 sem a linha de cabeçalho; sem linha de base do Ciclo 3.',
  'CT-FUN-16': 'Nenhuma: script Jest do Ciclo 1 reexecutado contra a build candidata, com a evidência gravada no Ciclo 4.',
};

// Resumo curto do obtido (para as tabelas do resumo e do relatório)
const OBTIDO_CURTO = {
  'CT-REG-01': 'D02 sem cabeçalho aceito (N = 100); população 50.5000 / 50.5000 / 833.2500 / 28.8661; amostra: tela "25 elementos", cálculo com n = 100; fórmulas só de média e variância',
  'CT-REG-02': 'D03 sem cabeçalho aceito (N = 100, valores 1 a 100); resultados iguais aos do CT-REG-01; mesma falha na amostra e nas fórmulas',
  'CT-REG-03': 'D01 aceito (N = 8); 5.0000 / 4.5000 / 4.0000 / 4.0000 / 2.0000; amostra: tela "2 elementos", cálculo com n = 8; fórmulas só de média e variância',
  'CT-REG-04': 'Newman: 42 asserções, 4 falhas – D04 sem cabeçalho aceito com N = 97 (e por isso a contagem final de datasets mudou); D05, D06, D07a–c, D08a–d e "abc" rejeitados com mensagem do motivo',
  'CT-REG-05': '70 comparações (D01, D11 a D16, populacional e amostral): todas iguais ao esperado',
  'CT-REG-06': 'Não executado: 0 de 8 defeitos "Resolvido"; código do app sem alteração desde o Ciclo 1',
  'CT-REG-07': 'Não executado nos dispositivos; build com minSdk 24 e iOS 15.1 (DV-04 em iOS 15.0 não instalaria)',
  'CT-FUN-16': 'D02: n = 100 (esperado 25); D01: n = 8 nas 500 extrações (esperado 2), sem violação de frequência',
};

// ------------------------------------------------------------------ leitura das evidências
const normaliza = (s) => String(s ?? '').replace(/populacionals/g, 'populacionais').replace(/amostrals/g, 'amostrais');
function rodadas(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /^execucao-.*\.json$/.test(f)).sort()
    .map((f) => ({ arquivo: path.relative(CICLO, path.join(dir, f)), ...JSON.parse(fs.readFileSync(path.join(dir, f), 'utf-8')) }));
}
const local = (iso) => {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}h${p(d.getMinutes())}`;
};

function registro(caso, ev) {
  const m = CASOS[caso];
  const passos = (ev.passos || []).map((p) => ({ descricao: normaliza(p.descricao), status: p.status, esperado: p.esperado ?? null,
    observado: p.erro ? p.erro : p.observado }));
  const defeitos = ev.defeitos ?? (ev.status === 'Reprovado' ? ['DEF-02'] : []); // a evidência do CT-FUN-16 (formato do Ciclo 1) não lista defeitos
  return {
    caso, titulo: m.titulo ?? ev.titulo, requisitos: [].concat(ev.requisitos ?? m.requisitos).join(', '), prioridade: ev.prioridade ?? m.prioridade,
    itens: m.itens, tipo_projetado: m.projetado, tipo: m.tipo, massa_de_dados: ev.massa_de_dados ?? m.massa,
    data_hora: local(ev.inicio), inicio: ev.inicio, fim: ev.fim, status: ev.status,
    resultado_esperado: ev.resultado_esperado ?? m.esperado,
    resultado_obtido: normaliza(ev.resultado_obtido || passos.filter((p) => p.status !== 'Aprovado').map((p) => (typeof p.observado === 'string' ? p.observado : JSON.stringify(p.observado))).join(' | ')),
    obtido_curto: OBTIDO_CURTO[caso], defeitos, observacoes: (ev.observacoes || []).map(normaliza), divergencia: DIVERGENCIA[caso],
    evidencia: [ev.arquivo, ...(CAPTURAS[caso] || []).map(([f]) => `captura evidencias/capturas-terminal/${f}`), m.junit].filter(Boolean).join('; '),
    capturas: (CAPTURAS[caso] || []).map(([arquivo, descricao]) => ({ arquivo, descricao })), passos,
  };
}

const ordem = Object.keys(CASOS);
const dirDe = (c) => (c === 'CT-FUN-16' ? path.join(EVID, 'suite', c) : path.join(EVID, c));
const todas = Object.fromEntries(ordem.map((c) => [c, rodadas(dirDe(c))]));
for (const c of ordem) if (!todas[c].length) throw new Error(`sem evidência para ${c}; rode npm test e npm run suite:ct-fun-16`);
const validos = ordem.map((c) => registro(c, todas[c].at(-1)));
const primeira = ordem.filter((c) => c.startsWith('CT-REG') && todas[c].length > 1).map((c) => registro(c, todas[c][0]));

const fmtS = (x) => x.toFixed(2).replace('.', ',');
{
  const r = validos.find((v) => v.caso === 'CT-REG-08');
  const t = r.passos.filter((p) => p.observado && p.observado.tempo_s !== undefined).map((p) => p.observado.tempo_s);
  const media = t.reduce((a, b) => a + b, 0) / t.length;
  r.tempos = t;
  r.obtido_curto = `${t.length} execuções corretas: ${t.map(fmtS).join(' s, ')} s (média ${fmtS(media)} s, máximo ${fmtS(Math.max(...t))} s); sem linha de base para o critério de 120%`;
}

// Observação de triagem encontrada na evidência do CT-REG-08 (fora do resultado esperado do caso)
const reg08 = validos.find((r) => r.caso === 'CT-REG-08');
const modaD19 = reg08.passos.find((p) => p.observado?.exibido)?.observado.exibido.moda || '';
if (modaD19.split(',').length > 1) {
  reg08.observacoes.push(`Fora do escopo do caso: com o D19 (cada valor de 1 a 100 repetido 17.000 vezes) a moda exibida lista os ${modaD19.split(',').length} valores; o catálogo da massa espera "sem moda". O CT-REG-08 verifica só média e variância, então isto não altera o status; fica para triagem (mesmo critério de moda do CT-FUN-25).`);
}

// ------------------------------------------------------------------ histórico de execuções
// Todas as execuções gravadas, classificadas. A oficial é a mais recente de cada caso (a das capturas).
const BASES_SEM_CABECALHO = '2026-12-09T15:05'; // geração das variantes sem cabeçalho (11h05–11h11 local)
function classificar(caso, ev, oficial) {
  if (oficial) return 'Oficial (com captura de tela)';
  const semServidor = (ev.passos || []).some((p) => /servidor indispon/i.test(String(p.observado ?? p.erro ?? '')));
  if (semServidor || /:3000\//.test(ev.ambiente?.api || '')) return 'Invalidada: servidor não alcançado (EPDATA_API_URL na porta 3000; erro de configuração do ambiente de teste)';
  if (caso.startsWith('CT-REG') && ev.inicio < BASES_SEM_CABECALHO) return '1ª rodada: bases originais, com cabeçalho';
  return 'Repetição anterior (mesmo resultado da oficial)';
}
const historico = ordem.flatMap((c) => todas[c].map((ev, i) => ({
  caso: c, data_hora: local(ev.inicio), inicio: ev.inicio, status: ev.status, api: ev.ambiente?.api,
  classificacao: classificar(c, ev, i === todas[c].length - 1), evidencia: ev.arquivo,
}))).sort((a, b) => a.inicio.localeCompare(b.inicio));
// Toda repetição precisa ter o mesmo status da oficial; se não tiver, a classificação está errada.
for (const h of historico.filter((x) => x.classificacao.startsWith('Repetição'))) {
  const of = validos.find((v) => v.caso === h.caso);
  if (of.status !== h.status) h.classificacao = `Repetição anterior com status diferente (${h.status}) – verificar`;
}

// ------------------------------------------------------------------ diário (CSV)
const COLUNAS = ['caso', 'titulo', 'requisitos', 'prioridade', 'tipo', 'massa_de_dados', 'data_hora', 'build_commit', 'dispositivo',
  'sistema_operacional', 'rede', 'executor', 'status', 'resultado_esperado', 'resultado_obtido', 'defeito', 'evidencia', 'observacoes'];
const csv = (s) => { const t = String(s ?? '').replace(/\r?\n/g, ' '); return /[",]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t; };
const linhaDiario = (r) => ({ ...r, build_commit: BUILD, dispositivo: DISPOSITIVO, sistema_operacional: SO, rede: REDE, executor: EXECUTOR,
  requisitos: r.requisitos.replace(/, /g, '; '), defeito: r.defeitos.join(', '),
  observacoes: [...r.observacoes, `Divergência: ${r.divergencia}`].join(' ') });
const gravarCSV = (arq, regs) => fs.writeFileSync(arq,
  [COLUNAS.join(','), ...regs.map(linhaDiario).map((l) => COLUNAS.map((k) => csv(l[k])).join(','))].join('\n') + '\n');
fs.mkdirSync(path.join(RES, 'automacao'), { recursive: true });
gravarCSV(path.join(RES, 'diario-de-testes.csv'), validos);
gravarCSV(path.join(RES, 'automacao', 'diario-rodada1-com-cabecalho.csv'), primeira);
fs.writeFileSync(path.join(RES, 'automacao', 'historico-execucoes.csv'),
  ['caso,data_hora,status,api,classificacao,evidencia', ...historico.map((h) => [h.caso, h.data_hora, h.status, h.api, h.classificacao, h.evidencia].map(csv).join(','))].join('\n') + '\n');

// ------------------------------------------------------------------ totais
const reg = validos.filter((r) => r.caso.startsWith('CT-REG'));
const qtd = (lista, st) => lista.filter((r) => r.status === st).length;
const pct = (a, b) => (b ? (100 * a / b).toFixed(1).replace('.', ',') : '0,0') + '%';
const executados = reg.length - qtd(reg, 'Bloqueado');
const alta = reg.filter((r) => r.prioridade === 'Alta');
const totais = { total: reg.length, aprovados: qtd(reg, 'Aprovado'), reprovados: qtd(reg, 'Reprovado'), bloqueados: qtd(reg, 'Bloqueado'),
  executados, pass_rate: executados ? qtd(reg, 'Aprovado') / executados : 0,
  alta: { total: alta.length, aprovados: qtd(alta, 'Aprovado'), reprovados: qtd(alta, 'Reprovado'), bloqueados: qtd(alta, 'Bloqueado') } };

// ------------------------------------------------------------------ defeitos
function defeitosCiclo1() {
  return fs.readFileSync(DEF_CICLO1, 'utf-8').split(/^## /m).slice(1).map((b) => {
    const [titulo, ...resto] = b.split('\n');
    const campos = {};
    for (const l of resto) { const m = l.match(/^\| ([^|]+?) \| (.+) \|$/); if (m && m[1] !== 'Campo' && !m[1].startsWith('---')) campos[m[1].trim()] = m[2].trim(); }
    const [id, ...t] = titulo.split(' – ');
    return { id: id.trim(), titulo: t.join(' – ').trim(), campos };
  });
}
const NO_CICLO4 = {
  'DEF-01': { situacao: 'Reproduzido', casos: 'CT-REG-01, CT-REG-02, CT-REG-04, CT-REG-08 (diagnóstico com o arquivo original)',
    obs: 'Os arquivos originais com a linha "valores" (D02, D03, D04, D05, D06, D19) continuam recusados com HTTP 422 "Valor inválido encontrado: \'valores\'". Para não bloquear os fluxos, a rodada válida usou as variantes sem cabeçalho; o defeito aparece no diagnóstico de cada caso.' },
  'DEF-02': { situacao: 'Reproduzido', casos: 'CT-REG-01, CT-REG-02, CT-REG-03, CT-FUN-16 (suíte)',
    obs: 'Com "amostra" ligada, o cálculo usa o dataset inteiro: n = 100 no D02/D03 (esperado 25) e n = 8 no D01 (esperado 2). No CT-FUN-16, n = 100 e n = 8 em todas as extrações.' },
  'DEF-03': { situacao: 'Não exercitado', casos: '—',
    obs: 'Os casos do Ciclo 4 usam N = 100 e N = 8, em que Math.round e ⌈0,25 × N⌉ dão o mesmo n (25 e 2). Nenhum caso do Ciclo 4 tem N = 1 ou N = 5.' },
  'DEF-04': { situacao: 'Reproduzido', casos: 'CT-REG-04',
    obs: 'D04 sem cabeçalho aceito com HTTP 200 e N = 97; as 3 células vazias foram ignoradas sem aviso e um dataset foi criado.' },
  'DEF-05': { situacao: 'Não exercitado', casos: '—', obs: 'O conjunto de ouro do CT-REG-05 (D01, D11 a D16) não inclui N = 1 (D17).' },
  'DEF-06': { situacao: 'Reproduzido', casos: 'CT-REG-01, CT-REG-02, CT-REG-03',
    obs: 'Inspeção das telas de resultado: fórmulas presentes só para média e variância; ausentes para mediana, moda e desvio padrão.' },
  'DEF-07': { situacao: 'Confirmado por inspeção', casos: 'CT-REG-07',
    obs: 'A build continua com minSdk 24 e deployment target iOS 15.1; o DV-04 (iOS 15) não instalaria a build se estiver em 15.0.' },
  'DEF-08': { situacao: 'Não exercitado', casos: '—', obs: 'Os casos do Ciclo 4 não usam arquivos com várias colunas (D09, D10).' },
};
const defs = defeitosCiclo1().map((d) => ({ ...d, ciclo4: NO_CICLO4[d.id] }));
const mdDef = [
  '# Registro de defeitos – Ciclo 4 (Regressão)', '',
  `Execução automatizada em 09/12/2026 (Jest + Newman contra o backend local) · build \`697e0df\` (branch ciclo4-Teste) · severidade conforme Quadro 11 do Plano de Teste (EPD-PT-001).`,
  'Nenhum defeito novo foi encontrado. Os oito defeitos do Ciclo 1 continuam na situação **Novo**: nenhum foi corrigido nesta build, e o código do app (backend/src, frontend/src, app.json) é idêntico ao da build 8289705 do Ciclo 1. A descrição, a reprodução e o local provável são os do registro do Ciclo 1; os campos "Situação no Ciclo 4", "Casos (Ciclo 4)" e "Observado no Ciclo 4" trazem o que esta regressão mostrou.', '',
  ...defs.flatMap((d) => [
    `## ${d.id} – ${d.titulo}`, '', '| Campo | Valor |', '|---|---|',
    `| Severidade | ${d.campos['Severidade']} |`, `| Requisitos | ${d.campos['Requisitos']} |`,
    `| Situação | Novo (aberto) |`, `| Situação no Ciclo 4 | ${d.ciclo4.situacao} |`,
    `| Casos (Ciclo 4) | ${d.ciclo4.casos} |`, `| Casos (Ciclo 1) | ${d.campos['Casos']} |`,
    `| Build / commit | \`697e0df\` (Ciclo 4, servidor local Node v24.19.0); registrado originalmente na \`8289705\` |`,
    `| Descrição | ${d.campos['Descrição']} |`, `| Como reproduzir | ${d.campos['Como reproduzir']} |`,
    `| Local provável | ${d.campos['Local provável']} |`, `| Observado no Ciclo 4 | ${d.ciclo4.obs} |`,
    `| Evidência | ${d.ciclo4.casos === '—' ? 'Ciclo 1: ' + d.campos['Evidência'] : validos.filter((r) => d.ciclo4.casos.includes(r.caso)).map((r) => r.evidencia.split(';')[0]).join('; ')} |`, '',
  ]),
].join('\n');
fs.writeFileSync(path.join(RES, 'defeitos.md'), mdDef);

// ------------------------------------------------------------------ resumo
const linkEv = (r) => `[JSON](../${r.evidencia.split(';')[0]})`;
const resumo = [
  '# Resumo de execução – Ciclo 4 (Testes de Regressão)', '',
  'Projeto de testes de origem: EPD-PRJ-001 (Trabalho 2), seção 4.4 – casos CT-REG-01 a CT-REG-08 e suíte de regressão (seção 4.4.1).',
  'Registro de cada execução: [diario-de-testes.csv](diario-de-testes.csv) · defeitos: [defeitos.md](defeitos.md) · suíte e análise de impacto: [../suite-regressao.md](../suite-regressao.md).', '',
  '## Ambiente efetivamente utilizado', '', '| Item | Valor |', '|---|---|',
  `| Build / commit | ${BUILD} |`,
  '| Servidor | backend/server.js local, porta 3999, Node v24.19.0, Linux x64; banco SQLite descartável criado em /tmp/epdata4 |',
  '| Dispositivo | Nenhum: execução automatizada por API e inspeção do código do app |',
  `| Rede | ${REDE} |`,
  '| Ferramentas | Jest 29.7 + jest-junit 16 (ESM), Newman 6 (CT-REG-04) |',
  '| Massa de dados | Ciclo 1 (`ciclo-1-funcionais/massa-de-dados`) + variantes sem cabeçalho (`massa-de-dados/`), SHA-256 conferido a cada uso |',
  (() => { const ini = validos.map((r) => r.inicio).sort()[0]; const fim = validos.map((r) => r.fim).sort().at(-1);
    return `| Execução oficial | 09/12/2026, ${local(ini).slice(11)} a ${local(fim).slice(11)} (horário local, UTC−4), um caso por vez, com captura de tela do terminal de cada caso (\`evidencias/capturas-terminal/\`); bases sem cabeçalho. Newman pela linha de comando às 11h59. |`; })(),
  '| Outras execuções | 1ª rodada às 10h58 com as bases originais ([automacao/diario-rodada1-com-cabecalho.csv](automacao/diario-rodada1-com-cabecalho.csv)); repetições às 11h12 e 11h47 com o mesmo resultado; execuções das 11h48–11h52 invalidadas (servidor não alcançado). Lista completa: [automacao/historico-execucoes.csv](automacao/historico-execucoes.csv) |',
  `| Responsável pela execução | ${EXECUTOR} |`, '',
  '## Totais (CT-REG-01 a 08)', '', '| Status | Quantidade |', '|---|---|',
  `| Aprovado | ${totais.aprovados} |`, `| Reprovado | ${totais.reprovados} |`, `| Bloqueado | ${totais.bloqueados} |`, `| **Total** | **${totais.total}** |`, '',
  `Executados: ${executados} de ${totais.total} · Pass rate (aprovados ÷ executados): **${pct(totais.aprovados, executados)}** · Prioridade Alta: ${alta.length} casos (${totais.alta.aprovados} aprovado, ${totais.alta.reprovados} reprovados, ${totais.alta.bloqueados} bloqueados)`, '',
  'Suíte de regressão (seção 4.4.1): o caso automático CT-FUN-16 foi reexecutado (**Reprovado**, DEF-02). Os casos manuais do Ciclo 1 não foram selecionados pela análise de impacto (código do app sem alteração) e os CT-INT-01 a 09 do Ciclo 3 estão **Bloqueados** (sem artefatos no repositório). Detalhes em [../suite-regressao.md](../suite-regressao.md).', '',
  '## Critério de avaliação do ciclo (EPD-PRJ-001, PT-08)', '', '| Critério | Meta | Obtido | Situação |', '|---|---|---|---|',
  `| Casos de prioridade Alta aprovados | 100% | ${pct(totais.alta.aprovados, alta.length)} (${totais.alta.aprovados} de ${alta.length}); CT-FUN-16 reprovado; CT-INT bloqueados | Não atingido |`,
  '| Regressão S1 ou S2 (falha nova em algo que passava) | nenhuma | nenhuma: todas as falhas reproduzem defeitos já registrados (DEF-01, 02, 04, 06) | Atingido |',
  '| **Resultado do Ciclo 4** | | | **Reprovado** |', '',
  '## Resultado por caso', '', '| Caso | Requisitos | Prioridade | Tipo | Status | Defeito | Evidência |', '|---|---|---|---|---|---|---|',
  ...validos.map((r) => `| ${r.caso} | ${r.requisitos} | ${r.prioridade} | ${r.tipo} | ${r.status} | ${r.defeitos.join(', ') || '—'} | ${linkEv(r)} |`), '',
  '## 1ª rodada (bases originais, com cabeçalho) × execução oficial', '', '| Caso | 1ª rodada | Execução oficial | O que mudou |', '|---|---|---|---|',
  ...primeira.map((p) => { const v = validos.find((r) => r.caso === p.caso); return `| ${p.caso} | ${p.status} | ${v.status} | ${p.status === v.status && p.defeitos.join() === v.defeitos.join() ? 'Sem mudança' : `defeitos ${p.defeitos.join(', ') || '—'} → ${v.defeitos.join(', ') || '—'}`} |`; }), '',
  '## Capturas de tela da execução oficial', '', '| Caso | Captura | O que mostra | JSON da mesma execução |', '|---|---|---|---|',
  ...validos.flatMap((r) => r.capturas.map((c) => `| ${r.caso} | [${c.arquivo}](../evidencias/capturas-terminal/${encodeURI(c.arquivo)}) | ${c.descricao} | ${c.arquivo.startsWith('newman') ? 'junit-newman-reg04.xml (Newman pela linha de comando, 11h59)' : path.basename(r.evidencia.split(';')[0])} |`)), '',
  'Cada captura mostra, na linha `[CT-REG-0x] <status> · evidencias/...`, o nome do JSON gravado na mesma execução. A captura do CT-FUN-16 mostra só o final da saída; o JSON correspondente é o da mesma hora (11h56). As capturas do Newman são da execução pela linha de comando (11h59), com o mesmo resultado da execução do Newman dentro do CT-REG-04 (11h55): 42 asserções, 4 falhas.', '',
  '## Histórico de execuções', '', '| Classificação | Execuções |', '|---|---|',
  ...[...new Set(historico.map((h) => h.classificacao))].map((k) => { const hs = historico.filter((h) => h.classificacao === k);
    return `| ${k} | ${hs.length} (${[...new Set(hs.map((h) => h.data_hora.slice(11)))].join(', ')}) |`; }), '',
  'As execuções invalidadas não entram nos totais: o servidor estava no ar na porta 3999, mas os testes foram disparados sem a variável EPDATA_API_URL e procuraram a porta 3000. A falha é do ambiente de teste, não do sistema; o padrão dos scripts foi corrigido para a porta 3999.', '',
  '## Defeitos no Ciclo 4', '', '| ID | Título | Severidade | Situação no Ciclo 4 | Casos (Ciclo 4) |', '|---|---|---|---|---|',
  ...defs.map((d) => `| ${d.id} | ${d.titulo} | ${d.campos['Severidade']} | ${d.ciclo4.situacao} | ${d.ciclo4.casos} |`), '',
  'Nenhum defeito novo. Todos continuam na situação **Novo**. Detalhes: [defeitos.md](defeitos.md).', '',
].join('\n');
fs.writeFileSync(path.join(RES, 'resumo-execucao.md'), resumo);

// ------------------------------------------------------------------ JSON consolidado
fs.writeFileSync(path.join(RES, 'execucao-ciclo4.json'), JSON.stringify({
  build: BUILD, executor: EXECUTOR, dispositivo: DISPOSITIVO, rede: REDE, totais,
  casos: validos, historico, primeira_rodada: primeira.map(({ caso, status, defeitos, data_hora, evidencia, resultado_obtido }) => ({ caso, status, defeitos, data_hora, evidencia, resultado_obtido })),
  defeitos: defs.map((d) => ({ id: d.id, titulo: d.titulo, ...d.campos, ciclo4: d.ciclo4 })),
}, null, 2) + '\n');

console.log(`CT-REG: ${totais.aprovados} Aprovado · ${totais.reprovados} Reprovado · ${totais.bloqueados} Bloqueado · pass rate ${pct(totais.aprovados, executados)}`);
console.log('gerados: resultados/diario-de-testes.csv, resumo-execucao.md, defeitos.md, execucao-ciclo4.json, automacao/diario-rodada1-com-cabecalho.csv');
