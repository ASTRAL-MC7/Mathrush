import type { Request, Response } from 'express';
import { getStatusReport } from '@/services/status.service';
import { sendSuccess } from '@/utils/api-response';
import { env } from '@/config/env';

export async function getStatus(_req: Request, res: Response): Promise<void> {
  const report = await getStatusReport(env.NODE_ENV);
  sendSuccess(res, report);
}