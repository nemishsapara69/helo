import type { Server, Socket } from 'socket.io';
import { leaveEverything } from './session.lifecycle';
import { broadcastOnlineCount } from '../broadcast';

export function registerSessionHandlers(io: Server, socket: Socket): void {
  socket.on('next', () => {
    leaveEverything(io, socket.id, 'skipped');
    broadcastOnlineCount(io);
  });

  socket.on('leave-session', () => {
    leaveEverything(io, socket.id, 'ended');
    broadcastOnlineCount(io);
  });

  socket.on('disconnect', () => {
    leaveEverything(io, socket.id, 'disconnected');
    broadcastOnlineCount(io);
  });
}
