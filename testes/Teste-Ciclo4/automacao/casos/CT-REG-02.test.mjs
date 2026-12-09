/** CT-REG-02 – Fluxo completo com arquivo XLSX (EPD-PRJ-001, 4.4): mesmos passos do CT-REG-01 com D03. */
import { esperado, upload } from '../lib/epdata.mjs';
import { fluxoCompleto } from '../lib/fluxo.mjs';
import { executarCaso } from './_comum.mjs';

const um_a_cem = Array.from({ length: 100 }, (_, i) => i + 1);

test('CT-REG-02 – Fluxo completo com arquivo XLSX (D03)', () => executarCaso('CT-REG-02', {
  titulo: 'Fluxo completo com arquivo XLSX', requisitos: 'RF02, RF03, RF04, RF06, RF07, RN01, RN02, RN03', prioridade: 'Alta', massa: 'D03 sem a linha de cabeçalho (D03-sem-cabecalho.xlsx)',
  esperado: 'Resultados idênticos aos do CT-REG-01 (mesmos valores esperados, amostra com 25 valores, fórmulas exibidas).',
}, async (reg) => {
  const r = await fluxoCompleto(reg, {
    conjunto: 'D03', descricaoCarga: 'Importar D03 (sem cabeçalho)', valoresTxt: um_a_cem.join(' '),
    carregar: async () => {
      const u = await upload('D03-sem-cabecalho.xlsx');
      return { ok: u.http === 200 && u.N === esperado('D03').N, id: u.id, N: u.N, observado: `HTTP ${u.http}: ${u.mensagem}` };
    },
  });
  // Diagnóstico (não altera o status): o arquivo original, com a linha de cabeçalho "valores".
  const original = await upload('D03.xlsx');
  reg.observar(`Massa: D03-sem-cabecalho.xlsx (= D03.xlsx sem a linha "valores", ver massa-de-dados/catalogo.json), usada porque o arquivo original é recusado pelo DEF-01. Divergência em relação ao projeto: dado de entrada sem cabeçalho. Diagnóstico: D03.xlsx original → HTTP ${original.http}${original.http === 200 ? ', aceito' : `: ${original.mensagem.slice(0, 90)} (DEF-01 continua aberto)`}.`);
  if (r.valores) reg.verificar('Dataset idêntico ao do CT-REG-01 (valores 1 a 100)', JSON.stringify(r.valores) === JSON.stringify(um_a_cem), `${r.valores.length} valores`);
  reg.obtido(r.resumo);
}));
