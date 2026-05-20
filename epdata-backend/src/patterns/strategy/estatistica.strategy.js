/**
 * Interface/Classe Abstrata para as Estratégias de Cálculo Estatístico (RNF04)
 */
class EstatisticaStrategy {
  /**
   * Método obrigatório que todas as estratégias devem implementar
   * @param {Array} dados - Matriz ou vetor contendo os dados numéricos
   * @returns {Object} Um objeto com os resultados e a fórmula utilizada (RF07)
   */
  executar(dados) {
    throw new Error("O método 'executar(dados)' deve ser implementado pela estratégia específica.");
  }
}

export default EstatisticaStrategy;