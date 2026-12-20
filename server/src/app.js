import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import applicationRoutes from './routes/applicationRoutes.js';
import healthRoutes from './routes/healthRoutes.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

/**
 * Creates and configures the Express application instance without binding a port.
 */
export function createApp({ clientOrigin = '*', dbMiddleware = null } = {}) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: clientOrigin === '*' ? true : clientOrigin.split(',').map((o) => o.trim()),
    })
  );
  app.use(express.json({ limit: '100kb' }));

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('dev'));
  }

  app.use('/api/health', healthRoutes);

  if (dbMiddleware) {
    app.use('/api/applications', dbMiddleware, applicationRoutes);
  } else {
    app.use('/api/applications', applicationRoutes);
  }

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
