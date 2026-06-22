import { Router } from 'express';
import AprendizadoController from '../controllers/aprendizado.controller.js';

const router = Router();

router.get(
  '/aulas',
  AprendizadoController.listarAulas
);

router.get(
  '/apostilas',
  AprendizadoController.listarApostilas
);

export default router;