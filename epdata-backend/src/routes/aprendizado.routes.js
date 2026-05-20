import { Router } from 'express';
const router = Router();

router.get('/', (req, res) => {
  // Retorna o catálogo de links exigido na especificação da RN05
  return res.status(200).json({
    success: true,
    modules: [
      {
        id: 1,
        titulo: "Medidas de Centralidade",
        videoUrl: "https://link.com/aula1",
        apostilaUrl: "https://link.com/pdf1"
      },
      {
        id: 2,
        titulo: "Medidas de Dispersão e Variabilidade",
        videoUrl: "https://link.com/aula2",
        apostilaUrl: "https://link.com/pdf2"
      }
    ]
  });
});

export default router;