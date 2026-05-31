/**
 * Utilitário para higienizar e converter strings de inserção manual em vetores numéricos
 * @param {string} rawText - O texto bruto vindo do TextInput
 * @returns {number[]} Array de números validados
 * @throws {Error} Se houver caracteres inválidos ou o resultado for vazio
 */
export const parseManualInputToNumbers = (rawText) => {
  if (!rawText || rawText.trim() === '') {
    throw new Error("Por favor, digite ou cole os dados antes de salvar.");
  }

  // Padroniza múltiplos separadores (espaços, enters, pontos e vírgulas) em vírgulas comuns
  let textoFormatado = rawText.replace(/[\n\r;\s]+/g, ',');

  // Divide pelas vírgulas, limpa espaços em branco residuais e remove itens vazios
  const parsedValues = textoFormatado
    .split(',')
    .map(v => v.trim())
    .filter(v => v !== '')
    .map(v => Number(v));

  // Valida se sobrou algum caractere que não pôde ser convertido para número (ex: letras)
  if (parsedValues.some(isNaN) || parsedValues.length === 0) {
    throw new Error("A inserção aceita apenas números inteiros e decimais. Certifique-se de usar espaços ou quebras de linha para separá-los e ponto para decimais (Ex: 10.5).");
  }

  return parsedValues;
};