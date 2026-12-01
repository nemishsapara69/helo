import type { Request, Response } from 'express';
import { listStories } from './stories.repo';
import { toStoryDTO } from './stories.mapper';

export async function listStoriesHandler(req: Request, res: Response): Promise<void> {
  const rows = await listStories(Boolean(req.user));
  res.json({ stories: rows.map(toStoryDTO) });
}
