import { env } from '../config/env';

type Level = 'debug' | 'info' | 'warn' | 'error';
export interface LogEntry {
  level: Level;
  time: string;
  service: string;
  message: string;
  [key: string]: unknown;
}

type LogListener = (entry: LogEntry) => void;

const ranks: Record<Level, number> = { debug: 10, info: 20, warn: 30, error: 40 };
const threshold = ranks[env.LOG_LEVEL];
const MAX_ENTRIES = 2_000;
const entries: LogEntry[] = [];
const listeners = new Set<LogListener>();

function write(level: Level, message: string, meta?: Record<string, unknown>): void {
  if (ranks[level] < threshold) return;
  const line: LogEntry = {
    level,
    time: new Date().toISOString(),
    service: 'helo-api',
    message,
    ...(meta ?? {}),
  };
  entries.push(line);
  if (entries.length > MAX_ENTRIES) entries.splice(0, entries.length - MAX_ENTRIES);
  for (const listener of listeners) listener(line);
  const out = level === 'error' || level === 'warn' ? process.stderr : process.stdout;
  out.write(`${JSON.stringify(line)}\n`);
}

export function getLogEntries(): LogEntry[] {
  return entries.slice();
}

export function subscribeToLogs(listener: LogListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const logger = {
  debug: (m: string, meta?: Record<string, unknown>) => write('debug', m, meta),
  info: (m: string, meta?: Record<string, unknown>) => write('info', m, meta),
  warn: (m: string, meta?: Record<string, unknown>) => write('warn', m, meta),
  error: (m: string, meta?: Record<string, unknown>) => write('error', m, meta),
};
