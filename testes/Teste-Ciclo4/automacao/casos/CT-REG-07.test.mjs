/**
 * CT-REG-07 – Teste rápido de compatibilidade (smoke) em DV-01, DV-02, DV-04 e DV-05 (EPD-PRJ-001, 4.4).
 * Instalar a build e rodar o fluxo do CT-REG-03 em cada dispositivo exige os aparelhos.
 * A parte automática verifica a configuração da build que decide se ela instala em cada versão mínima.
 */
import fs from 'node:fs';
import path from 'node:path';
import { REPO } from '../lib/epdata.mjs';
import { executarCaso } from './_comum.mjs';

const DISPOSITIVOS = [['DV-01', 'Android 11'], ['DV-02', 'Android recente'], ['DV-04', 'iOS 15'], ['DV-05', 'iOS recente']];

test('CT-REG-07 – Smoke de compatibilidade', () => executarCaso('CT-REG-07', {
  titulo: 'Teste rápido de compatibilidade (smoke)', requisitos: 'RNF06, RF06', prioridade: 'Alta', massa: 'D01',
  esperado: 'Fluxo do CT-REG-03 concluído em DV-01, DV-02, DV-04 e DV-05 com os mesmos resultados.',
}, async (reg) => {
  const nm = path.join(REPO, 'frontend', 'node_modules');
  const minSdk = (fs.readFileSync(path.join(nm, 'react-native/gradle/libs.versions.toml'), 'utf-8').match(/minSdk = "(\d+)"/) || [])[1];
  const ios = (fs.readFileSync(path.join(nm, 'react-native/scripts/cocoapods/helpers.rb'), 'utf-8').match(/min_ios_version_supported\s+return '([\d.]+)'/) || [])[1];
  reg.observar(`Configuração da build: minSdk ${minSdk} (Android 11 = API 30, instala); deployment target iOS ${ios}` +
    `${ios && ios !== '15.0' ? ` — acima de iOS 15.0, então a build não instalaria no DV-04 se ele estiver em 15.0 (DEF-07)` : ''}.`);
  if (ios && ios !== '15.0') reg.defeito('DEF-07');
  for (const [dv, so] of DISPOSITIVOS) {
    reg.bloquear(`${dv} (${so}): instalar a build e executar o fluxo do CT-REG-03`,
      'exige o dispositivo físico; não executado nesta rodada automática. Executar pelo roteiro manual (PT-01) e registrar à parte.');
  }
  reg.obtido('Não executado nos dispositivos (DV-01, DV-02, DV-04, DV-05 indisponíveis para a execução automática).');
}, { exigeServidor: false }));
