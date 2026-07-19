import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '@/lib/jwt';
import { ApiError } from '@/utils/api-error';

/**
 * Protects routes with JWT-based authentication. Reads
 * `Authorization: Bearer <token>`, verifies it, and attaches the
 * minimal authenticated identity to `req.user`. Controllers that need
 * full, current user data (coins, mmr, etc.) fetch it fresh from the
 * database via user.service — the token itself never carries mutable
 * gameplay state.
 */
export function authenticate(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next(ApiError.unauthorized('Missing or malformed Authorization header'));
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();

  if (token.length === 0) {
    next(ApiError.unauthorized('Missing token'));
    return;
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = {
      id: payload.sub,
      telegramId: payload.telegramId,
    };
    next();
  } catch (error) {
    next(error);
  }
}