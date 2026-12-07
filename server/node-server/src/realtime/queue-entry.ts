import type { Socket } from 'socket.io';
import { CONVERSATION_MODES, LANGUAGES } from '@shared/constants';
import { verifyToken } from '../lib/jwt';
import { ageFromDob, dateOnly } from '../lib/dates';
import { findUserById, listBlockedIds } from '../features/users/users.repo';
import type { UserRow } from '../features/users/users.types';
import type { JoinQueuePayload, QueueEntry } from './types';

export async function resolveSocketUser(token?: string): Promise<UserRow | null> {
  if (!token) return null;
  const payload = verifyToken(token, 'access');
  const user = payload ? await findUserById(payload.sub) : null;
  return user?.email_verified_at && user.account_status === 'ACTIVE' ? user : null;
}

function pickGender(value: unknown, fallback: QueueEntry['gender']): QueueEntry['gender'] {
  return value === 'male' || value === 'female' || value === 'non-binary' ? value : fallback;
}

export async function buildQueueEntry(
  socket: Socket,
  payload: JoinQueuePayload,
  user: UserRow | null
): Promise<QueueEntry> {
  const interests = Array.isArray(payload.interests)
    ? payload.interests.filter((i): i is string => typeof i === 'string').slice(0, 5)
    : user?.interests ?? [];

  const countryFilter =
    typeof payload.countryFilter === 'string' && payload.countryFilter
      ? payload.countryFilter
      : 'Anywhere';

  return {
    socket,
    socketId: socket.id,
    userId: user?.id ?? `guest-${socket.id.slice(0, 6)}`,
    displayName: user?.display_name ?? payload.displayName?.trim().slice(0, 32) ?? `Guest ${socket.id.slice(0, 4).toUpperCase()}`,
    age: user ? ageFromDob(dateOnly(user.dob)) : 22,
    country: user?.country ?? payload.country ?? 'United States',
    gender: user ? user.gender : pickGender(payload.gender, 'non-binary'),
    genderFilter:
      payload.genderFilter === 'male' || payload.genderFilter === 'female'
        ? payload.genderFilter
        : 'everyone',
    countryFilter,
    mode:
      typeof payload.mode === 'string' && CONVERSATION_MODES.some((m) => m.id === payload.mode)
        ? payload.mode
        : 'just_chat',
    callMode: payload.callMode === 'audio' || payload.callMode === 'text' ? payload.callMode : 'video',
    language:
      typeof payload.language === 'string' && LANGUAGES.some((l) => l.code === payload.language)
        ? payload.language
        : user?.language ?? 'en',
    interests,
    autoTranslate: payload.autoTranslate ?? true,
    trustScore: user?.trust_score ?? 94,
    avatar: user?.avatar ?? '',
    blockedIds: user ? await listBlockedIds(user.id) : [],
  };
}
