/**
 * CT-REG-06 – Reteste de defeitos corrigidos e vizinhança (EPD-PRJ-001, 4.4; PT-08 passo 3).
 * Pré-condição: lista de defeitos com situação "Resolvido" e build correspondente.
 * O caso lê o registro de defeitos do Ciclo 1 e verifica se o código do app mudou desde a build testada.
 */
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { REPO } from '../lib/epdata.mjs';
import { executarCaso } from './_comum.mjs';

const DEFEITOS_MD = path.join(REPO, 'testes', 'ciclo-1-funcionais', 'resultados', 'defeitos.md');
const BUILD_CICLO1 = '8289705';
// Caso de origem e dois casos do mesmo requisito, para quando o defeito for marcado como Resolvido.
const RETESTE = {
  'DEF-01': ['CT-FUN-06', 'CT-FUN-07', 'CT-REG-01'], 'DEF-02': ['CT-FUN-15', 'CT-FUN-16', 'CT-FUN-18'],
  'DEF-03': ['CT-FUN-17', 'CT-FUN-15', 'CT-REG-03'], 'DEF-04': ['CT-FUN-09', 'CT-FUN-10', 'CT-REG-04'],
  'DEF-05': ['CT-FUN-27', 'CT-FUN-26', 'CT-REG-05'], 'DEF-06': ['CT-FUN-32', 'CT-FUN-33', 'CT-REG-01'],
  'DEF-07': ['CT-FUN-37', 'CT-FUN-34', 'CT-REG-07'], 'DEF-08': ['CT-FUN-13', 'CT-FUN-14', 'CT-FUN-06'],
};

function situacoes() {
  const md = fs.readFileSync(DEFEITOS_MD, 'utf-8');
  const geral = (md.match(/Situação de todos:\s*\*\*(\w+)\*\*/) || [])[1];
  return md.split(/^## /m).slice(1).map((bloco) => {
    const id = bloco.match(/^(DEF-\d+)/)?.[1];
    const propria = bloco.match(/\|\s*Situação\s*\|\s*([^|]+)\|/)?.[1]?.trim();
    return { id, situacao: propria || geral || 'desconhecida' };
  }).filter((d) => d.id);
}

test('CT-REG-06 – Reteste de defeitos corrigidos e vizinhança', () => executarCaso('CT-REG-06', {
  titulo: 'Reteste de defeitos corrigidos e vizinhança', requisitos: 'Requisitos dos defeitos reexaminados', prioridade: 'Alta',
  massa: 'Casos de origem de cada defeito e dois casos relacionados',
  esperado: 'Defeito não reproduzido; casos relacionados aprovados; situação atualizada (Fechado ou Reaberto).',
}, async (reg) => {
  const lista = situacoes();
  const resolvidos = lista.filter((d) => /^resolvido$/i.test(d.situacao));
  let mudancas = '';
  try {
    mudancas = execSync(`git diff --stat ${BUILD_CICLO1}..HEAD -- backend/src frontend/src frontend/app.json`, { cwd: REPO }).toString().trim();
  } catch (e) { mudancas = `não foi possível comparar: ${e.message}`; }
  reg.observar(`Situação dos defeitos (resultados/defeitos.md do Ciclo 1): ${lista.map((d) => `${d.id} ${d.situacao}`).join('; ')}.`);
  reg.observar(`Código do app (backend/src, frontend/src, app.json) alterado desde a build do Ciclo 1 (${BUILD_CICLO1}): ${mudancas || 'nenhuma alteração'}.`);
  reg.observar(`Reteste previsto por defeito (origem + 2 relacionados): ${Object.entries(RETESTE).map(([d, c]) => `${d} → ${c.join(', ')}`).join('; ')}.`);
  if (!resolvidos.length) {
    reg.bloquear('Pré-condição: lista de defeitos com situação "Resolvido" e build correspondente',
      `nenhum dos ${lista.length} defeitos está "Resolvido"${mudancas ? '' : ' e o código do app não mudou desde a build do Ciclo 1'}; não há correção para retestar.`);
    reg.obtido(`Não executado: 0 de ${lista.length} defeitos com situação "Resolvido".`);
    return;
  }
  // Com defeitos resolvidos, o reteste é feito reexecutando os casos listados em RETESTE
  // (automações do Ciclo 1 e deste ciclo, e PT-01 para os manuais).
  for (const d of resolvidos) reg.bloquear(`${d.id}: reexecutar ${RETESTE[d.id]?.join(', ')}`, 'reteste a registrar a partir das execuções dos casos listados');
  reg.obtido(`Defeitos resolvidos a retestar: ${resolvidos.map((d) => d.id).join(', ')}.`);
}, { exigeServidor: false }));
