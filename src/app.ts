import 'dotenv/config';

import express, { Request, Response } from 'express';
import cors from 'cors';

import apiRoutes from './routes/index';
import { requestLogger } from './middlewares/requestLogger.middleware';
import { globalErrorHandler } from './middlewares/errorHandler.middleware';

const app = express();

// Middlewares generales
app.use(cors());
app.use(requestLogger);
app.use(express.json());

// Health Check
app.get('/api/v1/health', (_req: Request, res: Response) => {
  res.status(200).json({
    status: 'success',
    message: 'ControlLabs API operando correctamente',
    timestamp: new Date().toISOString()
  });
});

// Rutas de la API
app.use('/api/v1', apiRoutes);

// Ruta 404
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada.'
  });
});

// Manejador global de errores
app.use(globalErrorHandler);

export default app;