import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { createServer, type Server as HttpServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Server as IoServer } from 'socket.io';
import { io as connect, type Socket as ClientSocket } from 'socket.io-client';
import { createApp } from '../../src/app';
import { createRealtime } from '../../src/realtime/io';
import { signToken } from '../../src/lib/jwt';

vi.mock('../../src/features/users/users.repo', async (importOriginal) => ({
  ...await importOriginal<typeof import('../../src/features/users/users.repo')>(),
  findUserById: async (id: string) => ({
    id, display_name: id, country: 'US', gender: 'non-binary', dob: '1995-01-01',
    interests: [], language: 'en', trust_score: 94, avatar: '', banned: false,
    email_verified_at: new Date(), account_status: 'ACTIVE',
  }),
  listBlockedIds: async () => [],
}));

let httpServer: HttpServer;
let io: IoServer;
let url: string;
const clients: ClientSocket[] = [];

function openClient(userId?: string): ClientSocket {
  const token = userId ? signToken({ sub: userId, type: 'access' }, 60) : undefined;
  const socket = connect(url, { transports: ['websocket'], forceNew: true, auth: { token } });
  clients.push(socket);
  return socket;
}

function once<T = unknown>(socket: ClientSocket, event: string, timeoutMs = 8000): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`timed out waiting for ${event}`)), timeoutMs);
    socket.once(event, (payload: T) => {
      clearTimeout(timer);
      resolve(payload);
    });
  });
}

beforeAll(async () => {
  const app = createApp();
  httpServer = createServer(app);
  io = createRealtime(httpServer);
  await new Promise<void>((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${(httpServer.address() as AddressInfo).port}`;
});

afterAll(async () => {
  for (const client of clients) client.close();
  io.close();
  await new Promise<void>((resolve) => httpServer.close(() => resolve()));
});

describe('socket matchmaking', () => {
  it('rejects an unauthenticated matchmaking request', async () => {
    const guest = openClient();
    await once(guest, 'connect');
    const error = once(guest, 'queue-error');
    guest.emit('join-queue', { callMode: 'video' });
    expect(await error).toEqual({ error: 'Log in to start matching.' });
  });

  it('matches two signed-in users and relays messages', async () => {
    const alice = openClient('Alice');
    const bob = openClient('Bob');
    await Promise.all([once(alice, 'connect'), once(bob, 'connect')]);

    const aliceSearching = once<{ status: string }>(alice, 'queue-status');
    alice.emit('join-queue', { displayName: 'Alice', mode: 'just_chat', callMode: 'text' });
    expect((await aliceSearching).status).toBe('searching');

    const aliceMatched = once<{ session_id: string; is_initiator: boolean; call_mode: string }>(
      alice,
      'matched'
    );
    const bobMatched = once<{ session_id: string; is_initiator: boolean; call_mode: string }>(
      bob,
      'matched'
    );
    bob.emit('join-queue', { displayName: 'Bob', mode: 'just_chat', callMode: 'text' });

    const [matchForAlice, matchForBob] = await Promise.all([aliceMatched, bobMatched]);
    expect(matchForAlice.session_id).toBe(matchForBob.session_id);
    expect(matchForAlice.is_initiator).toBe(true);
    expect(matchForBob.is_initiator).toBe(false);
    expect(matchForAlice.call_mode).toBe('text');

    const bobReceives = once<{ sender: string; text: string; senderName: string }>(
      bob,
      'receive-message'
    );
    alice.emit('send-message', { text: 'hello from alice' });
    const message = await bobReceives;
    expect(message.sender).toBe('partner');
    expect(message.text).toBe('hello from alice');
    expect(message.senderName).toBe('Alice');

    const aliceTyping = once<{ isTyping: boolean }>(alice, 'typing');
    bob.emit('typing', { isTyping: true });
    expect((await aliceTyping).isTyping).toBe(true);

    const aliceNotified = once<{ reason: string }>(alice, 'partner-left');
    bob.emit('leave-session');
    expect((await aliceNotified).reason).toBe('ended');
  });

  it('does not match incompatible modes', async () => {
    const carol = openClient('Carol');
    const dave = openClient('Dave');
    await Promise.all([once(carol, 'connect'), once(dave, 'connect')]);

    const carolSearching = once(carol, 'queue-status');
    carol.emit('join-queue', { displayName: 'Carol', mode: 'just_chat', callMode: 'text' });
    await carolSearching;

    const daveSearching = once<{ status: string }>(dave, 'queue-status');
    dave.emit('join-queue', { displayName: 'Dave', mode: 'deep_talks', callMode: 'text' });
    expect((await daveSearching).status).toBe('searching');

    carol.emit('leave-session');
    dave.emit('leave-session');
  });

  it('reports queue and online counts', async () => {
    const eve = openClient();
    const counts = once<{ online: number; searching: number }>(eve, 'online-count');
    await once(eve, 'connect');
    expect((await counts).online).toBeGreaterThanOrEqual(1);
    eve.close();
  });
});
