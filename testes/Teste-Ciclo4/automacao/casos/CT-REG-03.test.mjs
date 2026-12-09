/** CT-REG-03 – Fluxo completo com entrada manual (EPD-PRJ-001, 4.4). */
import { esperado, inserirManual, listaManual } from '../lib/epdata.mjs';
import { fluxoCompleto } from '../lib/fluxo.mjs';
import { executarCaso } from './_comum.mjs';

test('CT-REG-03 – Fluxo completo com entrada manual (D01)', () => executarCaso('CT-REG-03', {
  titulo: 'Fluxo completo com entrada manual', requisitos: 'RF01, RF04, RF06, RF07, RN01, RN03', prioridade: 'Alta', massa: 'D01',
  esperado: 'Valores iguais aos esperados (média 5,0000; mediana 4,5000; moda 4; variância 4,0000; desvio padrão 2,0000); amostra com 2 valores; fórmulas exibidas.',
}, async (reg) => {
  const texto = listaManual('D01');
  const r = await fluxoCompleto(reg, {
    conjunto: 'D01', descricaoCarga: 'Inserir D01', valoresTxt: texto,
    carregar: async () => {
      const m = await inserirManual(texto, 'CT-REG-03 D01');
      return { ok: !m.rejeitadoNoApp && m.http === 201 && m.N === esperado('D01').N, id: m.id, N: m.N,
        observado: m.rejeitadoNoApp ? `rejeitado no app: ${m.mensagem}` : `HTTP ${m.http}, N = ${m.N}` };
    },
  });
  reg.obtido(r.resumo);
}));
