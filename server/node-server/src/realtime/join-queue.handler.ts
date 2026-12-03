import type { Server, Socket } from 'socket.io';
import { addToQueue, findBestMatch, queueLength } from './matchmaking/queue';
import { createMatch } from './matchmaking/match.service';
import { endSessionForSocket } from './session/session.lifecycle';
import { removeFromQueue } from './matchmaking/queue';
import { buildQueueEntry, resolveSocketUser } from './queue-entry';
import { broadcastOnlineCount } from './broadcast';
import type { JoinQueuePayload } from './types';

export async function joinQueueHandler(
  io: Server,
  socket: Socket,
  payload: JoinQueuePayload
): Promise<void> {
  const token = payload?.token ?? (socket.handshake.auth?.token as string | undefined);
  const user = await resolveSocketUser(token);

  if (!user) {
    socket.emit('queue-error', { error: 'Log in to start matching.' });
    return;
  }

  if (user.banned) {
    socket.emit('queue-error', { error: 'Account suspended for safety violations.' });
    return;
  }

  removeFromQueue(socket.id);
  endSessionForSocket(io, socket.id, 'requeued');

  const entry = await buildQueueEntry(socket, payload ?? {}, user);
  const match = findBestMatch(entry);

  if (match) {
    createMatch(io, entry, match.entry);
    broadcastOnlineCount(io);
    return;
  }

  addToQueue(entry);
  socket.emit('queue-status', {
    status: 'searching',
    position: queueLength(),
    online: io.engine.clientsCount,
  });
  broadcastOnlineCount(io);
}
