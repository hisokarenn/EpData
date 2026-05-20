 //Interceptador global de falhas e exceções da API (Critério 3 - Segurança)
const errorMiddleware = (err, req, res, next) => {
  console.error(`[Erro Capturado]: ${err.message}`);
  if (err.stack) console.error(err.stack);

  // Tratamento para erros de limite de tamanho de arquivo do Multer (RNF02)
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: true,
      message: 'Segurança/Desempenho: O arquivo enviado excede o limite máximo permitido de 50MB.'
    });
  }

  // Erros de validação de negócio customizados que lançamos nos serviços
  if (err.message.includes('Base não tratada') || err.message.includes('Formato Inválido')) {
    return res.status(422).json({
      error: true,
      message: err.message
    });
  }

  // Resposta genérica e segura para erros desconhecidos do servidor (Evita vazamento de DDL/SQL)
  const isDevelopment = process.env.NODE_ENV === 'development';
  return res.status(500).json({
    error: true,
    message: 'Ocorreu um erro interno no motor de processamento do EpData.',
    ...(isDevelopment && { debugDetails: err.message }) // Só mostra o rastro técnico em ambiente dev
  });
};

export default errorMiddleware;