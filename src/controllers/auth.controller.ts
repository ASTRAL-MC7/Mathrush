import type { Request, Response } from 'express';
import { createAuthSession } from '@/services/auth.service';
import { sendSuccess } from '@/utils/api-response';
import type { CreateSessionInput } from '@/validations/auth.validation';

export async function createSession(req: Request, res: Response): Promise<void> {
  const { initData } = req.body as CreateSessionInput;
  const result = await createAuthSession(initData);
  sendSuccess(res, result, 200);
}