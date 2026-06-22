import axiosInstance from '../axios.instance.js';

class AprendizadoApi {
  async buscarAulas() {
    const response = await axiosInstance.get('/aprendizado/aulas');
    return response.data;
  }

  async buscarApostilas() {
    const response = await axiosInstance.get('/aprendizado/apostilas');
    return response.data;
  }
}

export default new AprendizadoApi();