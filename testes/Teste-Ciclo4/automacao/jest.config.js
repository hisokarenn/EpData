/** Jest do Ciclo 4 (ESM: rode com `npm test`, que liga --experimental-vm-modules). */
// Rodando um caso sozinho (npm test -- CT-REG-0x), o JUnit vai para junit-CT-REG-0x.xml,
// para que uma execução não sobrescreva o relatório de outra; a suíte inteira vai para junit-ciclo4.xml.
const alvo = process.argv.slice(2).find((a) => /^CT-REG-\d{2}$/i.test(a));

export default {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/casos/**/*.test.mjs'],
  moduleFileExtensions: ['js', 'mjs', 'json'],
  transform: {},
  testTimeout: 900000,   // CT-REG-08: 3 uploads de 5 MB
  maxWorkers: 1,         // um caso por vez, sem concorrer no servidor
  verbose: true,
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: '../resultados/automacao',
      outputName: alvo ? `junit-${alvo.toUpperCase()}.xml` : 'junit-ciclo4.xml',
      suiteName: 'EpData – Ciclo 4 (Regressão)',
      suiteNameTemplate: '{filename}',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
    }],
  ],
};
