import type { NextFunction, Request, RequestHandler, Response } from 'express';

/**
 * Wraps an async route/controller handler so that any rejected promise
 * is forwarded to Express's error-handling middleware via next(err),
 * instead of becoming an unhandled promise rejection that crashes the
 * process. Express 4 does not do this automatically for async handlers.
 */
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>,
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}