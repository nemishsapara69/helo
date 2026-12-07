import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';
import { pool } from '../../src/db/pool';
import { runSeed } from '../../src/db/seed';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';

beforeAll(async () => { await migrateUp(); });
beforeEach(async () => { await truncateAll(); });
afterAll(async () => { await closeDatabase(); });

it('marks only newly inserted synthetic demo accounts verified', async () => {
  await pool.query("INSERT INTO users (slug, email, display_name, password_hash, dob) VALUES ('existing-demo', 'demo001@example.test', 'Existing', 'hash', '1990-01-01')");
  await runSeed();
  const result = await pool.query("SELECT email, email_verified_at FROM users WHERE email IN ('demo001@example.test', 'demo002@example.test') ORDER BY email");
  expect(result.rows[0].email_verified_at).toBeNull();
  expect(result.rows[1].email_verified_at).not.toBeNull();
});
