import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Request, Response } from 'express';
import {
  clearRefreshCookie,
  isSameOriginOrXhr,
  parseCookies,
  readRefreshCookie,
  setRefreshCookie,
} from '../../src/lib/cookies';

function requestWith(cookie?: string): Request {
  return { headers: cookie ? { cookie } : {} } as unknown as Request;
}

function responseSpy() {
  const append = vi.fn();
  return { res: { append } as unknown as Response, append };
}

const originalNodeEnv = process.env.NODE_ENV;

afterEach(() => {
  process.env.NODE_ENV = originalNodeEnv;
});

describe('parseCookies', () => {
  it('parses multiple cookies and decodes values', () => {
    const cookies = parseCookies(requestWith('a=1; helo_refresh=abc%3Ddef; empty='));
    expect(cookies.a).toBe('1');
    expect(cookies.helo_refresh).toBe('abc=def');
    expect(cookies.empty).toBe('');
  });

  it('skips malformed pairs and survives bad percent-encoding', () => {
    const cookies = parseCookies(requestWith('novalue; broken=%E0%A4%A; good=yes'));
    expect(cookies.novalue).toBeUndefined();
    expect(cookies.broken).toBe('%E0%A4%A');
    expect(cookies.good).toBe('yes');
  });

  it('reads the refresh cookie by name', () => {
    expect(readRefreshCookie(requestWith('helo_refresh=token123'))).toBe('token123');
    expect(readRefreshCookie(requestWith('other=1'))).toBeUndefined();
  });
});

describe('refresh cookie attributes', () => {
  it('sets an HttpOnly, same-site cookie outside production', () => {
    process.env.NODE_ENV = 'test';
    const { res, append } = responseSpy();
    setRefreshCookie(res, 'token value');

    const header = append.mock.calls[0]![1] as string;
    expect(header).toContain('helo_refresh=token%20value');
    expect(header).toContain('HttpOnly');
    expect(header).toContain('SameSite=Lax');
    expect(header).toContain('Path=/');
    expect(header).not.toContain('Secure');
  });

  it('adds Secure in production and expires on clear', () => {
    process.env.NODE_ENV = 'production';
    const { res, append } = responseSpy();
    setRefreshCookie(res, 'token');
    clearRefreshCookie(res);

    const setHeader = append.mock.calls[0]![1] as string;
    const clearHeader = append.mock.calls[1]![1] as string;
    expect(setHeader).toContain('Secure');
    expect(clearHeader).toContain('Max-Age=0');
    expect(clearHeader).toContain('Secure');
  });
});

describe('isSameOriginOrXhr', () => {
  function req(headers: Record<string, string>): Request {
    return { headers } as unknown as Request;
  }

  it('accepts the app XHR header', () => {
    expect(isSameOriginOrXhr(req({ 'x-requested-with': 'XMLHttpRequest' }))).toBe(true);
  });

  it('accepts a matching origin', () => {
    expect(isSameOriginOrXhr(req({ origin: 'https://helo.example', host: 'helo.example' }))).toBe(
      true
    );
  });

  it('rejects a cross-origin request', () => {
    expect(isSameOriginOrXhr(req({ origin: 'https://evil.example', host: 'helo.example' }))).toBe(
      false
    );
  });

  it('rejects when either header is missing', () => {
    expect(isSameOriginOrXhr(req({}))).toBe(false);
    expect(isSameOriginOrXhr(req({ origin: 'https://helo.example' }))).toBe(false);
  });
});
