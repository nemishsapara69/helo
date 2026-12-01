import type { QueueEntry, RealtimeStats } from './types';
import { queueLength } from './matchmaking/queue';
import { sessionCount } from './session/session.store';

let onlineUsers = 0;

export function setOnlineUsers(count: number): void {
  onlineUsers = count;
}

export function getRealtimeStats(): RealtimeStats {
  return {
    onlineUsers,
    waitingQueue: queueLength(),
    activeSessions: sessionCount(),
  };
}
