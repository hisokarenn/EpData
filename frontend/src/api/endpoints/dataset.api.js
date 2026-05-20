import axiosInstance from '../axios.instance.js';

class DatasetApi {
  /**
   * Envia os dados inseridos manualmente (POST /api/datasets/manual)
   */
  async enviarManual(label, values) {
    const response = await axiosInstance.post('/datasets/manual', { label, values });
    return response.data;
  }

  /**
   * Dispara o cálculo estatístico via Strategy (POST /api/datasets/:id/calcular)
   */
  async calcularEstatistica(id, strategyType) {
    const response = await axiosInstance.post(`/datasets/${id}/calcular`, { strategyType });
    return response.data;
  }

  /**
   * Envia uma pergunta para o Assistente de IA do Gemini (POST /api/datasets/assistente)
   */
  async perguntarAoAssistente(question, datasetId = null) {
    const response = await axiosInstance.post('/datasets/assistente', { question, datasetId });
    return response.data;
  }

  /**
   * Busca o histórico de datasets salvos (GET /api/datasets)
   */
  async buscarHistorico() {
    const response = await axiosInstance.get('/datasets');
    return response.data;
  }

  /**
   * Exclui um dataset do banco local (DELETE /api/datasets/:id)
   */
  async excluirDataset(id) {
    const response = await axiosInstance.delete(`/datasets/${id}`);
    return response.data;
  }
}

export default new DatasetApi();