import { Router } from 'express';
import { adminLoginSchema } from './admin.schemas';
import { asyncHandler } from '../../lib/async-handler';
import { requireAdmin } from '../../middleware/admin';
import { rateLimit } from '../../middleware/rate-limit';
import { validateBody } from '../../middleware/validate';
import { adminStatusHandler } from './status.handler';
import { adminClaimHandler } from './claim.handler';
import { adminLoginHandler } from './login.handler';
import { adminOverviewHandler } from './overview.handler';
import { resolveReportHandler } from './resolve-report.handler';
import { toggleBanHandler } from './toggle-ban.handler';

const attemptLimit = rateLimit({ windowMs: 15 * 60_000, max: 10 });

export const adminRouter = Router();

adminRouter.get('/status', asyncHandler(adminStatusHandler));
adminRouter.post('/claim', attemptLimit, validateBody(adminLoginSchema), asyncHandler(adminClaimHandler));
adminRouter.post('/login', attemptLimit, validateBody(adminLoginSchema), asyncHandler(adminLoginHandler));
adminRouter.get('/overview', requireAdmin, asyncHandler(adminOverviewHandler));
adminRouter.post('/reports/:id/resolve', requireAdmin, asyncHandler(resolveReportHandler));
adminRouter.post('/users/:id/toggle-ban', requireAdmin, asyncHandler(toggleBanHandler));
