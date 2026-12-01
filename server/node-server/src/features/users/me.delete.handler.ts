import type { Request, Response } from 'express';
import { clearRefreshCookie } from '../../lib/cookies';
import { softDeleteUser } from './users.repo.writes';

export async function deleteMeHandler(req: Request, res: Response): Promise<void> {
  await softDeleteUser(req.user!.id);
  clearRefreshCookie(res);
  res.json({ ok: true });
}
