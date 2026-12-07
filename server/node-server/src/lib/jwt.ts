import crypto from 'node:crypto';
import { env } from '../config/env';

export type TokenType = 'access' | 'refresh' | 'admin' | 'email_verification';

export interface TokenPayload {
  sub: string;
  type: TokenType;
  exp: number;
}

export const TOKEN_TTL = {
  access: 60 * 60,
  refresh: 7 * 24 * 60 * 60,
  admin: 4 * 60 * 60,
} as const;

export function signToken(payload: Omit<TokenPayload, 'exp'>, ttlSeconds: number): string {
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSeconds })
  ).toString('base64url');
  const signature = crypto
    .createHmac('sha256', env.JWT_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${signature}`;
}

function timingSafeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

export function verifyToken(token: string, expectedType: TokenType): TokenPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const [header, body, signature] = parts as [string, string, string];
    const expected = crypto
      .createHmac('sha256', env.JWT_SECRET)
      .update(`${header}.${body}`)
      .digest('base64url');
    if (!timingSafeEqual(signature, expected)) return null;

    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (decoded.type !== expectedType) return null;
    if (typeof decoded.exp !== 'number' || decoded.exp < Math.floor(Date.now() / 1000)) return null;
    return decoded;
  } catch {
    return null;
  }
}
