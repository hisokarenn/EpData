class CalculadoraEstatisticaContext {
  constructor(estatisticaStrategy) {
    this.strategy = estatisticaStrategy;
  }

  /**
   * Permite alterar a estratégia de cálculo dinamicamente em tempo de execução
   * @param {EstatisticaStrategy} estatisticaStrategy 
   */
  setStrategy(estatisticaStrategy) {
    this.strategy = estatisticaStrategy;
  }

  //Executa o algoritmo matemático delegado à estratégia aatual
  calcular(matrixDados) {
    if (!this.strategy) {
      throw new Error("Nenhuma estratégia de cálculo estatístico foi definida.");
    }
    return this.strategy.executar(matrixDados);
  }
}

export default CalculadoraEstatisticaContext;