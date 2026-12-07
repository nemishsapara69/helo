import type { Request, Response } from 'express';
import { setRefreshCookie } from '../../lib/cookies';
import { authenticate, issueSession } from './auth.service';
import { toUserDTO } from '../users/users.mapper';
import { beginEmailVerification } from './verification.handlers';

export async function loginHandler(req: Request, res: Response): Promise<void> {
  const { email, password } = req.body as { email: string; password: string };
  const user = await authenticate(email, password);
  if (!user.email_verified_at) {
    res.status(202).json(await beginEmailVerification(user));
    return;
  }
  const { accessToken, refreshToken } = issueSession(user.id);
  setRefreshCookie(res, refreshToken);
  res.json({ accessToken, user: toUserDTO(user) });
}
