import type { NextFunction, Request, Response } from 'express';
import { HttpError } from '../lib/http-error';
import { logger } from '../lib/logger';

export function notFoundHandler(req: Request, res: Response): void {
  if (req.path.startsWith('/api') || req.path.startsWith('/health')) {
    res.status(404).json({ error: 'Endpoint not found.' });
    return;
  }
  res.status(404).send('Not found');
}

export function errorHandler(
  error: unknown,
  req: Request,
  res: Response,
  _next: NextFunction
): void {
  const status = error instanceof HttpError ? error.status : 500;
  const message =
    error instanceof HttpError ? error.message : 'Something went wrong. Please try again.';

  if (status >= 500) {
    logger.error('request failed', {
      method: req.method,
      path: req.path,
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
    });
  }

  if (res.headersSent) return;
  res.status(status).json({ error: message });
}
