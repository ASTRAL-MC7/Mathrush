import pinoHttp from 'pino-http';
import { randomUUID } from 'node:crypto';
import { logger } from '@/lib/logger';

/**
 * Logs every inbound request/outbound response with a correlation ID,
 * method, path, status code, and duration. Health-check spam from
 * Render's uptime probe is logged at debug level so it doesn't drown
 * out real traffic in production logs.
 */
export const requestLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const existingId = req.headers['x-request-id'];
    const id = typeof existingId === 'string' ? existingId : randomUUID();
    res.setHeader('x-request-id', id);
    return id;
  },
  customLogLevel: (req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    if (req.url === '/health') return 'debug';
    return 'info';
  },
  customSuccessMessage: (req, res) => `${req.method} ${req.url} completed ${res.statusCode}`,
  customErrorMessage: (req, res, err) => `${req.method} ${req.url} failed: ${err.message}`,
});