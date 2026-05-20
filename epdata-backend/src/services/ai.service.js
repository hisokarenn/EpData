import { GoogleGenAI } from '@google/genai';

class AiService {
  constructor() {
    // Inicializa o SDK usando a chave de ambiente protegida
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    // Usaremos o modelo flash por ser extremamente rápido e eficiente para texto
    this.modelName = 'gemini-2.5-flash'; 
  }

  
  //Envia a dúvida do usuário para a IA injetando o contexto do dataset (RF11, RN06)
  async generateResponse(userQuestion, datasetContext = null) {
    if (!process.env.GEMINI_API_KEY) {
      throw new Error("Chave de API do Gemini não configurada no servidor.");
    }

    // Engenharia de Prompt: Definindo a Persona e as Regras de Recusa Estritas (RN06)
    const systemInstruction = `
      Você é o Assistente Virtual do aplicativo EpData, um sistema voltado à educação e análise estatística.
      Seu objetivo é auxiliar estudantes e professores a entender conceitos de Probabilidade e Estatística Descritiva.
      
      REGRAS CRÍTICAS DE SEGURANÇA E ESCOPO (RN06):
      1. Você APENAS deve responder perguntas relacionadas a assuntos de matemática, probabilidade, estatística ou sobre os dados fornecidos pelo usuário.
      2. Se o usuário fizer QUALQUER pergunta fora desse escopo (ex: receitas, programação geral, história, piadas, futebol, etc), você deve OBRIGATORIAMENTE recusar o atendimento usando exatamente a seguinte frase padrão: "Desculpe, como Assistente do EpData, só posso responder a questões voltadas a assuntos estatísticos ou sobre os dados da sua aplicação."
      3. Nunca saia do personagem. Seja didático, direto e apresente exemplos simples se necessário.
    `;

    // Monta a base de dados em formato de texto para injetar na mente da IA
    let fullPrompt = "";
    if (datasetContext) {
      fullPrompt += `CONTEXTO DO DATASET ATUAL DO USUÁRIO:\n`;
      fullPrompt += `Colunas encontradas: ${JSON.stringify(datasetContext.headers)}\n`;
      fullPrompt += `Matriz de dados numéricos (Linhas x Colunas): ${JSON.stringify(datasetContext.matrix)}\n\n`;
    }

    fullPrompt += `DÚVIDA DO USUÁRIO:\n${userQuestion}`;

    try {
      // Executa a chamada à API do Gemini passando as instruções de sistema isoladas
      const response = await this.ai.models.generateContent({
        model: this.modelName,
        contents: fullPrompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.2 // Baixa temperatura para manter a IA focada e evitar alucinações
        }
      });

      return response.text;
    } catch (error) {
      console.error("[Gemini API Error]:", error.message);
      throw new Error(`Falha na comunicação com o provedor de Inteligência Artificial: ${error.message}`);
    }
  }
}

export default new AiService();