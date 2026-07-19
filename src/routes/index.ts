// src/routes/index.ts

import { Router } from 'express';
import { statusRouter } from '@/routes/status.routes';
import { authRouter } from '@/routes/auth.routes';
import { userRouter } from '@/routes/user.routes';
import { questionRouter } from '@/modules/questions';
import { matchmakingRouter } from '@/modules/matchmaking';

/**
 * All versioned API routes are mounted here under /api/v1.
 * Future modules (matchmaking, shop, leaderboard) will each register
 * their own router here — this stays the single source of truth for
 * what the API surface actually is.
 */
const apiV1Router = Router();

apiV1Router.use(statusRouter);
apiV1Router.use(authRouter);
apiV1Router.use(userRouter);
apiV1Router.use(questionRouter);
apiV1Router.use(matchmakingRouter);

export { apiV1Router };