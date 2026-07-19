// src/modules/matchmaking/controllers/matchmaking.controller.ts

import { Request, Response } from 'express';
import { asyncHandler } from '@/middlewares/asyncHandler';
import { matchmakingService } from '../services/matchmaking.service';
import { JoinQueueBody } from '../schemas/matchmaking.schema';

const join = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const { arena } = req.body as JoinQueueBody;

  const result = matchmakingService.joinQueue(userId, arena);

  res.status(200).json({
    success: true,
    data: result,
  });
});

const leave = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;

  matchmakingService.leaveQueue(userId);

  res.status(200).json({
    success: true,
  });
});

const status = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!.id;
  const waiting = matchmakingService.isWaiting(userId);

  res.status(200).json({
    success: true,
    data: {
      waiting,
    },
  });
});

export const matchmakingController = {
  join,
  leave,
  status,
};