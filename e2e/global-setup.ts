import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Client } from 'pg';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? 'postgres://helo:helo@localhost:55432/helo_e2e';

/** Creates the E2E database on first run so a bare Postgres container is enough. */
async function ensureDatabase(): Promise<void> {
  const target = new URL(DATABASE_URL);
  const name = target.pathname.replace(/^\//, '');
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    throw new Error(`Unsafe E2E database name: ${name}`);
  }

  const adminUrl = new URL(DATABASE_URL);
  adminUrl.pathname = '/postgres';
  const admin = new Client({ connectionString: adminUrl.toString() });
  await admin.connect();
  try {
    const existing = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [name]);
    if (existing.rowCount === 0) {
      await admin.query(`CREATE DATABASE "${name}"`);
    }
  } finally {
    await admin.end();
  }
}

/** Rebuilds the schema from the same append-only migrations production uses. */
async function resetSchema(): Promise<void> {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();
  try {
    await client.query('DROP SCHEMA IF EXISTS public CASCADE');
    await client.query('CREATE SCHEMA public');

    const dir = path.resolve(HERE, '../db/migrations');
    const files = (await readdir(dir)).filter((file) => file.endsWith('.sql')).sort();
    for (const file of files) {
      await client.query(await readFile(path.join(dir, file), 'utf8'));
    }
  } finally {
    await client.end();
  }
}

export default async function globalSetup(): Promise<void> {
  await ensureDatabase();
  await resetSchema();
}
