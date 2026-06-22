//Middleware para validação prévia de requisições do EpData (RN02)
class ValidationMiddleware {
  validateCalculationParams(req, res, next) {
    const { strategyType } = req.body;
    const allowedStrategies = ['NAO_AGRUPADOS', 'AGRUPADOS']; 

    if (!strategyType) {
      return res.status(400).json({
        error: true,
        message: 'Regra de Negócio violada: O parâmetro "strategyType" é obrigatório.'
      });
    }

    if (!allowedStrategies.includes(strategyType.toUpperCase())) {
      return res.status(400).json({
        error: true,
        message: `Estratégia '${strategyType}' inválida. Escolha entre: ${allowedStrategies.join(', ')}.`
      });
    }
    next();
  }

  validateExportParams(req, res, next) {
    const { formatType, dadosCalculados } = req.body;

    if (!formatType || !dadosCalculados) {
      return res.status(400).json({
        error: true,
        message: 'Parâmetros insuficientes para a geração do artefato estatístico.'
      });
    }

    if (typeof dadosCalculados.resultados !== 'object') {
      return res.status(422).json({
        error: true,
        message: 'A estrutura de "dadosCalculados" precisa conter os resultados numéricos válidos.'
      });
    }
    next();
  }
}

export default new ValidationMiddleware();