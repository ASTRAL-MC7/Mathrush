import type { Difficulty } from '@prisma/client';
import { seedService } from './seed.service';
import { DifficultyService } from './difficulty.service';
import { ExpressionBuilderService } from './expression-builder.service';
import { AnswerValidationService } from './answer-validation.service';
import { encodeQuestionToken, decodeQuestionToken } from '../utils/question-token.util';
import { DECIMAL_ANSWER_PRECISION, MAX_BATCH_GENERATION_ATTEMPTS } from '../constants/question.constants';
import type { PublicQuestion, ValidateAnswerResult } from '../types/question.types';
import { ApiError } from '@/utils/api-error';

/**
 * Orchestrates the question engine: generation, batch generation, and
 * answer validation. This is the only class other modules should
 * import from — DifficultyService, ExpressionBuilderService,
 * AnswerValidationService, SeedService, and RandomService are internal
 * collaborators, not a public surface.
 */
export class QuestionGeneratorService {
  private readonly difficultyService = new DifficultyService();
  private readonly expressionBuilderService = new ExpressionBuilderService();
  private readonly answerValidationService = new AnswerValidationService();

  generateQuestion(difficulty: Difficulty): PublicQuestion {
    const seed = seedService.generateSeed();
    const templateId = this.difficultyService.selectTemplate(difficulty, seed);
    const templateSeed = seedService.deriveSeed(seed, templateId);
    const content = this.expressionBuilderService.build(templateId, templateSeed);

    const id = encodeQuestionToken({
      seed,
      difficulty,
      templateId: content.templateId,
      issuedAt: Date.now(),
    });

    return {
      id,
      seed,
      difficulty,
      expression: content.expression,
    };
  }

  /**
   * Generates a batch of questions with guaranteed-unique expressions.
   * Not exposed via any route in this phase — this is the entry point
   * the future match module will use to build a fair, deduplicated
   * 10-question set shared by both players.
   */
  generateBatch(difficulty: Difficulty, count: number): PublicQuestion[] {
    const batch: PublicQuestion[] = [];
    const seenExpressions = new Set<string>();

    let attempts = 0;
    const maxAttempts = count * MAX_BATCH_GENERATION_ATTEMPTS;

    while (batch.length < count) {
      attempts += 1;

      if (attempts > maxAttempts) {
        throw ApiError.internal('Unable to generate a unique question batch for the requested difficulty');
      }

      const question = this.generateQuestion(difficulty);

      if (seenExpressions.has(question.expression)) {
        continue;
      }

      seenExpressions.add(question.expression);
      batch.push(question);
    }

    return batch;
  }

  validateAnswer(questionId: string, submittedAnswer: string): ValidateAnswerResult {
    const payload = decodeQuestionToken(questionId);
    const templateSeed = seedService.deriveSeed(payload.seed, payload.templateId);
    const content = this.expressionBuilderService.build(payload.templateId, templateSeed);

    const correct = this.answerValidationService.isCorrect(
      submittedAnswer,
      content.correctAnswer,
      content.answerType,
    );

    return {
      correct,
      correctAnswer: content.correctAnswer.toFixed(DECIMAL_ANSWER_PRECISION),
    };
  }
}

export const questionGeneratorService = new QuestionGeneratorService();