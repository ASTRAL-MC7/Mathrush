import { Router } from 'express';

import { generateQuestion, validateAnswer } from '../controllers/question.controller';
import {
  generateQuestionQuerySchema,
  validateAnswerSchema,
} from '../validations/question.validation';

import { authenticate } from '@/middlewares/auth.middleware';
import { validate } from '@/middlewares/validate.middleware';
import { asyncHandler } from '@/utils/async-handler';

const router = Router();

router.get(
  '/questions/generate',
  authenticate,
  validate({ query: generateQuestionQuerySchema }),
  asyncHandler(generateQuestion),
);

router.post(
  '/questions/validate',
  authenticate,
  validate({ body: validateAnswerSchema }),
  asyncHandler(validateAnswer),
);

export { router as questionRouter };