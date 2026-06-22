const errorMiddleware = (err, req, res, next) => {
  console.error(`[Erro Capturado]: ${err.message}`);
  if (err.stack) console.error(err.stack);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(413).json({
      error: true,
      message: 'Segurança/Desempenho: O arquivo enviado excede o limite máximo permitido de 50MB.'
    });
  }

  if (err.message.includes('Base não tratada') || err.message.includes('Formato Inválido')) {
    return res.status(422).json({
      error: true,
      message: err.message
    });
  }

  const isDevelopment = process.env.NODE_ENV === 'development';
  return res.status(500).json({
    error: true,
    message: 'Ocorreu um erro interno no motor de processamento do EpData.',
    ...(isDevelopment && { debugDetails: err.message })
  });
};

export default errorMiddleware;