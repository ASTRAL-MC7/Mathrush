import express, { type Application, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { corsOptions } from '@/config/cors.config';
import { globalRateLimiter } from '@/config/rate-limit.config';
import { requestLogger } from '@/middlewares/request-logger.middleware';
import { notFoundHandler } from '@/middlewares/not-found.middleware';
import { errorHandler } from '@/middlewares/error-handler.middleware';
import { apiV1Router } from '@/routes';
import { sendSuccess } from '@/utils/api-response';
import { checkDatabaseConnection } from '@/lib/prisma';

export function createApp(): Application {
  const app = express();

  // Render (and most PaaS providers) sit behind a reverse proxy —
  // this is required for correct client IPs in rate limiting and logs.
  app.set('trust proxy', 1);

  // --- Security & performance middleware ---
  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(compression());
  app.use(express.json({ limit: '10kb' }));
  app.use(express.urlencoded({ extended: true, limit: '10kb' }));

  // --- Observability ---
  app.use(requestLogger);

  // --- Rate limiting (global baseline) ---
  app.use(globalRateLimiter);

  // --- Root endpoint ---
  app.get('/', (_req: Request, res: Response) => {
    sendSuccess(res, {
      service: 'MathRush API',
      status: 'running',
    });
  });

  // --- Health endpoint ---
  app.get('/health', async (_req: Request, res: Response) => {
    const isDatabaseConnected = await checkDatabaseConnection();
    const isHealthy = isDatabaseConnected;

    sendSuccess(
      res,
      {
        status: isHealthy ? 'healthy' : 'unhealthy',
        database: isDatabaseConnected ? 'connected' : 'unreachable',
      },
      isHealthy ? 200 : 503,
    );
  });

  // --- Versioned API ---
  app.use('/api/v1', apiV1Router);

  // --- 404 + global error handler (must be last, in this order) ---
  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}