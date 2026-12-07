import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../lib/jwt';
import { findUserById } from '../features/users/users.repo';
import { forbidden, unauthorized } from '../lib/http-error';

export async function requireAuth(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(unauthorized());
    return;
  }
  const payload = verifyToken(header.slice(7), 'access');
  if (!payload) {
    next(unauthorized('Session expired or invalid.'));
    return;
  }
  const user = await findUserById(payload.sub);
  if (!user || !user.email_verified_at || user.account_status !== 'ACTIVE') {
    next(unauthorized('Account not found.'));
    return;
  }
  if (user.banned) {
    next(forbidden('This account has been suspended for safety violations.'));
    return;
  }
  req.user = user;
  next();
}

/** Optional auth: attaches the user when a valid bearer token is present. */
export async function attachUserIfPresent(req: Request, _res: Response, next: NextFunction): Promise<void> {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next();
    return;
  }
  const payload = verifyToken(header.slice(7), 'access');
  if (payload) {
    const user = await findUserById(payload.sub);
    if (user?.email_verified_at && user.account_status === 'ACTIVE' && !user.banned) req.user = user;
  }
  next();
}
