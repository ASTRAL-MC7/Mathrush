import { createHmac, timingSafeEqual } from 'node:crypto';
import { env } from '@/config/env';
import { ApiError } from '@/utils/api-error';
import { QUESTION_TOKEN_TTL_MS } from '../constants/question.constants';
import type { QuestionTokenPayload } from '../types/question.types';

/**
 * Encodes/decodes an opaque, tamper-proof question id. The token
 * carries only (seed, difficulty, templateId, issuedAt) — never the
 * correct answer — so possessing a valid token is sufficient to
 * *regenerate* a question deterministically, but never sufficient to
 * read its answer directly. Integrity is enforced with HMAC-SHA256 and
 * a constant-time comparison, identical in spirit to the Telegram
 * initData verification already used elsewhere in this project.
 */

function base64UrlEncode(input: string): string {
  return Buffer.from(input, 'utf8').toString('base64url');
}

function base64UrlDecode(input: string): string {
  return Buffer.from(input, 'base64url').toString('utf8');
}

function sign(payload: string): string {
  return createHmac('sha256', env.QUESTION_TOKEN_SECRET).update(payload).digest('hex');
}

export function encodeQuestionToken(payload: QuestionTokenPayload): string {
  const encodedPayload = base64UrlEncode(JSON.stringify(payload));
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

export function decodeQuestionToken(token: string): QuestionTokenPayload {
  const parts = token.split('.');

  if (parts.length !== 2) {
    throw ApiError.badRequest('Malformed question id');
  }

  const [encodedPayload, providedSignature] = parts;

  if (!encodedPayload || !providedSignature) {
    throw ApiError.badRequest('Malformed question id');
  }

  const expectedSignature = sign(encodedPayload);
  const expectedBuffer = Buffer.from(expectedSignature, 'hex');
  const providedBuffer = Buffer.from(providedSignature, 'hex');

  const isValidSignature =
    expectedBuffer.length === providedBuffer.length && timingSafeEqual(expectedBuffer, providedBuffer);

  if (!isValidSignature) {
    throw ApiError.badRequest('Invalid or tampered question id');
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(base64UrlDecode(encodedPayload));
  } catch {
    throw ApiError.badRequest('Malformed question id');
  }

  if (!isQuestionTokenPayload(parsed)) {
    throw ApiError.badRequest('Malformed question id');
  }

  if (Date.now() - parsed.issuedAt > QUESTION_TOKEN_TTL_MS) {
    throw ApiError.badRequest('Question id has expired. Request a new question.');
  }

  return parsed;
}

function isQuestionTokenPayload(value: unknown): value is QuestionTokenPayload {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate['seed'] === 'number' &&
    typeof candidate['difficulty'] === 'string' &&
    typeof candidate['templateId'] === 'string' &&
    typeof candidate['issuedAt'] === 'number'
  );
}