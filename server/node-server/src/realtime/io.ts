import { Server } from 'socket.io';
import type { Server as HttpServer } from 'node:http';
import { env } from '../config/env';
import { registerSocketHandlers } from './register-handlers';
import { setOnlineUsers } from './presence';
import { broadcastOnlineCount } from './broadcast';

export function createRealtime(httpServer: HttpServer): Server {
  const io = new Server(httpServer, {
    cors: env.corsOrigins.length ? { origin: env.corsOrigins, credentials: true } : { origin: false },
    maxHttpBufferSize: 1_000_000,
    pingTimeout: 20_000,
  });

  io.on('connection', (socket) => {
    setOnlineUsers(io.engine.clientsCount);
    registerSocketHandlers(io, socket);
    broadcastOnlineCount(io);
  });

  return io;
}
