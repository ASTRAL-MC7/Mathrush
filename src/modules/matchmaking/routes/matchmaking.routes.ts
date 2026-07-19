// src/modules/matchmaking/routes/matchmaking.routes.ts

import { Router } from 'express';
import { authenticate } from '@/middlewares/authenticate';
import { validate } from '@/middlewares/validate';
import { matchmakingController } from '../controllers/matchmaking.controller';
import { joinQueueSchema } from '../schemas/matchmaking.schema';

/**
 * Mounted directly on apiV1Router with no prefix — paths are fully
 * qualified here, matching the questionRouter convention.
 */
const matchmakingRouter = Router();

matchmakingRouter.post(
  '/matchmaking/join',
  authenticate,
  validate(joinQueueSchema),
  matchmakingController.join
);

matchmakingRouter.post('/matchmaking/leave', authenticate, matchmakingController.leave);

matchmakingRouter.get('/matchmaking/status', authenticate, matchmakingController.status);

export { matchmakingRouter };