import { io, type Socket } from 'socket.io-client';

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL ?? '/';

/** Create the single Socket.IO connection used by the chat studio. */
export function createSocket(): Socket {
  return io(SOCKET_URL, {
    transports: ['websocket', 'polling'],
    withCredentials: true,
  });
}
