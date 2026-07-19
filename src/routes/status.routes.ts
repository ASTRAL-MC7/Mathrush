import { Router } from 'express';
import { getStatus } from '@/controllers/status.controller';
import { asyncHandler } from '@/utils/async-handler';

const router = Router();

router.get('/status', asyncHandler(getStatus));

export { router as statusRouter };