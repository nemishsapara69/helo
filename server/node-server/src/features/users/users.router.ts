import { Router } from 'express';
import { asyncHandler } from '../../lib/async-handler';
import { requireAuth } from '../../middleware/auth';
import { getMeHandler } from './me.get.handler';
import { patchMeHandler } from './me.patch.handler';
import { deleteMeHandler } from './me.delete.handler';
import { exportMeHandler } from './me.export.handler';
import { publicProfileHandler, recentCommunityProfilesHandler } from './profile.handler';
import { blockPartnerHandler } from './block.handler';

export const usersRouter = Router();

usersRouter.get('/me', requireAuth, getMeHandler);
usersRouter.patch('/me', requireAuth, asyncHandler(patchMeHandler));
usersRouter.post('/me/delete', requireAuth, asyncHandler(deleteMeHandler));
usersRouter.get('/me/export', requireAuth, asyncHandler(exportMeHandler));
usersRouter.get('/profile/:slug', asyncHandler(publicProfileHandler));
usersRouter.get('/community/recent', asyncHandler(recentCommunityProfilesHandler));
usersRouter.post('/session/:id/block', requireAuth, asyncHandler(blockPartnerHandler));
