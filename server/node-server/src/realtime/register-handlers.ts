import type { Server, Socket } from 'socket.io';
import { logger } from '../lib/logger';
import { joinQueueHandler } from './join-queue.handler';
import { registerSessionHandlers } from './session/session.handlers';
import { registerSignalingHandlers } from './signaling.handler';
import { registerChatHandlers } from './chat/chat.handlers';
import { registerFriendHandlers } from './friends.handler';
import { registerRatingHandler } from './rating.handler';
import type { JoinQueuePayload } from './types';

function guard<Args extends unknown[]>(
  socket: Socket,
  event: string,
  fn: (...args: Args) => Promise<void> | void
): (...args: Args) => void {
  return (...args) => {
    try {
      Promise.resolve(fn(...args)).catch((error) => {
        logger.error('socket handler failed', {
          event,
          socketId: socket.id,
          error: error instanceof Error ? error.message : String(error),
        });
        socket.emit('server-error', { event, error: 'Unexpected server error.' });
      });
    } catch (error) {
      logger.error('socket handler threw', { event, error: String(error) });
    }
  };
}

export function registerSocketHandlers(io: Server, socket: Socket): void {
  socket.on(
    'join-queue',
    guard(socket, 'join-queue', (payload: JoinQueuePayload) =>
      joinQueueHandler(io, socket, payload ?? {})
    )
  );

  registerSessionHandlers(io, socket);
  registerSignalingHandlers(io, socket);
  registerChatHandlers(io, socket);
  registerFriendHandlers(io, socket);
  registerRatingHandler(socket);
}
