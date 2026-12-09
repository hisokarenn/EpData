/** Leitura da massa de dados gerada por gerar_massa_de_dados.py. */
const fs = require('fs');
const path = require('path');

const DIR_MASSA = path.resolve(__dirname, '..', '..', 'massa-de-dados');

function lerArquivo(relativo) {
  const arquivo = path.join(DIR_MASSA, relativo);
  if (!fs.existsSync(arquivo)) {
    throw new Error(`Massa de dados ausente: ${relativo}. Rode antes: python3 testes/ciclo-1-funcionais/automacao/gerar_massa_de_dados.py`);
  }
  return fs.readFileSync(arquivo, 'utf-8');
}

/** Lista manual (Dnn/valores.txt): um valor por linha. */
function listaManual(id) {
  return lerArquivo(path.join(id, 'valores.txt')).split('\n').filter((l) => l.trim() !== '').map(Number);
}

/** CSV de uma coluna com cabecalho (ex.: D02.csv). */
function csvUmaColuna(nome) {
  return lerArquivo(nome).split('\n').slice(1).filter((l) => l.trim() !== '').map(Number);
}

module.exports = { listaManual, csvUmaColuna };
