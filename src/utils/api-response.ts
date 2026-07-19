import type { Response } from 'express';

/**
 * A single consistent response envelope for every endpoint in the API.
 * The frontend's typed API client (shared-types package) will assume
 * this exact shape — establishing it now avoids inconsistent ad-hoc
 * response formats creeping in as more routes are added.
 */
interface SuccessEnvelope<T> {
  success: true;
  data: T;
}

interface ErrorEnvelope {
  success: false;
  error: {
    message: string;
    details?: unknown;
  };
}

export function sendSuccess<T>(res: Response, data: T, statusCode = 200): Response {
  const body: SuccessEnvelope<T> = { success: true, data };
  return res.status(statusCode).json(body);
}

export function sendError(res: Response, statusCode: number, message: string, details?: unknown): Response {
  const body: ErrorEnvelope = {
    success: false,
    error: details !== undefined ? { message, details } : { message },
  };
  return res.status(statusCode).json(body);
}