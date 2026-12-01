import type { Server } from 'socket.io';
import {
  deleteSession,
  getSession,
  getSessionForSocket,
  getSessionIdForSocket,
  unlinkSocket,
} from './session.store';
import { removeFromQueue } from '../matchmaking/queue';
import { persistMatchEnd } from '../persistence';

/** Ends the session a socket is in, notifying the partner with the reason. */
export function endSessionForSocket(io: Server, socketId: string, reason = 'partner_left'): void {
  const sessionId = getSessionIdForSocket(socketId);
  if (!sessionId) return;
  const session = getSessionForSocket(socketId);
  if (!session) {
    unlinkSocket(socketId);
    return;
  }

  if (session.timer) clearInterval(session.timer);
  for (const participant of session.users) {
    unlinkSocket(participant.socketId);
    participant.socket.leave(sessionId);
    if (participant.socketId !== socketId) {
      participant.socket.emit('partner-left', { session_id: sessionId, reason });
    }
  }
  deleteSession(sessionId);
  persistMatchEnd(sessionId, reason);
}

export function leaveEverything(io: Server, socketId: string, reason: string): void {
  removeFromQueue(socketId);
  endSessionForSocket(io, socketId, reason);
}

export function startSpeedRound(io: Server, sessionId: string, mode: string): void {
  if (mode !== 'speed_round') return;
  let remaining = 60;
  io.to(sessionId).emit('speed-round-tick', { remaining });
  const timer = setInterval(() => {
    remaining -= 1;
    if (remaining <= 0) {
      clearInterval(timer);
      io.to(sessionId).emit('speed-round-ended', { session_id: sessionId });
      return;
    }
    io.to(sessionId).emit('speed-round-tick', { remaining });
  }, 1000);
  const session = getSession(sessionId);
  if (session) session.timer = timer;
}
