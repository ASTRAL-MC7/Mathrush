import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { Prisma } from '@prisma/client';
import { ApiError } from '@/utils/api-error';
import { sendError } from '@/utils/api-response';
import { logger } from '@/lib/logger';
import { isProduction } from '@/config/env';

/**
 * Single global error handler. Every error in the application — thrown
 * synchronously, forwarded via next(err), or rejected inside an
 * asyncHandler-wrapped route — terminates here. This is the only place
 * that decides what the client sees, which keeps error responses
 * consistent and prevents internal details (stack traces, raw DB
 * errors, file paths) from leaking to clients in production.
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _next: NextFunction,
): void {
  if (err instanceof ApiError) {
    if (err.statusCode >= 500) {
      logger.error({ err, path: req.path }, err.message);
    } else {
      logger.warn({ path: req.path, statusCode: err.statusCode }, err.message);
    }
    sendError(res, err.statusCode, err.message, isProduction ? undefined : err.details);
    return;
  }

  if (err instanceof ZodError) {
    logger.warn({ path: req.path, issues: err.issues }, 'Validation error');
    sendError(res, 400, 'Validation failed', err.issues);
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    logger.error({ err, code: err.code, path: req.path }, 'Prisma known request error');
    // Unique constraint violation
    if (err.code === 'P2002') {
      sendError(res, 409, 'Resource already exists');
      return;
    }
    // Foreign key / related record not found
    if (err.code === 'P2025') {
      sendError(res, 404, 'Related resource not found');
      return;
    }
    sendError(res, 500, 'Database error');
    return;
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    logger.error({ err, path: req.path }, 'Database connection failed');
    sendError(res, 503, 'Service temporarily unavailable');
    return;
  }

  // Unknown/unexpected error — a genuine bug. Log full details server-side,
  // never leak them to the client.
  const error = err instanceof Error ? err : new Error('Unknown error');
  logger.error({ err: error, path: req.path }, 'Unhandled error');
  sendError(res, 500, isProduction ? 'Internal server error' : error.message);
}