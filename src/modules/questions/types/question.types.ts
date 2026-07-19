import type { Difficulty } from '@prisma/client';
import type Decimal from 'decimal.js';

/**
 * How a submitted answer must be compared against the correct answer.
 *
 * EXACT — every value used to build the question terminates cleanly
 * (integer arithmetic, exponents, decimals with a fixed number of
 * places, percentage-of-100 division), so the correct answer is always
 * finitely and precisely representable, and must match exactly.
 *
 * TOLERANCE — used only for the one template family whose correct
 * value can be a non-terminating decimal (arbitrary fraction sums,
 * e.g. 1/3), where a small fixed tolerance is mathematically necessary
 * rather than a shortcut.
 */
export type AnswerType = 'EXACT' | 'TOLERANCE';

/**
 * The raw output of a single template builder: the expression to
 * display, its correct answer as an exact Decimal, and how that answer
 * should be compared against a submission.
 */
export interface GeneratedQuestionContent {
  templateId: string;
  expression: string;
  correctAnswer: Decimal;
  answerType: AnswerType;
}

/**
 * The client-facing shape of a generated question. Deliberately omits
 * correctAnswer and answerType — the correct answer is never sent to
 * the client, only validated server-side via POST /questions/validate.
 */
export interface PublicQuestion {
  id: string;
  seed: number;
  difficulty: Difficulty;
  expression: string;
}

export interface ValidateAnswerResult {
  correct: boolean;
  correctAnswer: string;
}

/**
 * The data encoded inside a question's opaque id token. Contains
 * everything required to deterministically regenerate the exact same
 * question later — nothing about the question is ever persisted to a
 * database; the token itself is the only record of it.
 */
export interface QuestionTokenPayload {
  seed: number;
  difficulty: Difficulty;
  templateId: string;
  issuedAt: number;
}