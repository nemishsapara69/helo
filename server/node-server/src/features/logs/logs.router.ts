import { Router, type Request, type Response } from 'express';
import { env } from '../../config/env';
import { getLogEntries, subscribeToLogs, type LogEntry } from '../../lib/logger';

const router = Router();

function hasAccess(req: Request): boolean {
  const supplied = req.get('x-logs-access-key') ?? req.query.access_key ?? req.query.logs_access_key;
  return typeof supplied === 'string' && env.logsAccessKeys.includes(supplied);
}

function rejectUnauthorized(res: Response): boolean {
  if (!env.logsAccessKeys.length) {
    res.status(503).json({ error: 'Live logs are disabled until LOGS_ACCESS_KEY is configured.' });
    return true;
  }
  return false;
}

function filterEntries(entries: LogEntry[], req: Request): LogEntry[] {
  const level = typeof req.query.level === 'string' ? req.query.level : '';
  const service = typeof req.query.service === 'string' ? req.query.service.toLowerCase() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.toLowerCase() : '';
  return entries.filter((entry) => {
    if (level && entry.level !== level) return false;
    if (service && !entry.service.toLowerCase().includes(service)) return false;
    if (search && JSON.stringify(entry).toLowerCase().includes(search) === false) return false;
    return true;
  });
}

router.get('/logs', (req, res) => {
  if (rejectUnauthorized(res)) return;
  if (!hasAccess(req)) {
    res.status(401).json({ error: 'Logs access key required.' });
    return;
  }
  const requestedLimit = Number(req.query.limit ?? 200);
  const limit = Number.isFinite(requestedLimit) ? Math.min(Math.max(requestedLimit, 1), 2_000) : 200;
  res.json({ entries: filterEntries(getLogEntries(), req).slice(-limit) });
});

router.get('/logs/stream', (req, res) => {
  if (rejectUnauthorized(res)) return;
  if (!hasAccess(req)) {
    res.status(401).json({ error: 'Logs access key required.' });
    return;
  }
  res.status(200).set({
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    'Content-Type': 'text/event-stream',
    'X-Accel-Buffering': 'no',
  });
  res.flushHeaders();
  res.write(`event: ready\ndata: ${JSON.stringify({ time: new Date().toISOString() })}\n\n`);
  const unsubscribe = subscribeToLogs((entry) => {
    if (!res.writableEnded && filterEntries([entry], req).length) {
      res.write(`data: ${JSON.stringify(entry)}\n\n`);
    }
  });
  const heartbeat = setInterval(() => res.write(': heartbeat\n\n'), 15_000);
  req.on('close', () => {
    clearInterval(heartbeat);
    unsubscribe();
  });
});

export const logsRouter = router;
