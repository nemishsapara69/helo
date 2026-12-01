import type { NextFunction, Request, Response } from 'express';
import { verifyToken } from '../lib/jwt';
import { unauthorized } from '../lib/http-error';

export function requireAdmin(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(unauthorized('Admin authentication required.'));
    return;
  }
  const payload = verifyToken(header.slice(7), 'admin');
  if (!payload || payload.sub !== 'admin') {
    next(unauthorized('Admin session expired or invalid.'));
    return;
  }
  next();
}
