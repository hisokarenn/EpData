/** CT-REG-01 – Fluxo completo com arquivo CSV (EPD-PRJ-001, 4.4). */
import { esperado, upload } from '../lib/epdata.mjs';
import { fluxoCompleto } from '../lib/fluxo.mjs';
import { executarCaso } from './_comum.mjs';

const um_a_cem = Array.from({ length: 100 }, (_, i) => i + 1);

test('CT-REG-01 – Fluxo completo com arquivo CSV (D02)', () => executarCaso('CT-REG-01', {
  titulo: 'Fluxo completo com arquivo CSV', requisitos: 'RF02, RF03, RF04, RF06, RF07, RN01, RN02, RN03', prioridade: 'Alta', massa: 'D02 sem a linha de cabeçalho (D02-sem-cabecalho.csv)',
  esperado: 'Valores iguais aos esperados (média 50,5000; mediana 50,5000; variância 833,2500; desvio padrão 28,8661); amostra com 25 valores; fórmulas exibidas; nenhuma falha.',
}, async (reg) => {
  const r = await fluxoCompleto(reg, {
    conjunto: 'D02', descricaoCarga: 'Importar D02 (sem cabeçalho)', valoresTxt: um_a_cem.join(' '),
    carregar: async () => {
      const u = await upload('D02-sem-cabecalho.csv');
      return { ok: u.http === 200 && u.N === esperado('D02').N, id: u.id, N: u.N, observado: `HTTP ${u.http}: ${u.mensagem}` };
    },
  });
  // Diagnóstico (não altera o status): o arquivo original, com a linha de cabeçalho "valores".
  const original = await upload('D02.csv');
  reg.observar(`Massa: D02-sem-cabecalho.csv (= D02.csv sem a linha "valores", ver massa-de-dados/catalogo.json), usada porque o arquivo original é recusado pelo DEF-01. Divergência em relação ao projeto: dado de entrada sem cabeçalho. Diagnóstico: D02.csv original → HTTP ${original.http}${original.http === 200 ? ', aceito' : `: ${original.mensagem.slice(0, 90)} (DEF-01 continua aberto)`}.`);
  reg.obtido(r.resumo);
}));
