import { z } from 'zod';
import { Difficulty } from '@prisma/client';

export const generateQuestionQuerySchema = z.object({
  difficulty: z.nativeEnum(Difficulty),
});

export type GenerateQuestionQuery = z.infer<typeof generateQuestionQuerySchema>;

export const validateAnswerSchema = z.object({
  questionId: z.string().min(1, 'questionId is required'),
  answer: z
    .union([z.number(), z.string()])
    .transform((value) => value.toString().trim())
    .refine((value) => value.length > 0 && Number.isFinite(Number(value)), {
      message: 'answer must be a finite number',
    }),
});

export type ValidateAnswerInput = z.infer<typeof validateAnswerSchema>;