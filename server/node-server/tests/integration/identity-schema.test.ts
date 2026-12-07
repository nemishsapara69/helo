import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';

beforeAll(async () => { await migrateUp(); await truncateAll(); });
afterAll(async () => { await closeDatabase(); });

describe('identity schema', () => {
  it('creates a separate staff role and permission model with safe default user status', async () => {
    const roles = await pool.query("SELECT key FROM identity_roles WHERE key = 'SUPER_ADMIN'");
    expect(roles.rows).toHaveLength(1);
    const columns = await pool.query("SELECT column_name FROM information_schema.columns WHERE table_name = 'users' AND column_name IN ('email_verified_at', 'account_status')");
    expect(columns.rows.map(row => row.column_name).sort()).toEqual(['account_status', 'email_verified_at']);
  });
});
