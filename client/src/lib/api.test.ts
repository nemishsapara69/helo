import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  apiRequest,
  clearSession,
  fetchInterests,
  getAccessToken,
  saveSession,
  type UserProfile,
} from './api';

const user = {
  id: 'u1',
  slug: 'maya',
  display_name: 'Maya',
  email: 'maya@example.com',
} as unknown as UserProfile;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

function lastInit(index = -1): RequestInit {
  const call = fetchMock.mock.calls.at(index)!;
  return call[1] as RequestInit;
}

function header(index: number, name: string): string | null {
  return new Headers(lastInit(index).headers).get(name);
}

let fetchMock: ReturnType<typeof vi.fn>;

beforeEach(() => {
  clearSession();
  fetchMock = vi.fn();
  vi.stubGlobal('fetch', fetchMock);
});

afterEach(() => {
  vi.unstubAllGlobals();
  clearSession();
});

describe('apiRequest', () => {
  it('prefixes /api and sends credentials plus the bearer token', async () => {
    saveSession('token-1', user);
    fetchMock.mockResolvedValueOnce(json({ interests: ['Music'] }));

    const interests = await fetchInterests();

    expect(interests).toEqual(['Music']);
    expect(fetchMock.mock.calls[0]![0]).toBe('/api/interests');
    expect(header(0, 'Authorization')).toBe('Bearer token-1');
    expect(header(0, 'X-Requested-With')).toBe('XMLHttpRequest');
    expect(lastInit().credentials).toBe('include');
  });

  it('leaves an already-prefixed path alone', async () => {
    fetchMock.mockResolvedValueOnce(json({ ok: true }));

    await apiRequest('/api/users/me');

    expect(fetchMock.mock.calls[0]![0]).toBe('/api/users/me');
  });

  it('refreshes once on 401 and retries with the new token', async () => {
    saveSession('stale-token', user);
    fetchMock
      .mockResolvedValueOnce(json({ error: 'Session expired or invalid.' }, 401))
      .mockResolvedValueOnce(json({ accessToken: 'fresh-token', user }))
      .mockResolvedValueOnce(json({ user }));

    const result = await apiRequest<{ user: UserProfile }>('/users/me');

    expect(result).toEqual({ user });
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock.mock.calls[1]![0]).toBe('/api/auth/refresh');
    expect(header(2, 'Authorization')).toBe('Bearer fresh-token');
    expect(getAccessToken()).toBe('fresh-token');
  });

  it('surfaces the original error when the refresh also fails', async () => {
    saveSession('stale-token', user);
    fetchMock
      .mockResolvedValueOnce(json({ error: 'Session expired or invalid.' }, 401))
      .mockResolvedValueOnce(json({ error: 'nope' }, 500))
      .mockResolvedValueOnce(json({ error: 'Session expired or invalid.' }, 401));

    await expect(apiRequest('/users/me')).rejects.toThrow('Session expired or invalid.');
    expect(getAccessToken()).toBeNull();
  });

  it('throws the server error message for other failures', async () => {
    fetchMock.mockResolvedValueOnce(json({ error: 'Unknown interest.' }, 400));
    await expect(apiRequest('/users/me', { method: 'PATCH' })).rejects.toThrow('Unknown interest.');
  });

  it('falls back to a status message when the body is not JSON', async () => {
    fetchMock.mockResolvedValueOnce(new Response('boom', { status: 500 }));
    await expect(apiRequest('/users/me')).rejects.toThrow('Request failed (500)');
  });

  it('does not set a JSON content type for FormData bodies', async () => {
    const form = new FormData();
    fetchMock.mockResolvedValueOnce(json({ ok: true }));

    await apiRequest('/stories', { method: 'POST', body: form });

    expect(header(0, 'Content-Type')).toBeNull();
  });
});
