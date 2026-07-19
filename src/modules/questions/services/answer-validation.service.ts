import Decimal from 'decimal.js';
import { DECIMAL_ANSWER_TOLERANCE } from '../constants/question.constants';
import type { AnswerType } from '../types/question.types';

/**
 * Compares a submitted answer against the correct answer. Never uses
 * native floating-point equality (===) — all comparison happens through
 * Decimal, which represents values exactly rather than as approximate
 * binary floats, and EXACT-type answers are matched precisely while
 * TOLERANCE-type answers are matched within a small, explicit margin.
 */
export class AnswerValidationService {
  isCorrect(submittedAnswer: string, correctAnswer: Decimal, answerType: AnswerType): boolean {
    let submitted: Decimal;

    try {
      submitted = new Decimal(submittedAnswer);
    } catch {
      return false;
    }

    if (!submitted.isFinite()) {
      return false;
    }

    if (answerType === 'EXACT') {
      return submitted.equals(correctAnswer);
    }

    return submitted.minus(correctAnswer).abs().lessThanOrEqualTo(DECIMAL_ANSWER_TOLERANCE);
  }
}