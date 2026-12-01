import type { Request, Response } from 'express';
import { clearRefreshCookie, isSameOriginOrXhr } from '../../lib/cookies';
import { forbidden } from '../../lib/http-error';

export function logoutHandler(req: Request, res: Response): void {
  if (!isSameOriginOrXhr(req)) throw forbidden('Cross-origin logout rejected.');
  clearRefreshCookie(res);
  res.json({ ok: true });
}
