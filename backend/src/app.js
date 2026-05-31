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

app.use(cors());

// 2. Middlewares de Parser Globais
app.use(express.json());

// 3. Prefixação das Rotas REST (Critério 2)
app.use('/api/datasets', datasetRoutes);
app.use('/api/aprendizado', aprendizadoRoutes);

// 4. Middleware Global de Tratamento de Erros (Sempre ao final, após as rotas)
app.use(errorMiddleware);

export default app;