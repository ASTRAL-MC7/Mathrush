import type { Request, Response } from 'express';
import { questionGeneratorService } from '../services/question-generator.service';
import { sendSuccess } from '@/utils/api-response';
import type { GenerateQuestionQuery, ValidateAnswerInput } from '../validations/question.validation';

export function generateQuestion(req: Request, res: Response): void {
  const { difficulty } = req.query as unknown as GenerateQuestionQuery;
  const question = questionGeneratorService.generateQuestion(difficulty);
  sendSuccess(res, question);
}

export function validateAnswer(req: Request, res: Response): void {
  const { questionId, answer } = req.body as ValidateAnswerInput;
  const result = questionGeneratorService.validateAnswer(questionId, answer);
  sendSuccess(res, result);
}