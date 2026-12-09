/**
 * Fluxo ponta a ponta dos CT-REG-01, 02 e 03 (e base do CT-REG-07):
 * carregar dados -> cálculos populacionais -> amostra de 25% -> cálculos amostrais -> fórmulas.
 */
import {
  calcular, divergencias, esperado, formulasExibidas, inserirManual, nExibidoNaTela, popEsperada, valoresDe,
} from './epdata.mjs';

/**
 * @param reg        Registro do caso
 * @param conjunto   id do conjunto no catálogo (D01, D02, D03)
 * @param carregar   async () => { ok, id, N, observado } – passo 1 do caso
 * @param valoresTxt texto com os mesmos valores, para seguir o fluxo se o passo 1 falhar
 */
export async function fluxoCompleto(reg, { conjunto, carregar, valoresTxt, descricaoCarga }) {
  const e = esperado(conjunto);
  const nAmostra = e.tamanho_amostra_25pct;
  const resumo = [];

  // Passo 1 – carregar
  const c = await carregar();
  const okCarga = reg.verificar(descricaoCarga, c.ok, c.observado, `aceito, N = ${e.N}`);
  let id = c.id;
  resumo.push(`Passo 1: ${c.ok ? `aceito, N = ${c.N}` : `falhou (${c.observado})`}`);
  if (!okCarga) {
    // Sem isso os passos 2 a 4 ficariam sem verificação e outras regressões ficariam escondidas.
    const alt = await inserirManual(valoresTxt, `${reg.d.caso} (contingência)`);
    id = alt.id;
    reg.observar(`O passo 1 falhou; para verificar os passos 2 a 4 os mesmos ${e.N} valores foram inseridos pela entrada manual (HTTP ${alt.http}). O status do caso continua Reprovado por causa do passo 1.`);
  }
  if (!id) { reg.bloquear('Passos 2 a 4', 'nenhum dataset disponível para seguir o fluxo'); return { resumo: resumo.join(' · ') }; }

  // Passo 2 – cálculos populacionais
  const pop = await calcular(id, false);
  const difPop = divergencias(pop.exibido, popEsperada(e));
  reg.verificar('Conferir os cálculos populacionais', pop.http === 200 && difPop.length === 0,
    { http: pop.http, exibido: pop.exibido, divergencias: difPop }, popEsperada(e));
  resumo.push(`Passo 2: ${difPop.length ? difPop.join('; ') : `média ${pop.exibido.media}, mediana ${pop.exibido.mediana}, moda ${pop.exibido.moda}, σ² ${pop.exibido.variancia}, σ ${pop.exibido.desvioPadrao}`}`);

  // Passo 3 – amostra e cálculos amostrais
  const tela = nExibidoNaTela(e.N);
  const amo = await calcular(id, true);
  const okN = reg.verificar(`Extrair a amostra: n = ${nAmostra}`, tela.n === nAmostra && amo.n === nAmostra,
    { texto_na_tela: `amostra de ${tela.n} elementos (${tela.regra})`, n_usado_no_calculo: amo.n }, `n = ${nAmostra}`);
  if (tela.n !== nAmostra) reg.defeito('DEF-03');
  if (amo.n !== nAmostra) {
    reg.defeito('DEF-02');
    reg.verificar('Conferir os cálculos amostrais sobre a amostra extraída', false,
      `o cálculo amostral usa os ${amo.n} valores do dataset inteiro (só troca o divisor para n − 1): média ${amo.exibido.media}, s² ${amo.exibido.variancia}`,
      `medidas calculadas sobre os ${nAmostra} valores da amostra`);
  } else {
    reg.bloquear('Conferir os cálculos amostrais sobre a amostra extraída', 'a API não expõe quais valores foram sorteados');
  }
  resumo.push(`Passo 3: tela "${tela.n} elementos", cálculo com n = ${amo.n}${okN ? '' : ` (esperado ${nAmostra})`}`);

  // Passo 4 – fórmulas
  const f = formulasExibidas();
  const faltam = Object.keys(f).filter((k) => !f[k]);
  if (reg.verificar('Conferir as fórmulas dos resultados (média, mediana, moda, variância, desvio padrão)', faltam.length === 0,
    { presentes: Object.keys(f).filter((k) => f[k]), ausentes: faltam }) === false) reg.defeito('DEF-06');
  resumo.push(`Passo 4: fórmulas ausentes: ${faltam.join(', ') || 'nenhuma'}`);

  return { resumo: resumo.join(' · '), id, pop, valores: id ? await valoresDe(id) : null };
}
