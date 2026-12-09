/**
 * CT-REG-08 – Regressão de desempenho (EPD-PRJ-001, 4.4).
 * Repete o CT-INT-06 com D19 (3 execuções) e compara a média com a linha de base do Ciclo 3.
 * Tempo medido: do envio do arquivo até a resposta dos cálculos populacionais (resultados iniciais).
 * Linha de base: EPDATA_BASELINE_CT_INT_06 (segundos) ou evidência do CT-INT-06 em testes/.
 */
import fs from 'node:fs';
import path from 'node:path';
import { calcular, esperado, REPO, upload } from '../lib/epdata.mjs';
import { executarCaso } from './_comum.mjs';

const EXECUCOES = 3;
const LIMITE_S = 120;

function linhaDeBase() {
  if (process.env.EPDATA_BASELINE_CT_INT_06) return { media: Number(process.env.EPDATA_BASELINE_CT_INT_06), fonte: 'EPDATA_BASELINE_CT_INT_06' };
  const achados = [];
  const procurar = (dir) => {
    for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
      if (f.name === 'node_modules') continue;
      const p = path.join(dir, f.name);
      if (f.isDirectory()) procurar(p); else if (/CT-INT-06/.test(p) && f.name.endsWith('.json')) achados.push(p);
    }
  };
  procurar(path.join(REPO, 'testes'));
  for (const a of achados) {
    const j = JSON.parse(fs.readFileSync(a, 'utf-8'));
    const media = j.linha_de_base?.media_s ?? j.media_s;
    if (typeof media === 'number') return { media, fonte: path.relative(REPO, a) };
  }
  return null;
}

async function medir(rel, conteudo) {
  const t0 = performance.now();
  const u = await upload(rel, conteudo);
  const c = u.id ? await calcular(u.id, false) : null;
  const s = (performance.now() - t0) / 1000;
  return { s: Number(s.toFixed(2)), http: u.http, mensagem: u.mensagem, N: u.N, exibido: c?.exibido };
}

test('CT-REG-08 – Regressão de desempenho (D19)', () => executarCaso('CT-REG-08', {
  titulo: 'Regressão de desempenho', requisitos: 'RNF02', prioridade: 'Média', massa: 'D19 sem a linha de cabeçalho (D19-sem-cabecalho.csv)',
  esperado: 'Média de até 120% da linha de base do Ciclo 3 e nunca acima de 120 s; resultados corretos (média 50,5000; variância 833,2500).',
}, async (reg) => {
  const e = esperado('D19');
  const ok = (m) => m.http === 200 && m.N === e.N && m.exibido?.media === e.media && m.exibido?.variancia === e.variancia_populacional;
  const tempos = [];
  for (let i = 1; i <= EXECUCOES; i++) {
    const m = await medir('D19-sem-cabecalho.csv');
    tempos.push(m.s);
    reg.verificar(`Execução ${i}: importar D19 (sem cabeçalho) e exibir resultados corretos em até ${LIMITE_S} s`, ok(m) && m.s <= LIMITE_S,
      { tempo_s: m.s, http: m.http, mensagem: m.mensagem, N: m.N, exibido: m.exibido }, `≤ ${LIMITE_S} s; N = ${e.N}; média ${e.media}; σ² ${e.variancia_populacional}`);
  }
  const media = tempos.reduce((a, b) => a + b, 0) / tempos.length;
  const base = linhaDeBase();
  if (base) {
    reg.verificar(`Média (${media.toFixed(2)} s) ≤ 120% da linha de base (${base.media} s, ${base.fonte})`, media <= 1.2 * base.media, { media_s: media, limite_s: 1.2 * base.media });
  } else {
    reg.bloquear('Comparar a média com a linha de base do CT-INT-06 (Ciclo 3)', 'linha de base inexistente: não há evidência do CT-INT-06 no repositório (Ciclo 3 não executado/registrado).');
  }

  // Diagnóstico (não altera o status): o D19 original, com a linha de cabeçalho "valores".
  const original = await medir('D19.csv');
  reg.observar('Massa: D19-sem-cabecalho.csv (= D19.csv sem a linha "valores", massa-de-dados/catalogo.json), usada porque o original é recusado pelo DEF-01. Divergência em relação ao projeto: dado de entrada sem cabeçalho.');
  reg.observar(`Diagnóstico com o D19 original: HTTP ${original.http} em ${original.s} s${original.http === 200 ? '' : `: ${String(original.mensagem).slice(0, 90)} (DEF-01 continua aberto)`}.`);
  reg.observar('Divergência de ambiente: medição no servidor local (loopback), sem dispositivo e sem Wi-Fi; o tempo não inclui a rede nem a renderização no app.');
  reg.obtido(`Tempos: ${tempos.join(' s, ')} s (média ${media.toFixed(2)} s); ${reg.d.passos.filter((p) => p.status === 'Reprovado').length ? 'resultados iniciais não exibidos' : 'resultados corretos'}${base ? '' : '; sem linha de base do Ciclo 3'}.`);
}));
