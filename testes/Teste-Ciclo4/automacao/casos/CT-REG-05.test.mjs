/**
 * CT-REG-05 – Conjunto de ouro de cálculos (EPD-PRJ-001, 4.4).
 * D01, D11 a D16 com os resultados esperados de 4 casas dos CT-FUN-22 a CT-FUN-31
 * (populacionais e amostrais), comparados com o que as telas de resultado exibem.
 */
import { amoEsperada, calcular, divergencias, esperado, inserirManual, listaManual, popEsperada } from '../lib/epdata.mjs';
import { executarCaso } from './_comum.mjs';

const OURO = {
  D01: 'CT-FUN-22, CT-FUN-30', D11: 'CT-FUN-23, CT-FUN-30, CT-FUN-33', D12: 'CT-FUN-29, CT-FUN-31',
  D13: 'CT-FUN-25', D14: 'CT-FUN-25', D15: 'CT-FUN-26', D16: 'CT-FUN-28',
};

test('CT-REG-05 – Conjunto de ouro de cálculos', () => executarCaso('CT-REG-05', {
  titulo: 'Conjunto de ouro de cálculos', requisitos: 'RF06, RNF04', prioridade: 'Alta', massa: Object.keys(OURO).join(', '),
  esperado: 'Todos os resultados iguais aos esperados, na regra de arredondamento adotada (4 casas).',
}, async (reg) => {
  const falhas = [];
  let comparacoes = 0;
  for (const [id, origem] of Object.entries(OURO)) {
    const e = esperado(id);
    const m = await inserirManual(listaManual(id), `CT-REG-05 ${id}`);
    if (!reg.verificar(`${id}: dataset criado com N = ${e.N}`, m.http === 201 && m.N === e.N, m.rejeitadoNoApp ? m.mensagem : `HTTP ${m.http}, N = ${m.N}`)) continue;
    for (const [tipo, isAmostra, esp] of [['populacional', false, popEsperada(e)], ['amostral', true, amoEsperada(e)]]) {
      const c = await calcular(m.id, isAmostra);
      const dif = divergencias(c.exibido, esp);
      comparacoes += Object.keys(esp).length;
      reg.verificar(`${id} (${origem}) – medidas ${tipo === "populacional" ? "populacionais" : "amostrais"}`, c.http === 200 && dif.length === 0, { http: c.http, exibido: c.exibido, divergencias: dif }, esp);
      if (dif.length) falhas.push(`${id} ${tipo}: ${dif.join('; ')}`);
    }
  }
  reg.obtido(falhas.length ? falhas.join(' | ') : `${comparacoes} comparações em ${Object.keys(OURO).length} conjuntos, todas iguais ao esperado.`);
}));
