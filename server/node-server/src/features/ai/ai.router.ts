import { Router } from 'express';
import { icebreakerSchema, translateSchema } from './ai.schemas';
import { asyncHandler } from '../../lib/async-handler';
import { rateLimit } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate';
import { icebreakerHandler } from './icebreaker.handler';
import { translateHandler } from './translate.handler';

const aiLimit = rateLimit({ windowMs: 60_000, max: 30 });

export const aiRouter = Router();

aiRouter.post('/icebreaker', aiLimit, validateBody(icebreakerSchema), asyncHandler(icebreakerHandler));
aiRouter.post('/translate', aiLimit, validateBody(translateSchema), asyncHandler(translateHandler));
