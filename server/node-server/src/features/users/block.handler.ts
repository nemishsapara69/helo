import type { Request, Response } from 'express';
import { getSession } from '../../realtime/session/session.store';
import { blockUser } from './users.repo.writes';

export async function blockPartnerHandler(req: Request, res: Response): Promise<void> {
  const sessionId = String(req.params.id ?? '');
  const session = getSession(sessionId);
  const me = req.user!;

  if (session) {
    const partner = session.users.find((u) => u.userId !== me.id);
    if (partner && !partner.userId.startsWith('guest-')) {
      await blockUser(me.id, partner.userId);
    }
  }

  res.json({ ok: true, blockedSession: sessionId });
}
