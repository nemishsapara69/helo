import type { Server, Socket } from 'socket.io';
import { getSessionIdForSocket } from './session/session.store';

/** WebRTC signaling is a dumb relay: the server never inspects SDP or candidates. */
export function registerSignalingHandlers(io: Server, socket: Socket): void {
  socket.on('offer', (data: { sdp?: unknown }) => {
    const sessionId = getSessionIdForSocket(socket.id);
    if (!sessionId) return;
    socket.to(sessionId).emit('offer', { sdp: data?.sdp });
  });

  socket.on('answer', (data: { sdp?: unknown }) => {
    const sessionId = getSessionIdForSocket(socket.id);
    if (!sessionId) return;
    socket.to(sessionId).emit('answer', { sdp: data?.sdp });
  });

  socket.on('ice-candidate', (data: { candidate?: unknown }) => {
    const sessionId = getSessionIdForSocket(socket.id);
    if (!sessionId) return;
    socket.to(sessionId).emit('ice-candidate', { candidate: data?.candidate });
  });
}
