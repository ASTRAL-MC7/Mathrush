import { Router } from 'express';
import { getMe } from '@/controllers/user.controller';
import { asyncHandler } from '@/utils/async-handler';
import { authenticate } from '@/middlewares/auth.middleware';

const router = Router();

router.get('/users/me', authenticate, asyncHandler(getMe));

export { router as userRouter };