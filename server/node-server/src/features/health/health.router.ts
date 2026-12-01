import { Router } from 'express';
import { pingDb } from '../../db/pool';
import { getRealtimeStats } from '../../realtime/presence';

const startedAt = Date.now();

export const healthRouter = Router();

function liveness() {
  return {
    status: 'ok',
    service: 'helo-api',
    version: process.env.npm_package_version ?? '0.1.0',
    uptime_seconds: Math.round((Date.now() - startedAt) / 1000),
    timestamp: new Date().toISOString(),
  };
}

healthRouter.get('/health', (_req, res) => {
  res.json(liveness());
});

healthRouter.get('/healthz', (_req, res) => {
  res.json(liveness());
});

healthRouter.get('/health/live', (_req, res) => {
  res.json({ status: 'ok' });
});

healthRouter.get('/health/ready', async (_req, res) => {
  const database = await pingDb();
  const realtime = getRealtimeStats();
  const ready = database;
  res.status(ready ? 200 : 503).json({
    status: ready ? 'ready' : 'degraded',
    checks: { database },
    realtime,
    timestamp: new Date().toISOString(),
  });
});

/** Aggregate view used by dashboards and the admin console. */
healthRouter.get('/health/deep', async (_req, res) => {
  const database = await pingDb();
  const realtime = getRealtimeStats();
  res.status(database ? 200 : 503).json({
    status: database ? 'ok' : 'degraded',
    checks: { database },
    realtime,
    memory_mb: Math.round(process.memoryUsage().rss / 1024 / 1024),
    uptime_seconds: Math.round((Date.now() - startedAt) / 1000),
  });
});
