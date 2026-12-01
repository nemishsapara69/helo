import { createServer } from 'node:http';
import { createApp } from './app';
import { env } from './config/env';
import { logger } from './lib/logger';
import { closePool } from './db/pool';
import { closeMongo } from './db/mongo';
import { createRealtime } from './realtime/io';
import { attachRedisAdapter } from './realtime/redis-adapter';

async function main(): Promise<void> {
  const app = createApp();
  const httpServer = createServer(app);
  const io = createRealtime(httpServer);

  await attachRedisAdapter(io);

  httpServer.listen(env.PORT, '0.0.0.0', () => {
    logger.info('helo api listening', { port: env.PORT, env: env.NODE_ENV });
  });

  const shutdown = (signal: string) => {
    logger.info('shutting down', { signal });
    const force = setTimeout(() => process.exit(1), 15_000);
    force.unref();
    io.close();
    httpServer.close(() => {
      closePool()
        .then(() => closeMongo())
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

main().catch((error) => {
  logger.error('failed to start', { error: (error as Error).message, stack: (error as Error).stack });
  process.exit(1);
});
