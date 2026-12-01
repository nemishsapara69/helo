import type { Request, Response } from 'express';
import { findStoriesByAuthorName } from '../stories/stories.repo';
import { toUserDTO } from './users.mapper';

export async function exportMeHandler(req: Request, res: Response): Promise<void> {
  const user = req.user!;
  const stories = await findStoriesByAuthorName(user.display_name);
  res.setHeader('Content-Disposition', `attachment; filename="helo-data-${user.slug}.json"`);
  res.json({
    exported_at: new Date().toISOString(),
    account: toUserDTO(user),
    stories,
  });
}
