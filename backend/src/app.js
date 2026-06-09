import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet'; 


// Importação das rotas e do middleware de erro
import datasetRoutes from './routes/dataset.routes.js';
import aprendizadoRoutes from './routes/aprendizado.routes.js';
import errorMiddleware from './middlewares/error.middleware.js';

const app = express();

app.use(helmet()); 
app.use(cors());
app.use(express.json());
app.use('/api/datasets', datasetRoutes);
app.use('/api/aprendizado', aprendizadoRoutes);
app.use(errorMiddleware);
app.use('/api/aprendizado', aprendizadoRoutes);
app.use('/uploads', express.static(path.resolve('uploads'))
);

export default app;