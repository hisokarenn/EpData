/**
 * Central de Formatadores EpData
 */

/**
 * Formata um número bruto para o padrão estatístico de 4 casas decimais.
 * Ex: 45.321542 -> "45.3215"
 */
export const formatDecimal = (valor) => {
  if (valor === undefined || valor === null || isNaN(valor)) return "0.0000";
  return Number(valor).toFixed(4);
};

/**
 * Formata um valor numérico para a representação percentual oficial do app.
 * Ex: 24.6126 -> "24.6126%"
 */
export const formatPercentage = (valor) => {
  if (valor === undefined || valor === null || isNaN(valor)) return "0.0000%";
  return `${Number(valor).toFixed(4)}%`;
};

/**
 * Formata a visualização de intervalos de classe mantendo o padrão contínuo.
 * Ex: formatIntervalo(10, 18) -> "[10.0000 ├ 18.0000)"
 */
export const formatIntervalo = (limiteInferior, limiteSuperior) => {
  const inf = formatDecimal(limiteInferior);
  const sup = formatDecimal(limiteSuperior);
  return `[${inf} ├ ${sup})`;
};