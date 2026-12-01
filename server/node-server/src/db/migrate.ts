import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '../config/env';
import { logger } from '../lib/logger';
import { closePool, pool } from './pool';

const LOCK_ID = 424_242;

export function migrationsDir(): string {
  return env.MIGRATIONS_DIR ? path.resolve(env.MIGRATIONS_DIR) : path.resolve(process.cwd(), '../../db/migrations');
}

async function listSqlFiles(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir);
  return entries.filter((f) => f.endsWith('.sql')).sort();
}

async function ensureMigrationsTable(): Promise<void> {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version    text PRIMARY KEY,
      checksum   text NOT NULL,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
}

export async function runMigrations(): Promise<string[]> {
  const dir = migrationsDir();
  const files = await listSqlFiles(dir);
  const applied: string[] = [];
  const client = await pool.connect();

  try {
    await client.query('SELECT pg_advisory_lock($1)', [LOCK_ID]);
    await ensureMigrationsTable();

    for (const file of files) {
      const sql = await fs.readFile(path.join(dir, file), 'utf8');
      const checksum = crypto.createHash('sha256').update(sql).digest('hex');
      const existing = await client.query<{ checksum: string }>(
        'SELECT checksum FROM schema_migrations WHERE version = $1',
        [file]
      );
      if (existing.rowCount) {
        if (existing.rows[0]!.checksum !== checksum) {
          throw new Error(`Checksum mismatch for applied migration ${file}. Add a new migration instead.`);
        }
        continue;
      }
      await client.query('BEGIN');
      try {
        await client.query(sql);
        await client.query(
          'INSERT INTO schema_migrations (version, checksum) VALUES ($1, $2)',
          [file, checksum]
        );
        await client.query('COMMIT');
      } catch (error) {
        await client.query('ROLLBACK');
        throw error;
      }
      applied.push(file);
      logger.info('migration applied', { file });
    }
    return applied;
  } finally {
    await client.query('SELECT pg_advisory_unlock($1)', [LOCK_ID]).catch(() => undefined);
    client.release();
  }
}

const isDirectRun = process.argv[1]?.includes('migrate');

if (isDirectRun) {
  runMigrations()
    .then((applied) => logger.info('migrations complete', { applied: applied.length, files: applied }))
    .catch((error) => {
      logger.error('migration failed', { error: (error as Error).message });
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
