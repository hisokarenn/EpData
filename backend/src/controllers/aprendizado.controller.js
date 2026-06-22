import AprendizadoService
    from '../services/aprendizado.service.js';

class AprendizadoController {

    async listarAulas(req, res) {

        const aulas =
            await AprendizadoService.buscarAulas();
        console.log('AULAS:', aulas);


        return res.json(aulas);
    }

    async listarApostilas(req, res) {

        const apostilas =
            await AprendizadoService.buscarApostilas();

        return res.json(apostilas);
    }
}

export default new AprendizadoController();