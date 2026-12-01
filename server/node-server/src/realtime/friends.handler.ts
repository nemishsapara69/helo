import type { Server, Socket } from 'socket.io';
import { logger } from '../lib/logger';
import { insertAcceptedFriend } from '../features/users/friends.repo';
import { getSession, getSessionIdForSocket } from './session/session.store';

export function registerFriendHandlers(io: Server, socket: Socket): void {
  socket.on('friend-request', () => {
    const sessionId = getSessionIdForSocket(socket.id);
    if (!sessionId) return;
    socket.to(sessionId).emit('friend-request', { fromSocketId: socket.id });
  });

  socket.on('friend-accept', async () => {
    const sessionId = getSessionIdForSocket(socket.id);
    const session = sessionId ? getSession(sessionId) : undefined;
    if (!sessionId || !session) return;

    const acceptor = session.users.find((u) => u.socketId === socket.id);
    const requester = session.users.find((u) => u.socketId !== socket.id);
    if (!acceptor || !requester) return;

    const bothReal =
      !acceptor.userId.startsWith('guest-') && !requester.userId.startsWith('guest-');
    if (bothReal) {
      try {
        await insertAcceptedFriend(requester.userId, acceptor.userId);
      } catch (error) {
        logger.warn('friend persist failed', { error: (error as Error).message });
      }
    }

    io.to(sessionId).emit('friend-accepted', {
      users: session.users.map((u) => ({ id: u.userId, display_name: u.displayName })),
    });
  });
}
