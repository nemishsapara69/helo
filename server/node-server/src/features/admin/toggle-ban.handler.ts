import type { Request, Response } from 'express';
import { notFound } from '../../lib/http-error';
import { findUserById } from '../users/users.repo';
import { setUserBanned } from '../users/users.repo.writes';
import { recordAudit } from './audit.repo';

export async function toggleBanHandler(req: Request, res: Response): Promise<void> {
  const id = String(req.params.id);
  const user = await findUserById(id);
  if (!user) throw notFound('User not found.');

  const banned = await setUserBanned(id, !user.banned);
  await recordAudit({
    actor: 'admin',
    action: banned ? 'user.ban' : 'user.unban',
    target: id,
  });
  res.json({ user: { id, display_name: user.display_name, banned } });
}
