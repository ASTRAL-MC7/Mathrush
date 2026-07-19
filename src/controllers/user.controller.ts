import type { Request, Response } from 'express';
import { ApiError } from '@/utils/api-error';
import { getUserById, toSafeUser } from '@/services/user.service';
import { sendSuccess } from '@/utils/api-response';

export async function getMe(req: Request, res: Response): Promise<void> {
  if (!req.user) {
    throw ApiError.unauthorized('Authentication required');
  }

  const user = await getUserById(req.user.id);
  sendSuccess(res, toSafeUser(user));
}