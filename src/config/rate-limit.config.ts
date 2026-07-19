import rateLimit from 'express-rate-limit';
import { ApiError } from '@/utils/api-error';
import { sendError } from '@/utils/api-response';

/**
 * Global baseline rate limit applied to all routes. Stricter, endpoint-
 * specific limits (e.g. answer submission, auth session creation) will
 * be layered on top of this in later phases — this is the floor, not
 * the ceiling.
 */
export const globalRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    const error = ApiError.tooManyRequests();
    sendError(res, error.statusCode, error.message);
  },
});