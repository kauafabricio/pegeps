import path from 'node:path';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { buildContainer } from './container.js';
import { NotFoundError } from './errors/AppError.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { createApiRouter } from './routes/index.js';
import { readAvatarFromBlobs } from './services/StorageService.js';

export function createApp(): Express {
  const app = express();
  const container = buildContainer();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    }),
  );
  app.use(
    cors({
      origin: env.CLIENT_ORIGIN,
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use(express.json({ limit: '10kb' }));

  if (process.env.NETLIFY) {
    app.get('/uploads/avatars/:filename', async (req, res, next) => {
      try {
        const avatar = await readAvatarFromBlobs(req.params.filename);
        if (!avatar) {
          next(new NotFoundError('Arquivo não encontrado.', 'FILE_NOT_FOUND'));
          return;
        }
        res.setHeader('Content-Type', avatar.contentType);
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        res.status(200).send(avatar.data);
      } catch (err) {
        next(err);
      }
    });
  } else {
    app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));
  }
  app.use('/api', createApiRouter(container));

  app.use((_req, _res, next) => {
    next(new NotFoundError('Rota não encontrada.', 'ROUTE_NOT_FOUND'));
  });

  app.use(errorHandler);

  return app;
}
