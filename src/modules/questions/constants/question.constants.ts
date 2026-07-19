/**
 * A closed numeric range, inclusive on both ends. Centralizing every
 * magic number used by the question generator here means difficulty
 * tuning is a one-file change, and no builder method has an unexplained
 * literal buried in its logic.
 */
export interface NumberRange {
  min: number;
  max: number;
}

// ------------------------------------------------------------
// EASY ARENA — numbers roughly 1-100
// ------------------------------------------------------------

export const EASY_NUMBER_RANGE: NumberRange = { min: 1, max: 100 };
export const EASY_MULTIPLY_RANGE: NumberRange = { min: 2, max: 12 };
export const EASY_DIVISOR_RANGE: NumberRange = { min: 2, max: 10 };
export const EASY_QUOTIENT_RANGE: NumberRange = { min: 2, max: 10 };
export const EASY_SMALL_RANGE: NumberRange = { min: 1, max: 20 };

// ------------------------------------------------------------
// MEDIUM ARENA — numbers roughly 1-1000
// ------------------------------------------------------------

export const MEDIUM_NUMBER_RANGE: NumberRange = { min: 10, max: 1000 };
export const MEDIUM_SMALL_RANGE: NumberRange = { min: 1, max: 50 };
export const MEDIUM_EXPONENT_BASE_RANGE: NumberRange = { min: 2, max: 20 };
export const MEDIUM_EXPONENT_POWERS = [2, 3] as const;
export const MEDIUM_SQUARE_ROOT_BASE_RANGE: NumberRange = { min: 2, max: 31 }; // squares up to 961

// ------------------------------------------------------------
// HARD ARENA
// ------------------------------------------------------------

export const HARD_SMALL_RANGE: NumberRange = { min: 1, max: 30 };
export const HARD_EXPONENT_BASE_RANGE: NumberRange = { min: 2, max: 15 };
export const HARD_EXPONENT_POWERS = [2, 3] as const;
export const HARD_FRACTION_NUMERATOR_RANGE: NumberRange = { min: 1, max: 50 };
export const HARD_FRACTION_DENOMINATOR_RANGE: NumberRange = { min: 2, max: 12 };
export const HARD_DECIMAL_INTEGER_RANGE: NumberRange = { min: 1, max: 200 };
export const HARD_DECIMAL_FRACTIONAL_MIN = 1;
export const HARD_DECIMAL_FRACTIONAL_MAX = 9;
export const HARD_PERCENTAGE_RANGE: NumberRange = { min: 5, max: 95 };
export const HARD_PERCENTAGE_BASE_RANGE: NumberRange = { min: 20, max: 500 };
export const HARD_ALGEBRA_COEFFICIENT_RANGE: NumberRange = { min: 2, max: 12 };
export const HARD_ALGEBRA_SOLUTION_RANGE: NumberRange = { min: 1, max: 50 };
export const HARD_ALGEBRA_CONSTANT_RANGE: NumberRange = { min: 1, max: 100 };

// ------------------------------------------------------------
// ANSWER COMPARISON
// ------------------------------------------------------------

/** Decimal places correct answers are rounded to when serialized to clients. */
export const DECIMAL_ANSWER_PRECISION = 2;

/**
 * Maximum allowed absolute difference between a submitted answer and
 * the correct answer for TOLERANCE-type questions (e.g. fraction sums,
 * where the true value can be a non-terminating decimal).
 */
export const DECIMAL_ANSWER_TOLERANCE = 0.01;

// ------------------------------------------------------------
// QUESTION TOKEN
// ------------------------------------------------------------

/** How long a generated question's id token remains valid for. */
export const QUESTION_TOKEN_TTL_MS = 5 * 60 * 1000;

// ------------------------------------------------------------
// BATCH GENERATION
// ------------------------------------------------------------

/** Maximum regeneration attempts per requested question, when deduplicating a batch. */
export const MAX_BATCH_GENERATION_ATTEMPTS = 50;