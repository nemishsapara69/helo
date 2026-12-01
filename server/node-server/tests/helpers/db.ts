import { runMigrations } from '../../src/db/migrate';
import { closePool, pool } from '../../src/db/pool';

const TABLES = [
  'match_messages',
  'match_sessions',
  'consent_logs',
  'email_suppressions',
  'audit_log',
  'admin_credentials',
  'password_reset_tokens',
  'password_reset_requests',
  'friends',
  'blocks',
  'reports',
  'stories',
  'users',
];

export async function migrateUp(): Promise<void> {
  await runMigrations();
}

export async function truncateAll(): Promise<void> {
  await pool.query(`TRUNCATE ${TABLES.join(', ')} RESTART IDENTITY CASCADE`);
}

export async function closeDatabase(): Promise<void> {
  await closePool();
}

export async function seedStories(): Promise<void> {
  await pool.query(`
    INSERT INTO stories (id, author_name, author_handle, category, title, caption, media_url, privacy, location)
    VALUES
      ('11111111-1111-4111-8111-111111111101','Sofia','@sofia','Friendship','Public story','Caption','/x.jpg','public','Madrid'),
      ('11111111-1111-4111-8111-111111111102','Yuki','@yuki','Culture','Community story','Caption','/y.jpg','community','Kyoto')
  `);
}
