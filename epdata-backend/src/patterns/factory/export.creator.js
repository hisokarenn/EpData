class ExportCreator {
  
  //O Factory Method abstrato
  criarExport(formatType) {
    throw new Error("O método 'criarExport(formatType)' deve ser sobrescrito pelas subclasses criadoras.");
  }

  //Operação padrão que utiliza o produto gerado sem acoplar a camada de chamada à classe concreta
  processarExportacao(formatType, dadosCalculados) {
    // Invoca o método de fábrica para criar o objeto correto em tempo de execução
    const produto = this.criarExport(formatType);
    
    // Executa a lógica de negócio do produto
    return produto.exportar(dadosCalculados);
  }
}

export default ExportCreator;