import type { Request, Response } from 'express';
import { clearRefreshCookie, isSameOriginOrXhr, readRefreshCookie } from '../../lib/cookies';
import { verifyToken } from '../../lib/jwt';
import { forbidden, unauthorized } from '../../lib/http-error';
import { findUserById } from '../users/users.repo';
import { toUserDTO } from '../users/users.mapper';
import { signToken, TOKEN_TTL } from '../../lib/jwt';

export async function refreshHandler(req: Request, res: Response): Promise<void> {
  if (!isSameOriginOrXhr(req)) throw forbidden('Cross-origin refresh rejected.');

  const token = readRefreshCookie(req);
  if (!token) throw unauthorized('No active session.');

  const payload = verifyToken(token, 'refresh');
  if (!payload) {
    clearRefreshCookie(res);
    throw unauthorized('Session expired.');
  }

  const user = await findUserById(payload.sub);
  if (!user || user.banned || !user.email_verified_at || user.account_status !== 'ACTIVE') {
    clearRefreshCookie(res);
    throw unauthorized('Account unavailable.');
  }

  res.json({
    accessToken: signToken({ sub: user.id, type: 'access' }, TOKEN_TTL.access),
    user: toUserDTO(user),
  });
}
