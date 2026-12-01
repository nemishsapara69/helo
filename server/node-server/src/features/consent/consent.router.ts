import { Router } from 'express';
import { consentSchema, unsubscribeSchema } from './consent.schemas';
import { asyncHandler } from '../../lib/async-handler';
import { attachUserIfPresent } from '../../middleware/auth';
import { rateLimit } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate';
import { consentHandler } from './consent.handler';
import { unsubscribeHandler } from './unsubscribe.handler';

export const consentRouter = Router();

consentRouter.post(
  '/consent-proxy',
  validateBody(consentSchema),
  asyncHandler(attachUserIfPresent),
  asyncHandler(consentHandler)
);

consentRouter.post(
  '/unsubscribe',
  rateLimit({ windowMs: 10 * 60_000, max: 20 }),
  validateBody(unsubscribeSchema),
  asyncHandler(unsubscribeHandler)
);
