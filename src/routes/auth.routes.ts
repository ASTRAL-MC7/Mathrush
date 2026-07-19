import { Router } from 'express';
import { createSession } from '@/controllers/auth.controller';
import { asyncHandler } from '@/utils/async-handler';
import { validate } from '@/middlewares/validate.middleware';
import { createSessionSchema } from '@/validations/auth.validation';

const router = Router();

router.post('/auth/session', validate({ body: createSessionSchema }), asyncHandler(createSession));

export { router as authRouter };