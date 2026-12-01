import pg from 'pg';
import { env } from '../config/env';
import { logger } from '../lib/logger';

const { Pool, types } = pg;

// Keep DATE columns as 'YYYY-MM-DD' instead of Date (timezone-free fields).
types.setTypeParser(1082, (value: string) => value);

export const pool = new Pool({
  connectionString: env.DATABASE_URL,
  max: env.isTest ? 5 : 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
  statement_timeout: 15_000,
});

pool.on('error', (err) => logger.error('idle postgres client error', { error: err.message }));

export function query<T extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<pg.QueryResult<T>> {
  return pool.query<T>(text, params);
}

export async function pingDb(): Promise<boolean> {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } catch (err) {
    logger.error('database ping failed', { error: (err as Error).message });
    return false;
  } finally {
    client.release();
  }
}

export async function closePool(): Promise<void> {
  await pool.end();
}
