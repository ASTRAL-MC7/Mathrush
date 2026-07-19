import pino from 'pino';
import { env, isDevelopment } from '@/config/env';

/**
 * Structured logger. In development, output is human-readable via
 * pino-pretty. In production, output is raw JSON — Render's log
 * collector and any future log aggregation (Datadog, Better Stack, etc.)
 * expect structured logs, not formatted text.
 */
export const logger = pino({
  level: env.NODE_ENV === 'test' ? 'silent' : isDevelopment ? 'debug' : 'info',
  transport: isDevelopment
    ? {
        target: 'pino-pretty',
        options: {
          colorize: true,
          translateTime: 'SYS:HH:MM:ss',
          ignore: 'pid,hostname',
        },
      }
    : undefined,
  base: {
    service: 'mathrush-server',
  },
  redact: {
    // Never log full request headers containing auth material.
    paths: ['req.headers.authorization', '*.botToken', '*.initData'],
    censor: '[REDACTED]',
  },
});