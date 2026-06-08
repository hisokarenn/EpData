import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import DatasetController from '../controllers/dataset.controller.js';
import ValidationMiddleware from '../middlewares/validation.middleware.js';
import rateLimit from 'express-rate-limit';

const router = Router();

// Configuração do armazenamento temporário para suportar grandes volumes (RNF02)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './tmp/uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${file.fieldname}-${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

// Filtro estrito para formatos aceitos (RN01)
const fileFilter = (req, file, cb) => {
  const alloweds = ['.csv', '.xlsx'];
  const ext = path.extname(file.originalname).toLowerCase();

  if (alloweds.includes(ext)) {
    cb(null, true);
  } else {
    cb(new Error('Formato de arquivo inválido. Apenas .csv e .xlsx são aceitos.'), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 50 * 1024 * 1024
  }
});

const assistantLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Janela de 15 minutos
  max: 20, // Limita cada IP a 20 perguntas por janela
  message: {
    error: true,
    message: 'Segurança: Muitas requisições enviadas ao assistente. Tente novamente mais tarde.'
  }
});

// ROTAS

router.post('/manual', DatasetController.createManual);

router.post('/upload', (req, res, next) => {
  console.log('ROTA UPLOAD ACIONADA');
  next();
}, upload.single('file'), DatasetController.uploadFile);

router.post('/upload',
  (req, res, next) => {
    console.log('ROTA UPLOAD ACIONADA');
    next();
  },
  upload.single('file'),
  (err, req, res, next) => {

    console.log('ERRO DO MULTER');
    console.log(err);

    if (err) {
      return res.status(400).json({
        error: true,
        message: err.message
      });
    }

    next();
  },
  DatasetController.uploadFile
);

router.get('/:id', DatasetController.getById);

router.put('/:id', DatasetController.update);

router.post('/:id/calcular', ValidationMiddleware.validateCalculationParams, DatasetController.calculateStatistics);

router.post('/exportar', ValidationMiddleware.validateExportParams, DatasetController.exportArtifact);

router.post('/assistente', assistantLimiter, DatasetController.askAssistant);

router.get('/', DatasetController.getAll);

router.delete('/:id', DatasetController.delete);

export default router;