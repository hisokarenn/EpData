import { Router } from 'express';
const router = Router();

// Catálogo de aulas (RF10, RN05)
router.get('/aulas', (req, res) => {
  return res.status(200).json([
    {
      id: 1,
      title: "Introdução à Estatística Descritiva",
      duration: "18:42",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 2,
      title: "Medidas de Tendência Central",
      duration: "22:15",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 3,
      title: "Média, Mediana e Moda",
      duration: "31:08",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 4,
      title: "Medidas de Dispersão e Variabilidade",
      duration: "27:54",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 5,
      title: "Variância e Desvio Padrão",
      duration: "19:30",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 6,
      title: "Distribuição de Frequências e Histograma",
      duration: "24:10",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 7,
      title: "Dados Agrupados e Não Agrupados",
      duration: "20:45",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    },
    {
      id: 8,
      title: "Regra de Sturges e Amplitude de Classe",
      duration: "16:22",
      videoUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
      watched: false
    }
  ]);
});

// Catálogo de apostilas (RF10, RN05)
router.get('/apostilas', (req, res) => {
  return res.status(200).json([
    {
      id: 1,
      title: "Apostila de Estatística Descritiva — Medidas Centrais",
      size: "2.4 MB",
      apostilaUrl: "https://www.ime.usp.br/~nandodt/mae116/apostilaEstatDescritiva.pdf",
      read: false
    },
    {
      id: 2,
      title: "Apostila de Dispersão e Variabilidade",
      size: "1.8 MB",
      apostilaUrl: "https://www.ime.usp.br/~nandodt/mae116/apostilaEstatDescritiva.pdf",
      read: false
    },
    {
      id: 3,
      title: "Tabelas de Distribuição de Frequências",
      size: "3.1 MB",
      apostilaUrl: "https://www.ime.usp.br/~nandodt/mae116/apostilaEstatDescritiva.pdf",
      read: false
    },
    {
      id: 4,
      title: "Probabilidade e Fundamentos",
      size: "4.2 MB",
      apostilaUrl: "https://www.ime.usp.br/~nandodt/mae116/apostilaEstatDescritiva.pdf",
      read: false
    },
    {
      id: 5,
      title: "Dados Amostrais vs Populacionais",
      size: "2.0 MB",
      apostilaUrl: "https://www.ime.usp.br/~nandodt/mae116/apostilaEstatDescritiva.pdf",
      read: false
    }
  ]);
});

// Rota legada (mantida para compatibilidade)
router.get('/', (req, res) => {
  return res.status(200).json({
    success: true,
    modules: [
      { id: 1, titulo: "Medidas de Centralidade", videoUrl: "https://link.com/aula1", apostilaUrl: "https://link.com/pdf1" },
      { id: 2, titulo: "Medidas de Dispersão e Variabilidade", videoUrl: "https://link.com/aula2", apostilaUrl: "https://link.com/pdf2" }
    ]
  });
});

export default router;
