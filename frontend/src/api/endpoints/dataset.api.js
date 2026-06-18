import axiosInstance from '../axios.instance.js';

class DatasetApi {
  async enviarManual(label, values) {
    const response = await axiosInstance.post('/datasets/manual', { label, values });
    return response.data;
  }

  async calcularEstatistica(id, strategyType, isAmostra = false) {
    const response = await axiosInstance.post(`/datasets/${id}/calcular`, { strategyType, isAmostra });
    return response.data;
  }

  async perguntarAoAssistente(
    question,
    datasetId = null,
    estatisticas = null
  ) {
    const response = await axiosInstance.post(
      '/datasets/assistente',
      {
        question,
        datasetId,
        estatisticas
      }
    );

    return response.data;
  }

  async buscarHistorico() {
    const response = await axiosInstance.get('/datasets');
    return response.data;
  }

  async buscarDataset(id) {
    const response =
      await axiosInstance.get(
        `/datasets/${id}`
      );

    return response.data;
  }

  async atualizarDataset(
    id,
    label,
    values
  ) {
    const response =
      await axiosInstance.put(
        `/datasets/${id}`,
        {
          label,
          values
        }
      );

    return response.data;
  }

  async excluirDataset(id) {
    const response = await axiosInstance.delete(`/datasets/${id}`);
    return response.data;
  }

  // Exporta artefato via Factory Method (POST /api/datasets/exportar)
  async exportarArtefato(formatType, dadosCalculados) {
    const response = await axiosInstance.post('/datasets/exportar', { formatType, dadosCalculados });
    return response.data;
  }


}

export default new DatasetApi();
