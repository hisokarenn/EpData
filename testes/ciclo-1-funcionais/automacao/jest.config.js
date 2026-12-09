/** Configuracao do Jest para os casos automatizados do Ciclo 1. */
module.exports = {
  testEnvironment: 'node',
  testMatch: ['<rootDir>/CT-FUN-*/**/*.test.js'],
  testTimeout: 300000,      // 1.000 requisicoes no CT-FUN-19
  maxWorkers: 1,            // um caso por vez, para nao concorrer no servidor
  verbose: true,
  reporters: [
    'default',
    ['jest-junit', {
      outputDirectory: '../resultados/automacao',
      outputName: 'junit-ciclo1.xml',
      suiteNameTemplate: '{title}',
      classNameTemplate: '{classname}',
      titleTemplate: '{title}',
    }],
  ],
};
