import type { NextFunction, Request, Response } from 'express';
import { createHmac } from 'node:crypto';
import { env } from '@/config/env';
import { ApiError } from '@/utils/api-error';
import { asyncHandler } from '@/utils/async-handler';
import type { TelegramUser } from '@/types/express';

/**
 * TELEGRAM AUTH — SCAFFOLD ONLY.
 *
 * This module implements the initData signature verification algorithm
 * as pure, self-contained crypto logic (per Telegram's documented
 * verification scheme), but it is NOT wired into any route in this
 * phase — there are no protected endpoints yet. It exists so the auth
 * module (planned next) has a correct, tested foundation to attach a
 * user-lookup/session step to, rather than starting from nothing.
 *
 * Do not mount `requireTelegramAuth` on any router until the user
 * upsert/session-issuance logic is implemented alongside it.
 */

const INIT_DATA_MAX_AGE_SECONDS = 24 * 60 * 60; // 24 hours

interface ParsedTelegramUser {
  id: number;
  first_name: string;
  username?: string;
  photo_url?: string;
}

function isParsedTelegramUser(value: unknown): value is ParsedTelegramUser {
  if (typeof value !== 'object' || value === null) return false;
  const candidate = value as Record<string, unknown>;
  return typeof candidate['id'] === 'number' && typeof candidate['first_name'] === 'string';
}

/**
 * Verifies a Telegram Web App `initData` string against the bot token,
 * per Telegram's official HMAC-SHA256 verification algorithm.
 * Returns the parsed, trusted user payload, or throws ApiError.
 */
function verifyTelegramInitData(initData: string, botToken: string): TelegramUser {
  const params = new URLSearchParams(initData);

  const hash = params.get('hash');
  if (!hash) {
    throw ApiError.unauthorized('Missing initData hash');
  }
  params.delete('hash');

  const authDateRaw = params.get('auth_date');
  if (!authDateRaw) {
    throw ApiError.unauthorized('Missing initData auth_date');
  }

  const authDateSeconds = Number(authDateRaw);
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authDateSeconds) || nowSeconds - authDateSeconds > INIT_DATA_MAX_AGE_SECONDS) {
    throw ApiError.unauthorized('initData has expired');
  }

  const dataCheckString = Array.from(params.entries())
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const computedHash = createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  if (computedHash !== hash) {
    throw ApiError.unauthorized('Invalid initData signature');
  }

  const userRaw = params.get('user');
  if (!userRaw) {
    throw ApiError.unauthorized('Missing user payload in initData');
  }

  let parsedUser: unknown;
  try {
    parsedUser = JSON.parse(userRaw);
  } catch {
    throw ApiError.unauthorized('Malformed user payload in initData');
  }

  if (!isParsedTelegramUser(parsedUser)) {
    throw ApiError.unauthorized('Malformed user payload in initData');
  }

  return {
    id: parsedUser.id,
    firstName: parsedUser.first_name,
    ...(parsedUser.username !== undefined && { username: parsedUser.username }),
    ...(parsedUser.photo_url !== undefined && { photoUrl: parsedUser.photo_url }),
  };
}

/**
 * Express middleware. Reads `Authorization: tma <initData>`, verifies it,
 * and attaches the trusted user to `req.telegramUser`.
 *
 * NOT MOUNTED ANYWHERE YET — see module docblock above.
 */
export const requireTelegramAuth = asyncHandler(
  async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('tma ')) {
      throw ApiError.unauthorized('Missing or malformed Authorization header');
    }

    const initData = authHeader.slice('tma '.length);
    req.telegramUser = verifyTelegramInitData(initData, env.BOT_TOKEN);
    next();
  },
);