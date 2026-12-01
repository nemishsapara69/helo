import type { Server } from 'socket.io';
import { env } from '../config/env';
import { logger } from '../lib/logger';

/**
 * Enables multi-replica matchmaking fan-out when REDIS_URL is set.
 * Without Redis the app still runs, but must stay at one API replica.
 */
export async function attachRedisAdapter(io: Server): Promise<void> {
  if (!env.REDIS_URL) {
    logger.info('REDIS_URL not set; realtime runs single-replica');
    return;
  }
  try {
    const { createClient } = await import('redis');
    const { createAdapter } = await import('@socket.io/redis-adapter');
    const pubClient = createClient({ url: env.REDIS_URL });
    const subClient = pubClient.duplicate();
    await Promise.all([pubClient.connect(), subClient.connect()]);
    io.adapter(createAdapter(pubClient, subClient));
    logger.info('redis socket.io adapter attached');
  } catch (error) {
    logger.error('redis adapter failed; continuing single-replica', {
      error: (error as Error).message,
    });
  }
}
