import crypto from 'node:crypto';
import type { Server } from 'socket.io';
import type { MatchedPayload, MatchPartner } from '@shared/types';
import type { ActiveSession, QueueEntry } from '../types';
import { negotiateCallMode } from './scoring';
import { createSession } from '../session/session.store';
import { startSpeedRound } from '../session/session.lifecycle';
import { persistMatchStart } from '../persistence';

function toPartner(entry: QueueEntry): MatchPartner {
  return {
    id: entry.userId,
    display_name: entry.displayName,
    age: entry.age,
    country: entry.country,
    language: entry.language,
    trust_score: entry.trustScore,
    interests: entry.interests,
    avatar: entry.avatar,
  };
}

function matchedPayload(
  sessionId: string,
  mode: string,
  callMode: ActiveSession['callMode'],
  shared: string[],
  partner: QueueEntry,
  isInitiator: boolean
): MatchedPayload {
  return {
    session_id: sessionId,
    is_initiator: isInitiator,
    mode,
    call_mode: callMode,
    shared_interests: shared,
    other_user: toPartner(partner),
  };
}

/** Creates a session, joins both sockets to the room, and emits `matched`. */
export function createMatch(io: Server, initiator: QueueEntry, partner: QueueEntry): void {
  const sessionId = `sess-${crypto.randomUUID()}`;
  const shared = initiator.interests.filter((i) => partner.interests.includes(i));
  const session: ActiveSession = {
    id: sessionId,
    mode: initiator.mode,
    callMode: negotiateCallMode(initiator, partner),
    users: [partner, initiator],
  };

  createSession(session);
  partner.socket.join(sessionId);
  initiator.socket.join(sessionId);

  partner.socket.emit(
    'matched',
    matchedPayload(sessionId, session.mode, session.callMode, shared, initiator, true)
  );
  initiator.socket.emit(
    'matched',
    matchedPayload(sessionId, session.mode, session.callMode, shared, partner, false)
  );

  startSpeedRound(io, sessionId, session.mode);
  persistMatchStart(session);
}
