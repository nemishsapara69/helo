import { z } from 'zod';
import { pool } from '../../db/pool';
import { hashPassword } from '../../lib/password';

const credentials = z.object({
  email: z.string().trim().email().max(254).transform((value) => value.toLowerCase()),
  password: z.string().min(12).max(128),
});

export async function bootstrapSuperAdminFromEnv(values: { SUPER_ADMIN_EMAIL?: string; SUPER_ADMIN_PASSWORD?: string }): Promise<'created' | 'already_exists'> {
  if (!values.SUPER_ADMIN_EMAIL || !values.SUPER_ADMIN_PASSWORD) {
    throw new Error('SUPER_ADMIN_EMAIL and SUPER_ADMIN_PASSWORD are required');
  }
  return bootstrapSuperAdmin({ email: values.SUPER_ADMIN_EMAIL, password: values.SUPER_ADMIN_PASSWORD });
}

export async function bootstrapSuperAdmin(input: { email: string; password: string }): Promise<'created' | 'already_exists'> {
  const { email, password } = credentials.parse(input);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock($1)', [424244]);
    const existing = await client.query<{ email: string }>("SELECT email FROM identity_staff WHERE role_key = 'SUPER_ADMIN'");
    if (existing.rowCount) {
      if (existing.rows[0]!.email.toLowerCase() !== email) throw new Error('A different Super Admin already exists');
      await client.query('COMMIT');
      return 'already_exists';
    }
    const collision = await client.query('SELECT 1 FROM users WHERE email = $1', [email]);
    if (collision.rowCount) throw new Error('Super Admin email belongs to an existing user');
    await client.query("INSERT INTO identity_staff (email, password_hash, role_key) VALUES ($1, $2, 'SUPER_ADMIN')", [email, hashPassword(password)]);
    await client.query("INSERT INTO audit_log (actor, action, target) VALUES ('bootstrap', 'super_admin.bootstrap', $1)", [email]);
    await client.query('COMMIT');
    return 'created';
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
