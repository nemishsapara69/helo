import type pg from 'pg';
import { pool } from './pool';

export type TxClient = pg.PoolClient;

/** BEGIN/COMMIT/ROLLBACK wrapper. Every multi-statement write goes through this. */
export async function withTransaction<T>(fn: (client: TxClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
