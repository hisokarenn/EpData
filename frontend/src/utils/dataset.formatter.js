export const parseManualInputToNumbers = (rawText) => {
  if (!rawText || rawText.trim() === '') {
    throw new Error("Por favor, digite ou cole os dados antes de salvar.");
  }

  let textoFormatado = rawText.replace(/[\n\r;\s]+/g, ',');

  const parsedValues = textoFormatado
    .split(',')
    .map(v => v.trim())
    .filter(v => v !== '')
    .map(v => Number(v));

  if (parsedValues.some(isNaN) || parsedValues.length === 0) {
    throw new Error("A inserção aceita apenas números inteiros e decimais. Certifique-se de usar espaços ou quebras de linha para separá-los e ponto para decimais (Ex: 10.5).");
  }

  return parsedValues;
};