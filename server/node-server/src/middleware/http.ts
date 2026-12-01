import type { NextFunction, Request, Response } from 'express';
import { env } from '../config/env';
import { logger } from '../lib/logger';

const HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'DENY',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(self), microphone=(self), geolocation=()',
  'Cross-Origin-Opener-Policy': 'same-origin',
};

export function securityHeaders(_req: Request, res: Response, next: NextFunction): void {
  for (const [key, value] of Object.entries(HEADERS)) res.setHeader(key, value);
  if (env.isProduction) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }
  next();
}

export function cors(_req: Request, res: Response, next: NextFunction): void {
  if (env.corsOrigins.length > 0) {
    res.setHeader('Access-Control-Allow-Origin', env.corsOrigins.join(', '));
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Requested-With');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, PUT, DELETE, OPTIONS');
    res.setHeader('Vary', 'Origin');
  }
  next();
}

export function requestLogger(req: Request, res: Response, next: NextFunction): void {
  const started = process.hrtime.bigint();
  res.on('finish', () => {
    if (!env.isTest) {
      const ms = Number(process.hrtime.bigint() - started) / 1e6;
      logger.info('http request', {
        method: req.method,
        path: req.originalUrl.replace(/([?&](?:access_key|logs_access_key)=)[^&]*/gi, '$1[redacted]'),
        status: res.statusCode,
        duration_ms: Math.round(ms),
      });
    }
  });
  next();
}
