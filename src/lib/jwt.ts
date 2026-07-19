import jwt, { type SignOptions } from 'jsonwebtoken';
import { env } from '@/config/env';
import { ApiError } from '@/utils/api-error';

const JWT_ISSUER = 'mathrush-server';

export interface JwtPayload {
  sub: string; // User.id (UUID)
  telegramId: string; // stringified BigInt — Telegram user id
}

/**
 * Signs a short-lived access token for an authenticated user. The
 * payload deliberately carries only the internal user id and telegramId
 * — never coins, mmr, rank, or any mutable gameplay data, since those
 * would go stale inside the token until it expires.
 */
export function signAccessToken(payload: JwtPayload): string {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions['expiresIn'],
    issuer: JWT_ISSUER,
  };

  return jwt.sign(payload, env.JWT_SECRET, options);
}

/**
 * Verifies and decodes an access token. Throws ApiError(401) on any
 * expiration, signature, or malformed-payload failure.
 */
export function verifyAccessToken(token: string): JwtPayload {
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET, { issuer: JWT_ISSUER });

    if (typeof decoded === 'string' || !isJwtPayload(decoded)) {
      throw ApiError.unauthorized('Invalid token payload');
    }

    return decoded;
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      throw ApiError.unauthorized('Token has expired');
    }
    if (error instanceof jwt.JsonWebTokenError) {
      throw ApiError.unauthorized('Invalid token');
    }
    if (error instanceof ApiError) {
      throw error;
    }
    throw ApiError.unauthorized('Failed to verify token');
  }
}

function isJwtPayload(value: unknown): value is JwtPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate['sub'] === 'string' && typeof candidate['telegramId'] === 'string';
}