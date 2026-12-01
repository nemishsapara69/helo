import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Server, Socket } from 'socket.io';
import {
  endSessionForSocket,
  leaveEverything,
  startSpeedRound,
} from '../../src/realtime/session/session.lifecycle';
import {
  createSession,
  getSession,
  resetSessions,
  sessionCount,
} from '../../src/realtime/session/session.store';
import { addToQueue, queueLength, resetQueue } from '../../src/realtime/matchmaking/queue';
import type { ActiveSession, QueueEntry } from '../../src/realtime/types';

function fakeSocket(id: string) {
  return { id, join: vi.fn(), leave: vi.fn(), emit: vi.fn() } as unknown as Socket;
}

function fakeIo() {
  const emit = vi.fn();
  const to = vi.fn(() => ({ emit }));
  return { io: { to, emit } as unknown as Server, emit, to };
}

function entry(socketId: string): QueueEntry {
  return {
    socket: fakeSocket(socketId),
    socketId,
    userId: `user-${socketId}`,
    displayName: socketId,
    age: 25,
    country: 'India',
    gender: 'non-binary',
    genderFilter: 'everyone',
    countryFilter: 'Anywhere',
    mode: 'just_chat',
    callMode: 'text',
    language: 'en',
    interests: [],
    autoTranslate: true,
    trustScore: 95,
    avatar: '',
    blockedIds: [],
  };
}

function session(id: string, socketIds: string[]): ActiveSession {
  return {
    id,
    mode: 'just_chat',
    callMode: 'text',
    users: socketIds.map(entry),
  };
}

describe('session lifecycle', () => {
  beforeEach(() => {
    resetQueue();
    resetSessions();
  });

  afterEach(() => {
    resetSessions();
  });

  it('notifies the partner and deletes the session', () => {
    const alpha = fakeSocket('a');
    const beta = fakeSocket('b');
    const { io } = fakeIo();
    const active = session('sess-1', ['a', 'b']);
    active.users[0]!.socket = alpha;
    active.users[1]!.socket = beta;
    createSession(active);

    endSessionForSocket(io, 'a', 'skipped');

    expect(beta.emit).toHaveBeenCalledWith('partner-left', {
      session_id: 'sess-1',
      reason: 'skipped',
    });
    expect(alpha.emit).not.toHaveBeenCalled();
    expect(sessionCount()).toBe(0);
  });

  it('ignores a socket that is not in a session', () => {
    const { io } = fakeIo();
    expect(() => endSessionForSocket(io, 'nobody')).not.toThrow();
    expect(sessionCount()).toBe(0);
  });

  it('removes a queued socket on leave', () => {
    const { io } = fakeIo();
    addToQueue(entry('q1'));
    addToQueue(entry('q2'));

    leaveEverything(io, 'q1', 'disconnected');

    expect(queueLength()).toBe(1);
  });
});

describe('speed round timer', () => {
  beforeEach(() => {
    resetSessions();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetSessions();
  });

  it('does nothing for a mode that has no round timer', () => {
    const { io, emit } = fakeIo();
    createSession(session('sess-chat', ['a', 'b']));

    startSpeedRound(io, 'sess-chat', 'just_chat');

    expect(emit).not.toHaveBeenCalled();
    expect(getSession('sess-chat')?.timer).toBeUndefined();
  });

  it('counts down from 60 and ends the round', () => {
    const { io, emit, to } = fakeIo();
    createSession(session('sess-speed', ['a', 'b']));

    startSpeedRound(io, 'sess-speed', 'speed_round');

    expect(to).toHaveBeenCalledWith('sess-speed');
    expect(emit).toHaveBeenNthCalledWith(1, 'speed-round-tick', { remaining: 60 });
    expect(getSession('sess-speed')?.timer).toBeDefined();

    vi.advanceTimersByTime(1000);
    expect(emit).toHaveBeenNthCalledWith(2, 'speed-round-tick', { remaining: 59 });

    vi.advanceTimersByTime(59_000);
    expect(emit).toHaveBeenLastCalledWith('speed-round-ended', { session_id: 'sess-speed' });
  });
});
