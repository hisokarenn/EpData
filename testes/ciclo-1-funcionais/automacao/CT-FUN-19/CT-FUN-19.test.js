/**
 * CT-FUN-19 – Uniformidade da seleção (teste estatístico)
 * Requisitos: RF04, RN03 | Item: IT-03 | Prioridade: Média | Técnica: Teste estatístico
 * Projeto: EPD-PRJ-001, seção 4.1.3
 *
 * Objetivo: verificar que todos os registros têm a mesma probabilidade de seleção.
 * Pré-condições: script de teste (Jest) apontando para o servidor de staging.
 * Dados: D18 com N = 10 (n = 3; probabilidade de inclusão de cada elemento = 0,3).
 *
 * Passos: 1) executar 1.000 extrações; 2) contar quantas vezes cada um dos 10
 * elementos foi selecionado; 3) comparar cada contagem com 300 ± 4σ, σ ≈ 14,5.
 * Resultado esperado: todas as 10 contagens entre 242 e 358 (falso alarme ≈ 0,06%).
 */
const api = require('../lib/epdata-api');
const massa = require('../lib/massa');
const { RegistroExecucao, falha } = require('../lib/evidencia');

const D18_N10 = massa.listaManual('D18/N10'); // 1..10
const EXTRACOES = 1000;
const P_INCLUSAO = 0.3;
const ESPERADO = EXTRACOES * P_INCLUSAO;                              // 300
const SIGMA = Math.sqrt(EXTRACOES * P_INCLUSAO * (1 - P_INCLUSAO));  // ≈ 14,49
const LIMITE_INF = 242;  // 300 − 4σ, conforme o projeto
const LIMITE_SUP = 358;  // 300 + 4σ, conforme o projeto

const registro = new RegistroExecucao('CT-FUN-19', 'Uniformidade da seleção (teste estatístico)', ['RF04', 'RN03']);
let id;

describe('CT-FUN-19 – Uniformidade da seleção (RF04, RN03)', () => {
  beforeAll(async () => {
    await registro.passo('Pré-condição: servidor de staging ativo e dataset D18 (N = 10) criado', async () => {
      const servidor = await api.verificarServidor();
      id = await api.criarDatasetManual('CT-FUN-19 D18 N=10', D18_N10);
      return { servidor, dataset: id, valores: D18_N10 };
    });
  });

  afterAll(async () => {
    await api.excluirDataset(id);
    registro.salvar();
  });

  test('1.000 extrações: cada elemento selecionado entre 242 e 358 vezes', async () => {
    await registro.passo('Passos 1 a 3: 1.000 extrações, contagem por elemento e comparação com 300 ± 4σ', async () => {
      const contagens = new Map(D18_N10.map((v) => [v, 0]));
      const tamanhos = new Map();

      // Passo 1: 1.000 extrações
      for (let i = 0; i < EXTRACOES; i++) {
        const amostra = await api.extrairAmostra(id);
        const elementos = api.elementosDaAmostra(amostra, D18_N10);
        tamanhos.set(amostra.n, (tamanhos.get(amostra.n) || 0) + 1);
        // Passo 2: contar seleções de cada elemento
        for (const v of elementos) contagens.set(v, (contagens.get(v) || 0) + 1);
      }

      // Passo 3: comparar com o intervalo
      const fora = [...contagens].filter(([, c]) => c < LIMITE_INF || c > LIMITE_SUP);
      const observado = {
        extracoes: EXTRACOES,
        esperado_por_elemento: ESPERADO,
        sigma: Number(SIGMA.toFixed(2)),
        intervalo: [LIMITE_INF, LIMITE_SUP],
        distribuicao_de_n: Object.fromEntries(tamanhos),
        contagens: Object.fromEntries(contagens),
        elementos_fora_do_intervalo: fora.map(([v, c]) => ({ elemento: v, contagem: c })),
      };
      if (fora.length > 0) {
        throw falha(
          `Contagens fora de [${LIMITE_INF}, ${LIMITE_SUP}] (indício de viés): ` +
          fora.map(([v, c]) => `${v}→${c}`).join(', ') +
          `. Tamanhos de amostra observados: ${JSON.stringify(Object.fromEntries(tamanhos))} (esperado n = 3).`,
          observado
        );
      }
      return observado;
    });
  });
});
