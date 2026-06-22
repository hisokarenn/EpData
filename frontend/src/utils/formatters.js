export const formatDecimal = (valor) => {
  if (valor === undefined || valor === null || isNaN(valor)) return "0.0000";
  return Number(valor).toFixed(4);
};


export const formatPercentage = (valor) => {
  if (valor === undefined || valor === null || isNaN(valor)) return "0.0000%";
  return `${Number(valor).toFixed(4)}%`;
};

export const formatIntervalo = (limiteInferior, limiteSuperior) => {
  const inf = formatDecimal(limiteInferior);
  const sup = formatDecimal(limiteSuperior);
  return `[${inf} ├ ${sup})`;
};