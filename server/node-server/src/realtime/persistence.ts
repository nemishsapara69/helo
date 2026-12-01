import crypto from 'node:crypto';
import { env } from '../config/env';
import { getMongoRepository } from '../db/mongo';
import { logger } from '../lib/logger';
import type { ActiveSession } from './types';

/** Optional match history. Off unless CHAT_PERSISTENCE=true. */
export function persistMatchStart(session: ActiveSession): void {
  if (!env.CHAT_PERSISTENCE) return;
  getMongoRepository().then((repo) => repo.insertSession({
    sessionId: session.id, mode: session.mode, callMode: session.callMode, startedAt: new Date(),
  })).catch((error) => logger.warn('match history insert failed', { error: (error as Error).message }));
}

export function persistMatchEnd(sessionId: string, reason: string): void {
  if (!env.CHAT_PERSISTENCE) return;
  getMongoRepository().then((repo) => repo.endSession(sessionId, reason))
    .catch((error) => logger.warn('match history update failed', { error: (error as Error).message }));
}

export function persistMessage(input: {
  sessionId: string;
  senderId: string;
  body: string;
  translatedBody?: string;
}): void {
  if (!env.CHAT_PERSISTENCE) return;
  getMongoRepository().then((repo) => repo.insertMessage({
    messageId: crypto.randomUUID(), sessionId: input.sessionId, senderId: input.senderId,
    body: input.body, translatedBody: input.translatedBody, createdAt: new Date(),
  })).catch((error) => logger.warn('message history insert failed', { error: (error as Error).message }));
}
