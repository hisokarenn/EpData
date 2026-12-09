/**
 * CT-FUN-16 – Amostra sem reposição (nenhum registro repetido)
 * Requisitos: RF04, RN03 | Item: IT-03 | Prioridade: Alta | Técnica: Oráculo independente
 * Projeto: EPD-PRJ-001, seção 4.1.3
 *
 * Objetivo: verificar que nenhum registro é selecionado mais de uma vez,
 * inclusive em datasets com valores repetidos.
 * Pré-condições: servidor de staging ativo; scripts de teste de API disponíveis.
 * Dados: D02 (valores únicos, N = 100, n = 25) e D01 (N = 8, n = 2; o valor 4 aparece 3 vezes).
 *
 * Resultado esperado: nenhuma amostra de D02 tem valor repetido. Em D01 nenhuma
 * amostra repete um valor que aparece uma única vez no dataset (como 9, 2 ou 7),
 * e nenhum valor aparece mais vezes na amostra do que no dataset.
 */
const assert = require('node:assert/strict');
const api = require('../lib/epdata-api');
const massa = require('../lib/massa');
const { RegistroExecucao, falha } = require('../lib/evidencia');

const D02 = massa.csvUmaColuna('D02.csv');
const D01 = massa.listaManual('D01');
const N_D02 = 25;              // n = ⌈0,25 × 100⌉
const N_D01 = 2;               // n = ⌈0,25 × 8⌉
const AMOSTRAS_D02 = 20;       // passo 1
const AMOSTRAS_D01 = 500;      // passo 2

const registro = new RegistroExecucao('CT-FUN-16', 'Amostra sem reposição (nenhum registro repetido)', ['RF04', 'RN03']);
const ids = {};

describe('CT-FUN-16 – Amostra sem reposição (RF04, RN03)', () => {
  // Fixture: monta os datasets D02 e D01 no servidor e remove ao final.
  beforeAll(async () => {
    await registro.passo('Pré-condição: servidor de staging ativo e datasets D02 e D01 criados', async () => {
      const servidor = await api.verificarServidor();
      ids.D02 = await api.criarDatasetManual('CT-FUN-16 D02', D02);
      ids.D01 = await api.criarDatasetManual('CT-FUN-16 D01', D01);
      return { servidor, datasets: ids };
    });
  });

  afterAll(async () => {
    await api.excluirDataset(ids.D02);
    await api.excluirDataset(ids.D01);
    registro.salvar();
  });

  test('Passo 1: D02 – 20 amostras consecutivas, cada uma com 25 valores distintos', async () => {
    await registro.passo('Passo 1: com D02, extrair 20 amostras e conferir 25 valores distintos em cada', async () => {
      const observacoes = [];
      for (let i = 1; i <= AMOSTRAS_D02; i++) {
        const amostra = await api.extrairAmostra(ids.D02);
        const elementos = api.elementosDaAmostra(amostra, D02);
        const distintos = new Set(elementos).size;
        const obs = { amostra: i, fonte: amostra.fonte, tipoDados: amostra.tipoDados, n: amostra.n, distintos };
        observacoes.push(obs);
        if (amostra.n !== N_D02 || distintos !== N_D02) {
          throw falha(
            `Amostra ${i} de D02: esperado ${N_D02} valores distintos (n = ⌈0,25 × 100⌉); ` +
            `obtido n = ${amostra.n} com ${distintos} distintos (fonte: ${amostra.fonte}).`,
            observacoes
          );
        }
        const foraDoDataset = elementos.filter((v) => !D02.includes(v));
        assert.deepEqual(foraDoDataset, [], `Amostra ${i} contém valores fora de D02`);
      }
      return observacoes;
    });
  });

  test('Passos 2 e 3: D01 – 500 amostras (n = 2) sem exceder a frequência de cada valor no dataset', async () => {
    await registro.passo('Passos 2 e 3: com D01, extrair 500 amostras e comparar frequências com o dataset', async () => {
      const freqDataset = api.frequencias(D01);
      const tamanhos = new Map();
      let violacoes = 0;
      const exemplos = [];

      for (let i = 1; i <= AMOSTRAS_D01; i++) {
        const amostra = await api.extrairAmostra(ids.D01);
        const elementos = api.elementosDaAmostra(amostra, D01);
        tamanhos.set(amostra.n, (tamanhos.get(amostra.n) || 0) + 1);
        for (const [valor, qtd] of api.frequencias(elementos)) {
          if (qtd > (freqDataset.get(valor) || 0)) {
            violacoes++;
            if (exemplos.length < 5) exemplos.push({ amostra: i, valor, na_amostra: qtd, no_dataset: freqDataset.get(valor) || 0 });
          }
        }
      }

      const observado = {
        amostras: AMOSTRAS_D01,
        distribuicao_de_n: Object.fromEntries(tamanhos),
        amostras_com_valor_acima_da_frequencia: violacoes,
        exemplos,
      };
      const nIncorreto = [...tamanhos.keys()].some((n) => n !== N_D01);
      if (nIncorreto || violacoes > 0) {
        throw falha(
          `D01 (N = 8): esperado n = ${N_D01} e nenhum valor acima da sua frequência no dataset; ` +
          `obtido n = ${JSON.stringify(Object.fromEntries(tamanhos))} e ${violacoes} violação(ões) de frequência.`,
          observado
        );
      }
      return observado;
    });
  });
});
