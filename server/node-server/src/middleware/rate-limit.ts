import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { HttpError } from '../lib/http-error';
import { env } from '../config/env';

interface Bucket {
  count: number;
  resetAt: number;
}

export interface RateLimitOptions {
  windowMs: number;
  max: number;
  key?: (req: Request) => string;
}

/**
 * In-process fixed-window limiter. Fine for a single API replica; swap the
 * store for Redis when scaling out (see docs/RUNBOOK.md).
 */
export function rateLimit(options: RateLimitOptions): RequestHandler {
  if (env.isTest) return (_req, _res, next) => next();

  const buckets = new Map<string, Bucket>();
  const keyOf = options.key ?? ((req: Request) => req.ip ?? 'unknown');

  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key);
    }
  }, 60_000);
  timer.unref();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = keyOf(req);
    const now = Date.now();
    const bucket = buckets.get(key);

    if (!bucket || bucket.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + options.windowMs });
      next();
      return;
    }
    if (bucket.count >= options.max) {
      res.setHeader('Retry-After', Math.ceil((bucket.resetAt - now) / 1000));
      next(new HttpError(429, 'Too many requests. Please slow down.', 'rate_limited'));
      return;
    }
    bucket.count += 1;
    next();
  };
}
