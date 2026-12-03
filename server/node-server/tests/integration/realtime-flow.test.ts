import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { createServer, type Server as HttpServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Express } from 'express';
import type { Server as IoServer } from 'socket.io';
import { io as connect, type Socket as ClientSocket } from 'socket.io-client';
import request from 'supertest';
import { createApp } from '../../src/app';
import { createRealtime } from '../../src/realtime/io';
import { resetQueue } from '../../src/realtime/matchmaking/queue';
import { resetSessions } from '../../src/realtime/session/session.store';
import { pool } from '../../src/db/pool';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import { signup } from '../helpers/app';

let httpServer: HttpServer;
let io: IoServer;
let app: Express;
let url: string;
const clients: ClientSocket[] = [];

function openClient(): ClientSocket {
  const socket = connect(url, { transports: ['websocket'], forceNew: true });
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

async function joinAndWait(socket: ClientSocket, payload: Record<string, unknown>): Promise<void> {
  const searching = once<{ status: string }>(socket, 'queue-status');
  socket.emit('join-queue', payload);
  expect((await searching).status).toBe('searching');
}

async function matchPair(a: ClientSocket, b: ClientSocket, text = true): Promise<string> {
  const alpha = await signup(app, { display_name: 'Alpha' });
  const beta = await signup(app, { display_name: 'Beta' });
  await joinAndWait(a, { token: alpha.token, mode: 'just_chat', callMode: 'text' });
  const forA = once<{ session_id: string }>(a, 'matched');
  const forB = once<{ session_id: string }>(b, 'matched');
  b.emit('join-queue', { token: beta.token, mode: 'just_chat', callMode: text ? 'text' : 'video' });
  const [matchA, matchB] = await Promise.all([forA, forB]);
  expect(matchA.session_id).toBe(matchB.session_id);
  return beta.token;
}

beforeAll(async () => {
  await migrateUp();
  app = createApp();
  httpServer = createServer(app);
  io = createRealtime(httpServer);
  await new Promise<void>((resolve) => httpServer.listen(0, '127.0.0.1', resolve));
  url = `http://127.0.0.1:${(httpServer.address() as AddressInfo).port}`;
});

beforeEach(async () => {
  await truncateAll();
});

afterEach(() => {
  for (const client of clients.splice(0)) client.close();
  resetQueue();
  resetSessions();
});

afterAll(async () => {
  io.close();
  await new Promise<void>((resolve) => httpServer.close(() => resolve()));
  await closeDatabase();
});

describe('WebRTC signaling relay', () => {
  it('relays offer, answer, and ICE candidates between matched peers', async () => {
    const alpha = openClient();
    const beta = openClient();
    await Promise.all([once(alpha, 'connect'), once(beta, 'connect')]);
    await matchPair(alpha, beta);

    const offerAtBeta = once<{ sdp: unknown }>(beta, 'offer');
    alpha.emit('offer', { sdp: { type: 'offer', sdp: 'v=0\r\n' } });
    expect((await offerAtBeta).sdp).toEqual({ type: 'offer', sdp: 'v=0\r\n' });

    const answerAtAlpha = once<{ sdp: unknown }>(alpha, 'answer');
    beta.emit('answer', { sdp: { type: 'answer', sdp: 'v=0\r\n' } });
    expect((await answerAtAlpha).sdp).toEqual({ type: 'answer', sdp: 'v=0\r\n' });

    const candidateAtAlpha = once<{ candidate: unknown }>(alpha, 'ice-candidate');
    beta.emit('ice-candidate', { candidate: { candidate: 'candidate:1', sdpMid: '0' } });
    expect((await candidateAtAlpha).candidate).toEqual({ candidate: 'candidate:1', sdpMid: '0' });
  });

  it('drops signaling from a socket that is not in a session', async () => {
    const solo = openClient();
    await once(solo, 'connect');

    solo.emit('offer', { sdp: { type: 'offer', sdp: 'ignored' } });
    solo.emit('answer', { sdp: { type: 'answer', sdp: 'ignored' } });
    solo.emit('ice-candidate', { candidate: { candidate: 'ignored' } });

    const account = await signup(app, { display_name: 'Solo' });
    await joinAndWait(solo, { token: account.token, mode: 'just_chat', callMode: 'text' });
  });
});

describe('in-session controls', () => {
  it.skipIf(Boolean(process.env.GEMINI_API_KEY))('emits icebreaker-error when AI is unconfigured', async () => {
    const alpha = openClient();
    const beta = openClient();
    await Promise.all([once(alpha, 'connect'), once(beta, 'connect')]);
    await matchPair(alpha, beta);

    const failed = once<{ error: string }>(beta, 'icebreaker-error');
    beta.emit('get-icebreaker');
    expect((await failed).error).toMatch(/GEMINI_API_KEY/);
  });

  it('ends the session with reason "skipped" when a peer taps next', async () => {
    const alpha = openClient();
    const beta = openClient();
    await Promise.all([once(alpha, 'connect'), once(beta, 'connect')]);
    const betaToken = await matchPair(alpha, beta);

    const left = once<{ reason: string }>(alpha, 'partner-left');
    beta.emit('next');
    expect((await left).reason).toBe('skipped');

    await joinAndWait(beta, { token: betaToken, mode: 'just_chat', callMode: 'text' });
  });

  it('ignores messages longer than 2000 characters', async () => {
    const alpha = openClient();
    const beta = openClient();
    await Promise.all([once(alpha, 'connect'), once(beta, 'connect')]);
    await matchPair(alpha, beta);

    let received = 0;
    beta.on('receive-message', () => {
      received += 1;
    });
    alpha.emit('send-message', { text: 'x'.repeat(2001) });
    await new Promise((resolve) => setTimeout(resolve, 250));
    expect(received).toBe(0);
  });
});

describe('authenticated matchmaking', () => {
  it('refuses a banned member with a queue error', async () => {
    const banned = await signup(app, { display_name: 'Banned Member' });
    await pool.query('UPDATE users SET banned = true WHERE id = $1', [banned.user.id]);

    const socket = openClient();
    await once(socket, 'connect');
    const error = once<{ error: string }>(socket, 'queue-error');
    socket.emit('join-queue', { token: banned.token, mode: 'just_chat', callMode: 'text' });

    expect((await error).error).toMatch(/suspended/i);
  });

  it('persists a block and prevents that pair from matching again', async () => {
    const alphaUser = await signup(app, { display_name: 'Block Alice' });
    const betaUser = await signup(app, { display_name: 'Block Bob' });
    const alpha = openClient();
    const beta = openClient();
    await Promise.all([once(alpha, 'connect'), once(beta, 'connect')]);

    await joinAndWait(alpha, {
      token: alphaUser.token,
      mode: 'just_chat',
      callMode: 'text',
    });
    const forAlpha = once<{ session_id: string }>(alpha, 'matched');
    const forBeta = once<{ session_id: string }>(beta, 'matched');
    beta.emit('join-queue', { token: betaUser.token, mode: 'just_chat', callMode: 'text' });
    const [match] = await Promise.all([forAlpha, forBeta]);

    const blocked = await request(url)
      .post(`/api/users/session/${match.session_id}/block`)
      .set('Authorization', `Bearer ${alphaUser.token}`);
    expect(blocked.status).toBe(200);

    const stored = await pool.query(
      'SELECT 1 FROM blocks WHERE blocker_id = $1 AND blocked_id = $2',
      [alphaUser.user.id, betaUser.user.id]
    );
    expect(stored.rowCount).toBe(1);

    const left = once(alpha, 'partner-left');
    beta.emit('leave-session');
    await left;

    await joinAndWait(beta, { token: betaUser.token, mode: 'just_chat', callMode: 'text' });
    await joinAndWait(alpha, { token: alphaUser.token, mode: 'just_chat', callMode: 'text' });
  });
});
