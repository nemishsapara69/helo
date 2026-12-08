import { beforeEach, describe, expect, it } from 'vitest';
import type { Socket } from 'socket.io';
import { areCompatible } from '../../src/realtime/matchmaking/compatibility';
import { negotiateCallMode, scorePair } from '../../src/realtime/matchmaking/scoring';
import { addToQueue, findBestMatch, queueLength, resetQueue } from '../../src/realtime/matchmaking/queue';
import type { QueueEntry } from '../../src/realtime/types';

function entry(overrides: Partial<QueueEntry> = {}): QueueEntry {
  return {
    socket: {} as Socket,
    socketId: 'socket-1',
    userId: 'user-1',
    displayName: 'Tester',
    age: 25,
    country: 'India',
    gender: 'male',
    genderFilter: 'everyone',
    countryFilter: 'Anywhere',
    mode: 'just_chat',
    callMode: 'video',
    language: 'en',
    interests: ['Music'],
    autoTranslate: true,
    trustScore: 95,
    avatar: '',
    blockedIds: [],
    ...overrides,
  };
}

describe('matchmaking compatibility', () => {
  it('matches same mode with no filters', () => {
    expect(areCompatible(entry(), entry({ socketId: 'socket-2', userId: 'user-2' }))).toBe(true);
  });

  it('never matches a socket with itself', () => {
    expect(areCompatible(entry(), entry())).toBe(false);
  });

  it('does not match two tabs belonging to the same user', () => {
    expect(areCompatible(entry(), entry({ socketId: 'other-tab' }))).toBe(false);
  });

  it('enforces mode, gender, and country filters', () => {
    const a = entry({ genderFilter: 'female' });
    expect(areCompatible(a, entry({ socketId: 's2', gender: 'male' }))).toBe(false);
    expect(areCompatible(a, entry({ socketId: 's2', userId: 'user-2', gender: 'female' }))).toBe(true);
    expect(areCompatible(entry({ countryFilter: 'Japan' }), entry({ socketId: 's2' }))).toBe(false);
    expect(areCompatible(entry(), entry({ socketId: 's2', mode: 'deep_talks' }))).toBe(false);
  });

  it('honours blocks in both directions', () => {
    const a = entry({ blockedIds: ['user-2'] });
    expect(areCompatible(a, entry({ socketId: 's2', userId: 'user-2' }))).toBe(false);
    const b = entry({ socketId: 's2', userId: 'user-2', blockedIds: ['user-1'] });
    expect(areCompatible(entry(), b)).toBe(false);
  });
});

describe('matchmaking scoring', () => {
  it('prefers shared interests', () => {
    const base = entry();
    const shared = entry({ socketId: 's2', interests: ['Music', 'Travel'] });
    const unshared = entry({ socketId: 's3', interests: ['Chess'] });
    expect(scorePair(base, shared)).toBeGreaterThan(scorePair(base, unshared));
  });

  it('negotiates the most restrictive call mode', () => {
    expect(negotiateCallMode(entry({ callMode: 'video' }), entry({ callMode: 'text' }))).toBe('text');
    expect(negotiateCallMode(entry({ callMode: 'video' }), entry({ callMode: 'audio' }))).toBe('audio');
    expect(negotiateCallMode(entry({ callMode: 'video' }), entry({ callMode: 'video' }))).toBe('video');
  });
});

describe('matchmaking queue', () => {
  beforeEach(() => resetQueue());

  it('returns the highest scoring compatible waiter and removes it', () => {
    addToQueue(entry({ socketId: 's2', userId: 'user-2', interests: ['Music', 'Travel'] }));
    addToQueue(entry({ socketId: 's3', userId: 'user-3', interests: ['Chess'] }));
    const before = queueLength();
    const match = findBestMatch(entry({ socketId: 's1', interests: ['Music'] }));
    expect(match?.entry.socketId).toBe('s2');
    expect(queueLength()).toBe(before - 1);
  });

  it('returns null when nothing is compatible', () => {
    addToQueue(entry({ socketId: 's2', mode: 'deep_talks' }));
    expect(findBestMatch(entry({ mode: 'just_chat' }))).toBeNull();
  });
});
