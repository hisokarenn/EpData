import AprendizadoModel from '../models/aprendizado.model.js';

class AprendizadoService {

    async buscarAulas() {

        const aulas =
            await AprendizadoModel.buscarAulas();

        return aulas.map(aula => ({
            id: aula.id,
            title: aula.titulo,
            duration: aula.duracao,
            watched: false,
            videoUrl: aula.video_url
        }));
    }

    async buscarApostilas() {

        return await AprendizadoModel.buscarApostilas();

    }

}

export default new AprendizadoService();