import { Router } from 'express';
import { turnCredentialsHandler } from './turn.handler';

export const mediaRouter = Router();

mediaRouter.get('/turn-credentials', turnCredentialsHandler);
