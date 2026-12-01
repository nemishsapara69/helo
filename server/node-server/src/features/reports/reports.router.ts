import { Router } from 'express';
import { createReportSchema } from './reports.schemas';
import { asyncHandler } from '../../lib/async-handler';
import { rateLimit } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate';
import { createReportHandler } from './create.handler';

export const reportsRouter = Router();

reportsRouter.post(
  '/',
  rateLimit({ windowMs: 10 * 60_000, max: 30 }),
  validateBody(createReportSchema),
  asyncHandler(createReportHandler)
);
