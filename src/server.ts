import { createServer, type Server } from 'node:http';
import { createApp } from '@/app';
import { env } from '@/config/env';
import { logger } from '@/lib/logger';
import { checkDatabaseConnection, disconnectDatabase } from '@/lib/prisma';

const SHUTDOWN_TIMEOUT_MS = 10_000;

async function bootstrap(): Promise<void> {
  logger.info({ environment: env.NODE_ENV }, 'Starting MathRush server...');

  // Fail fast: if the database isn't reachable at boot, don't accept
  // traffic that will only fail on first query. Render will restart
  // the instance and retry per its deploy health-check policy.
  const isDatabaseConnected = await checkDatabaseConnection();
  if (!isDatabaseConnected) {
    logger.error('Unable to connect to the database at startup. Exiting.');
    process.exit(1);
  }
  logger.info('Database connection verified.');

  const app = createApp();
  const httpServer: Server = createServer(app);

  httpServer.listen(env.PORT, () => {
    logger.info(`MathRush server listening on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  registerShutdownHandlers(httpServer);
  registerProcessSafetyNets();
}

/**
 * Handles SIGTERM/SIGINT gracefully: stops accepting new connections,
 * lets in-flight requests finish, closes the database pool, then exits.
 * Render sends SIGTERM on every deploy/restart — without this, in-flight
 * requests are dropped mid-response on every single deploy.
 */
function registerShutdownHandlers(httpServer: Server): void {
  let isShuttingDown = false;

  const shutdown = (signal: string): void => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    logger.info(`Received ${signal}. Starting graceful shutdown...`);

    const forcedExitTimer = setTimeout(() => {
      logger.error('Graceful shutdown timed out. Forcing exit.');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT_MS);

    httpServer.close(async (err?: Error) => {
      clearTimeout(forcedExitTimer);

      if (err) {
        logger.error({ err }, 'Error while closing HTTP server');
      } else {
        logger.info('HTTP server closed. No longer accepting connections.');
      }

      try {
        await disconnectDatabase();
        logger.info('Database connection closed.');
      } catch (disconnectError) {
        logger.error({ err: disconnectError }, 'Error disconnecting database');
      }

      logger.info('Graceful shutdown complete.');
      process.exit(err ? 1 : 0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

/**
 * Last-resort safety nets. These should rarely fire — every expected
 * error path is handled by the ApiError/errorHandler system — but an
 * uncaught exception or unhandled rejection reaching here means state
 * may be corrupted, so the correct move is to log with full context and
 * exit, letting Render's process manager restart a clean instance.
 */
function registerProcessSafetyNets(): void {
  process.on('uncaughtException', (error: Error) => {
    logger.fatal({ err: error }, 'Uncaught exception. Exiting.');
    process.exit(1);
  });

  process.on('unhandledRejection', (reason: unknown) => {
    logger.fatal({ err: reason }, 'Unhandled promise rejection. Exiting.');
    process.exit(1);
  });
}

bootstrap().catch((error: unknown) => {
  logger.fatal({ err: error }, 'Fatal error during bootstrap.');
  process.exit(1);
});