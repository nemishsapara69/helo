import { describe, expect, it } from 'vitest';
import { signToken, verifyToken } from '../../src/lib/jwt';

describe('jwt', () => {
  it('round-trips an access token', () => {
    const token = signToken({ sub: 'user-1', type: 'access' }, 60);
    const payload = verifyToken(token, 'access');
    expect(payload?.sub).toBe('user-1');
    expect(payload?.type).toBe('access');
  });

  it('rejects a token used as the wrong type', () => {
    const token = signToken({ sub: 'user-1', type: 'refresh' }, 60);
    expect(verifyToken(token, 'access')).toBeNull();
  });

  it('rejects a tampered signature', () => {
    const token = signToken({ sub: 'user-1', type: 'access' }, 60);
    const [header, body, signature] = token.split('.');
    expect(verifyToken(`${header}.${body}.${signature?.slice(0, -1)}X`, 'access')).toBeNull();
  });

  it('rejects an expired token', () => {
    const token = signToken({ sub: 'user-1', type: 'access' }, -1);
    expect(verifyToken(token, 'access')).toBeNull();
  });

  it('rejects malformed input', () => {
    expect(verifyToken('not-a-jwt', 'access')).toBeNull();
    expect(verifyToken('a.b', 'access')).toBeNull();
  });
});
