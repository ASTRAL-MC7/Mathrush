import { createHmac, timingSafeEqual } from 'node:crypto';
import { ApiError } from '@/utils/api-error';
import type { TelegramUser } from '@/types/telegram.types';

const INIT_DATA_MAX_AGE_SECONDS = 15 * 60; // 15 minutes
const FUTURE_CLOCK_SKEW_TOLERANCE_SECONDS = 60;

interface ParsedTelegramUser {
  id: number;
  first_name: string;
  username?: string;
  photo_url?: string;
}

function isParsedTelegramUser(value: unknown): value is ParsedTelegramUser {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return typeof candidate['id'] === 'number' && typeof candidate['first_name'] === 'string';
}

/**
 * Verifies a Telegram Web App `initData` string against the bot token,
 * per Telegram's official HMAC-SHA256 verification algorithm:
 * https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app
 *
 * Returns the parsed, trusted user payload on success. Throws ApiError
 * (401) on any structural, cryptographic, or freshness failure.
 */
export function verifyTelegramInitData(initData: string, botToken: string): TelegramUser {
  if (!initData || initData.trim().length === 0) {
    throw ApiError.unauthorized('initData is required');
  }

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

  if (!Number.isFinite(authDateSeconds)) {
    throw ApiError.unauthorized('Invalid initData auth_date');
  }

  if (authDateSeconds > nowSeconds + FUTURE_CLOCK_SKEW_TOLERANCE_SECONDS) {
    throw ApiError.unauthorized('initData auth_date is in the future');
  }

  if (nowSeconds - authDateSeconds > INIT_DATA_MAX_AGE_SECONDS) {
    throw ApiError.unauthorized('initData has expired');
  }

  const dataCheckString = Array.from(params.entries())
    .sort(([keyA], [keyB]) => keyA.localeCompare(keyB))
    .map(([key, value]) => `${key}=${value}`)
    .join('\n');

  const secretKey = createHmac('sha256', 'WebAppData').update(botToken).digest();
  const computedHash = createHmac('sha256', secretKey).update(dataCheckString).digest('hex');

  const computedHashBuffer = Buffer.from(computedHash, 'hex');
  const providedHashBuffer = Buffer.from(hash, 'hex');

  // Length must match before calling timingSafeEqual — it throws on
  // mismatched buffer lengths rather than returning false, and the
  // length check itself does not leak timing information useful to an
  // attacker (hash length is fixed by the algorithm, not by the secret).
  const isValidHash =
    computedHashBuffer.length === providedHashBuffer.length &&
    timingSafeEqual(computedHashBuffer, providedHashBuffer);

  if (!isValidHash) {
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