import { PrismaClient } from '@prisma/client';
import { env } from '@/config/env';
import { logger } from '@/lib/logger';

/**
 * Singleton PrismaClient.
 *
 * In development, Node's module cache can be invalidated by tools like
 * tsx's watch mode, which would otherwise spawn a new PrismaClient (and a
 * new connection pool) on every file change. We pin the instance on the
 * global object in non-production environments to prevent connection
 * exhaustion against Neon's pooled connection limit.
 */
declare global {
  // eslint-disable-next-line no-var
  var __prisma: PrismaClient | undefined;
}

function createPrismaClient(): PrismaClient {
  return new PrismaClient({
    log:
      env.NODE_ENV === 'development'
        ? [
            { emit: 'event', level: 'query' },
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ]
        : [
            { emit: 'event', level: 'warn' },
            { emit: 'event', level: 'error' },
          ],
  });
}

export const prisma: PrismaClient = globalThis.__prisma ?? createPrismaClient();

if (env.NODE_ENV !== 'production') {
  globalThis.__prisma = prisma;
}

prisma.$on('warn' as never, (event: { message: string }) => {
  logger.warn({ source: 'prisma' }, event.message);
});

prisma.$on('error' as never, (event: { message: string }) => {
  logger.error({ source: 'prisma' }, event.message);
});

/**
 * Verifies the database is reachable. Used by the health endpoint and
 * at startup to fail fast if Neon is unreachable, rather than accepting
 * traffic and failing on the first real query.
 */
export async function checkDatabaseConnection(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error({ err: error }, 'Database connectivity check failed');
    return false;
  }
}

export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
}