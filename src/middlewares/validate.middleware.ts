import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { ZodSchema } from 'zod';
import { ApiError } from '@/utils/api-error';

interface ValidationSchemas {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

/**
 * Generic request validation middleware factory. Not wired to any route
 * yet in this phase (there is no user input to validate on GET /,
 * /health, or /api/v1/status), but this is the mechanism every future
 * mutating endpoint (auth, shop, rooms) will use — validate once, at the
 * boundary, before any controller logic runs.
 */
export function validate(schemas: ValidationSchemas): RequestHandler {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as typeof req.query;
      }
      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as typeof req.params;
      }
      next();
    } catch (error) {
      next(ApiError.badRequest('Validation failed', error));
    }
  };
}