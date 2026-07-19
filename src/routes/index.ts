import { Router } from 'express';
import { statusRouter } from '@/routes/status.routes';
import { authRouter } from '@/routes/auth.routes';
import { userRouter } from '@/routes/user.routes';

/**
 * All versioned API routes are mounted here under /api/v1.
 * Future modules (leaderboard, shop, rooms) will each register their
 * own router in this file — this stays the single source of truth for
 * what the API surface actually is.
 */
const apiV1Router = Router();

apiV1Router.use(statusRouter);
apiV1Router.use(authRouter);
apiV1Router.use(userRouter);

export { apiV1Router };