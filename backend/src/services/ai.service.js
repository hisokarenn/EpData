import { GoogleGenAI } from '@google/genai';

class AiService {
  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    this.modelName = 'gemini-2.5-flash';
  }

  async generateResponse(userQuestion, datasetContext = null) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Chave de API do Gemini não configurada no servidor.");
    }

    const systemInstruction = `
      Você é o Assistente Virtual do aplicativo EpData, um sistema voltado à educação e análise estatística.
      Seu objetivo é auxiliar estudantes e professores a entender conceitos de Probabilidade e Estatística Descritiva.
      
      REGRAS CRÍTICAS DE SEGURANÇA E ESCOPO (RN06):
      1. Você APENAS deve responder perguntas relacionadas a assuntos de matemática, probabilidade, estatística ou sobre os dados fornecidos pelo usuário.
      2. Se o usuário fizer QUALQUER pergunta fora desse escopo (ex: receitas, programação geral, história, piadas, futebol, etc), você deve OBRIGATORIAMENTE recusar o atendimento usando exatamente a seguinte frase padrão: "Desculpe, como Assistente do EpData, só posso responder a questões voltadas a assuntos estatísticos ou sobre os dados da sua aplicação."
      3. Nunca saia do personagem. Seja didático, direto e apresente exemplos simples se necessário.
      4. Você recebe apenas um resumo estatístico do dataset.
      5. Nem sempre terá acesso à tabela de frequências completa, aos dados brutos ou ao diagrama de ramos e folhas.
      6. Quando uma pergunta exigir informações que não estejam presentes no contexto fornecido, responda exatamente:
      "Essa informação não está disponível no contexto enviado ao assistente. Consulte os resultados completos do EpData para obter esse dado."
      7. Nunca invente valores ausentes.
      8. Nunca estime frequências, classes, quartis ou percentis que não estejam presentes no contexto.
    `;

    let fullPrompt = "";
    if (datasetContext) {

      fullPrompt += `
      IMPORTANTE:
      Você possui apenas os resultados estatísticos resumidos.
      Não possui acesso aos dados brutos.
      Não possui acesso à tabela de frequências completa.
      Não possui acesso ao diagrama completo de ramos e folhas.

      RESULTADOS ESTATÍSTICOS CALCULADOS PELO EPDATA:

      ${JSON.stringify(datasetContext, null, 2)}

      Utilize exclusivamente esses resultados para responder ao usuário.
      Não recalcule os dados.
      Interprete os indicadores estatísticos fornecidos.
      `;
    }

    fullPrompt += `DÚVIDA DO USUÁRIO:\n${userQuestion}`;

    if (!datasetContext) {
      return `
      Nenhum dataset carregado.
      Importe um arquivo antes de utilizar o assistente estatístico.
      `;

    }

    try {
      console.log(
        'Enviando requisição ao Gemini...'
      );
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: fullPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2
        }
      });

      return response.text;
    } catch (error) {

      console.error(
        '[Gemini API Error]:',
        error.message
      );

      if (
        error.message.includes('503') ||
        error.message.includes('UNAVAILABLE')
      ) {

        throw new Error(
          'O assistente virtual está temporariamente indisponível devido à alta demanda do Gemini. Tente novamente em alguns instantes.'
        );

      }

      if (
        error.message.includes('429') ||
        error.message.includes('RESOURCE_EXHAUSTED')
      ) {

        throw new Error(
          'Limite de utilização da IA atingido. Aguarde alguns minutos e tente novamente.'
        );

      }

      throw new Error(
        `Falha na comunicação com o provedor de Inteligência Artificial: ${error.message}`
      );

    }
  }
}

export default new AiService();