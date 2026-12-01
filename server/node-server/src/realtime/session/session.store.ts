import type { ActiveSession } from '../types';

const sessions = new Map<string, ActiveSession>();
const socketToSession = new Map<string, string>();

export function createSession(session: ActiveSession): void {
  sessions.set(session.id, session);
  for (const user of session.users) socketToSession.set(user.socketId, session.id);
}

export function getSession(sessionId: string): ActiveSession | undefined {
  return sessions.get(sessionId);
}

export function getSessionForSocket(socketId: string): ActiveSession | undefined {
  const sessionId = socketToSession.get(socketId);
  return sessionId ? sessions.get(sessionId) : undefined;
}

export function getSessionIdForSocket(socketId: string): string | undefined {
  return socketToSession.get(socketId);
}

export function unlinkSocket(socketId: string): void {
  socketToSession.delete(socketId);
}

export function deleteSession(sessionId: string): void {
  const session = sessions.get(sessionId);
  if (session?.timer) clearInterval(session.timer);
  for (const user of session?.users ?? []) socketToSession.delete(user.socketId);
  sessions.delete(sessionId);
}

export function sessionCount(): number {
  return sessions.size;
}

export function resetSessions(): void {
  for (const session of sessions.values()) {
    if (session.timer) clearInterval(session.timer);
  }
  sessions.clear();
  socketToSession.clear();
}
