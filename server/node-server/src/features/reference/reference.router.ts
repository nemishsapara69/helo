import { Router } from 'express';
import { INTERESTS, LANGUAGES } from '@shared/constants';

export const referenceRouter = Router();

referenceRouter.get('/interests', (_req, res) => {
  res.json({ interests: INTERESTS });
});

referenceRouter.get('/languages', (_req, res) => {
  res.json({ languages: LANGUAGES });
});
