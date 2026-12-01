import type { Server } from 'socket.io';
import { getRealtimeStats } from './presence';

export function broadcastOnlineCount(io: Server): void {
  const stats = getRealtimeStats();
  io.emit('online-count', {
    online: stats.onlineUsers,
    searching: stats.waitingQueue,
    inCalls: stats.activeSessions * 2,
  });
}
