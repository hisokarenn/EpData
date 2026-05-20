/**
 * Interface/Classe Abstrata para os Produtos gerados pela Factory Method
 */
class ExportProduct {
  /**
   * Método que executa a montagem do artefato estatístico (gráfico ou relatório)
   * @param {Object} dadosCalculados - O payload vindo da engine do Strategy
   * @returns {Object} Buffer ou estrutura contendo o arquivo e o tipo de Mime (MIME type)
   */
  exportar(dadosCalculados) {
    throw new Error("O método 'exportar(dadosCalculados)' deve ser implementado pelo produto específico.");
  }
}

export default ExportProduct;