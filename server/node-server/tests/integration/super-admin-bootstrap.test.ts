import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool';
import { verifyPassword } from '../../src/lib/password';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import { bootstrapSuperAdmin, bootstrapSuperAdminFromEnv } from '../../src/features/identity/super-admin-bootstrap';

beforeAll(async () => { await migrateUp(); });
beforeEach(async () => { await truncateAll(); await pool.query('DELETE FROM identity_staff'); });
afterAll(async () => { await closeDatabase(); });

describe('super administrator bootstrap', () => {
  it('creates exactly one identity with a hashed password and never resets it on rerun', async () => {
    const input = { email: ' Admin@Example.Test ', password: 'initial-password-123' };
    expect(await bootstrapSuperAdmin(input)).toBe('created');
    expect(await bootstrapSuperAdmin({ ...input, password: 'different-password-456' })).toBe('already_exists');
    const result = await pool.query('SELECT email, password_hash FROM identity_staff');
    expect(result.rows).toHaveLength(1);
    expect(result.rows[0].email).toBe('admin@example.test');
    expect(verifyPassword(input.password, result.rows[0].password_hash)).toBe(true);
    expect(verifyPassword('different-password-456', result.rows[0].password_hash)).toBe(false);
  });

  it('refuses to silently elevate an existing customer or replace another super admin', async () => {
    await pool.query("INSERT INTO users (slug, email, display_name, password_hash, dob) VALUES ('existing', 'existing@example.test', 'Existing', 'hash', '1990-01-01')");
    await expect(bootstrapSuperAdmin({ email: 'existing@example.test', password: 'a-long-password-123' })).rejects.toThrow();
    await bootstrapSuperAdmin({ email: 'admin@example.test', password: 'a-long-password-123' });
    await expect(bootstrapSuperAdmin({ email: 'another@example.test', password: 'a-long-password-123' })).rejects.toThrow();
  });

  it('handles simultaneous bootstrap attempts without duplicating the identity', async () => {
    const input = { email: 'parallel@example.test', password: 'a-long-password-123' };
    const result = await Promise.all([bootstrapSuperAdmin(input), bootstrapSuperAdmin(input)]);
    expect(result.sort()).toEqual(['already_exists', 'created']);
    expect((await pool.query('SELECT id FROM identity_staff')).rowCount).toBe(1);
  });

  it('rejects invalid email and weak passwords without creating an identity', async () => {
    await expect(bootstrapSuperAdmin({ email: 'not-an-email', password: 'a-long-password-123' })).rejects.toThrow();
    await expect(bootstrapSuperAdmin({ email: 'admin@example.test', password: 'short' })).rejects.toThrow();
    expect((await pool.query('SELECT id FROM identity_staff')).rowCount).toBe(0);
  });

  it('requires both environment values and creates an identity using them', async () => {
    await expect(bootstrapSuperAdminFromEnv({ SUPER_ADMIN_EMAIL: 'admin@example.test' })).rejects.toThrow();
    expect(await bootstrapSuperAdminFromEnv({ SUPER_ADMIN_EMAIL: 'admin@example.test', SUPER_ADMIN_PASSWORD: 'a-long-password-123' })).toBe('created');
  });
});
