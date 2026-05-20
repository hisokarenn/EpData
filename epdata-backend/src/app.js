import express from 'express';
import cors from 'cors';
import helmet from 'helmet'; // Importa a proteção de cabeçalhos HTTP

// Importação das rotas e do middleware de erro
import datasetRoutes from './routes/dataset.routes.js';
import aprendizadoRoutes from './routes/aprendizado.routes.js';
import errorMiddleware from './middlewares/error.middleware.js';

const app = express();

// 1. Configuração de Segurança Avançada (Critério 3)
app.use(helmet()); // Blindagem contra Clickjacking, XSS, MIME Sniffing, etc.

const corsOptions = {
  origin: process.env.CLIENT_URL || 'http://localhost:8081', // URL padrão do empacotador do React Native
  methods: ['GET', 'POST', 'DELETE'], // Removido o 'PUT' não utilizado, restringindo os acessos. Se necessário deve adicionar de novo
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// 2. Middlewares de Parser Globais
app.use(express.json());

// 3. Prefixação das Rotas REST (Critério 2)
app.use('/api/datasets', datasetRoutes);
app.use('/api/aprendizado', aprendizadoRoutes);

// 4. Middleware Global de Tratamento de Erros (Sempre ao final, após as rotas)
app.use(errorMiddleware);

export default app;