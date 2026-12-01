import fs from 'node:fs/promises';
import path from 'node:path';
import { env } from '../config/env';
import { logger } from '../lib/logger';
import { closePool, pool } from './pool';

export function seedDir(): string {
  return env.SEED_DIR ? path.resolve(env.SEED_DIR) : path.resolve(process.cwd(), '../../db/seed');
}

export async function runSeed(): Promise<string[]> {
  const dir = seedDir();
  const files = (await fs.readdir(dir)).filter((f) => f.endsWith('.sql')).sort();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(424243)');
    for (const file of files) {
      const sql = await fs.readFile(path.join(dir, file), 'utf8');
      await client.query(sql);
    }
    await client.query('COMMIT');
    return files;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

const isDirectRun = process.argv[1]?.includes('seed');

if (isDirectRun) {
  runSeed()
    .then((files) => logger.info('seed complete', { files }))
    .catch((error) => {
      logger.error('seed failed', { error: (error as Error).message });
      process.exitCode = 1;
    })
    .finally(() => closePool());
}
