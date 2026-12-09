/**
 * CT-REG-04 – Matriz de rejeição de dados inválidos (EPD-PRJ-001, 4.4).
 * Passo 1: coleção Newman (newman/colecao-rejeicoes.postman_collection.json) contra o servidor.
 * Passo 2 (repetir um arquivo de cada tipo pelo app, uma vez por sistema operacional) é manual (PT-01).
 */
import fs from 'node:fs';
import path from 'node:path';
import newman from 'newman';
import { BASE, CICLO, MASSA4, lerMassa, parseManualInputToNumbers, upload } from '../lib/epdata.mjs';
import { executarCaso } from './_comum.mjs';

const ARQUIVOS = ['D04-sem-cabecalho.csv', 'D05-sem-cabecalho.csv', 'D06-sem-cabecalho.csv', 'D07/D07a.csv', 'D07/D07b.csv', 'D07/D07c.csv',
  'D08/dados.txt', 'D08/dados.pdf', 'D08/dados.xls', 'D08/dados.json'];
const COLECAO = path.join(CICLO, 'automacao', 'newman', 'colecao-rejeicoes.postman_collection.json');
const SAIDA = path.join(CICLO, 'resultados', 'newman');

function rodarNewman() {
  fs.mkdirSync(SAIDA, { recursive: true });
  return new Promise((ok, falha) => newman.run({
    collection: COLECAO,
    envVar: [{ key: 'baseUrl', value: BASE }],
    workingDir: MASSA4,
    insecureFileRead: true, // D07 e D08 ficam na massa do Ciclo 1, fora do workingDir
    reporters: ['junit', 'json'],
    reporter: { junit: { export: path.join(SAIDA, 'junit-newman-reg04.xml') }, json: { export: path.join(SAIDA, 'newman-reg04.json') } },
  }, (erro, resumo) => (erro ? falha(erro) : ok(resumo))));
}

test('CT-REG-04 – Matriz de rejeição de dados inválidos', () => executarCaso('CT-REG-04', {
  titulo: 'Matriz de rejeição de dados inválidos', requisitos: 'RF01, RF02, RF03, RN01, RN02', prioridade: 'Alta',
  massa: 'D04, D05 e D06 sem a linha de cabeçalho; D07a a D07c; D08a a D08d; entrada manual "abc"',
  esperado: 'Todas as entradas são rejeitadas com mensagem do motivo; nenhum dataset criado.',
}, async (reg) => {
  for (const a of ARQUIVOS) lerMassa(a); // confere o SHA-256 de cada arquivo antes de rodar

  // Passo 1 – Newman
  const resumo = await rodarNewman();
  const linhas = [];
  for (const ex of resumo.run.executions) {
    const nome = ex.item.name;
    const asserts = ex.assertions || [];
    const falhas = asserts.filter((x) => x.error).map((x) => x.assertion);
    let msg = '';
    try { msg = JSON.parse(ex.response.stream.toString()).message || ''; } catch { /* resposta sem JSON */ }
    const observado = { http: ex.response?.code, mensagem: String(msg).replace(/\s*\n\s*/g, ' ').slice(0, 200), asserts_falhos: falhas };
    reg.verificar(`Newman: ${nome}`, falhas.length === 0, observado, asserts.map((x) => x.assertion).join('; '));
    if (falhas.length) linhas.push(`${nome}: ${falhas.join(', ')} (HTTP ${observado.http} "${observado.mensagem.slice(0, 60)}")`);
  }
  reg.observar(`Relatórios do Newman: resultados/newman/junit-newman-reg04.xml e newman-reg04.json (${resumo.run.stats.assertions.total} asserções, ${resumo.run.stats.assertions.failed} falhas).`);
  if (linhas.some((l) => /^01/.test(l))) reg.defeito('DEF-04');

  // Entrada manual "abc" também pelo app (a validação do app acontece antes do envio)
  let msgApp = null;
  try { parseManualInputToNumbers('abc'); } catch (e) { msgApp = e.message; }
  reg.verificar('App: entrada manual "abc" rejeitada antes do envio, com mensagem', !!msgApp, msgApp ?? 'aceita pelo app');

  // Passo 2 – manual (PT-01)
  reg.bloquear('Passo 2: repetir manualmente um arquivo de cada tipo pelo aplicativo (Android e iOS)',
    'passo manual (PT-01); não faz parte da execução automática. Registrar à parte quando executado no dispositivo.');

  // Diagnóstico (não altera o status): os arquivos originais, com a linha de cabeçalho "valores".
  const diag = [];
  for (const a of ['D04.csv', 'D05.csv', 'D06.csv']) {
    const u = await upload(a);
    diag.push(`${a} original → HTTP ${u.http}: ${u.mensagem.slice(0, 80)}`);
  }
  reg.observar('Massa: D04, D05 e D06 sem a linha "valores" (massa-de-dados/catalogo.json), como no CT-FUN-10 e 11 do Ciclo 1; com o cabeçalho, a recusa acontece pelo cabeçalho (DEF-01) e o motivo testado não é verificado. Divergência em relação ao projeto: dado de entrada sem cabeçalho.');
  reg.observar(`Diagnóstico com os arquivos originais: ${diag.join(' | ')}.`);
  reg.obtido(linhas.length ? `Falharam: ${linhas.join(' | ')}` : 'Todas as entradas rejeitadas com mensagem do motivo; nenhum dataset criado.');
}));
