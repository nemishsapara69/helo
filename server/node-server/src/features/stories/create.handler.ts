import type { Request, Response } from 'express';
import { createStory } from './stories.service';
import { toStoryDTO } from './stories.mapper';

export async function createStoryHandler(req: Request, res: Response): Promise<void> {
  const story = await createStory(req.user!, req.body);
  res.status(201).json({ story: toStoryDTO(story) });
}
