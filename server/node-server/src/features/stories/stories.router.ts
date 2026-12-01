import { Router } from 'express';
import { createStorySchema } from './stories.schemas';
import { asyncHandler } from '../../lib/async-handler';
import { attachUserIfPresent, requireAuth } from '../../middleware/auth';
import { validateBody } from '../../middleware/validate';
import { listStoriesHandler } from './list.handler';
import { createStoryHandler } from './create.handler';

export const storiesRouter = Router();

storiesRouter.get('/', asyncHandler(attachUserIfPresent), asyncHandler(listStoriesHandler));
storiesRouter.post('/', requireAuth, validateBody(createStorySchema), asyncHandler(createStoryHandler));
