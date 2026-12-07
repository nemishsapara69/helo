import type { RequestHandler } from 'express';
import { forbidden, unauthorized } from '../../lib/http-error';
import { hasIdentityPermission } from './permissions';

export function requireIdentityPermission(permission: string): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) return next(unauthorized());
    hasIdentityPermission(req.user.id, permission)
      .then((allowed) => next(allowed ? undefined : forbidden('Permission denied.')))
      .catch(next);
  };
}
