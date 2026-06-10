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

        const apostilas =
            await AprendizadoModel.buscarApostilas();

        return apostilas.map(apostila => ({
            id: apostila.id,
            title: apostila.titulo,
            description: apostila.descricao,
            size: apostila.tamanho,
            read: false,
            fileUrl: apostila.arquivo_url
        }));
    }

}

export default new AprendizadoService();