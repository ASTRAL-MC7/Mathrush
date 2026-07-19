import { z } from 'zod';

export const createSessionSchema = z.object({
  initData: z.string().min(1, 'initData is required'),
});

export type CreateSessionInput = z.infer<typeof createSessionSchema>;