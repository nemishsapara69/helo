import type { Request, Response } from 'express';
import { generateIcebreaker } from './ai.service';

export async function icebreakerHandler(req: Request, res: Response): Promise<void> {
  const { mode, shared_interests } = req.body as {
    mode?: string;
    shared_interests?: string[];
  };
  const icebreaker = await generateIcebreaker(mode ?? 'just_chat', (shared_interests ?? []).slice(0, 5));
  res.json({ icebreaker });
}
