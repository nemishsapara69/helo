import { query } from '../../db/pool';
import { findUserById } from '../users/users.repo';
import type { UserRow } from '../users/users.types';

export async function recordResetRequest(email: string, ip?: string): Promise<void> {
  await query('INSERT INTO password_reset_requests (email, ip) VALUES ($1, $2)', [email, ip ?? null]);
}

export async function clearResetTokensForUser(userId: string): Promise<void> {
  await query('DELETE FROM password_reset_tokens WHERE user_id = $1', [userId]);
}

export async function insertResetToken(
  tokenHash: string,
  userId: string,
  expiresAt: Date
): Promise<void> {
  await query(
    'INSERT INTO password_reset_tokens (token_hash, user_id, expires_at) VALUES ($1, $2, $3)',
    [tokenHash, userId, expiresAt]
  );
}

/** Atomic consume: the token can only be used once, and only before expiry. */
export async function consumeResetToken(tokenHash: string): Promise<UserRow | null> {
  const result = await query<{ user_id: string }>(
    `UPDATE password_reset_tokens
        SET used_at = now()
      WHERE token_hash = $1 AND used_at IS NULL AND expires_at > now()
      RETURNING user_id`,
    [tokenHash]
  );
  const userId = result.rows[0]?.user_id;
  return userId ? findUserById(userId) : null;
}

export async function hasAdminCredential(): Promise<boolean> {
  const result = await query('SELECT 1 FROM admin_credentials WHERE id = 1');
  return (result.rowCount ?? 0) > 0;
}

export async function getAdminCredentialHash(): Promise<string | null> {
  const result = await query<{ passcode_hash: string }>(
    'SELECT passcode_hash FROM admin_credentials WHERE id = 1'
  );
  return result.rows[0]?.passcode_hash ?? null;
}

export async function claimAdminCredential(passcodeHash: string): Promise<void> {
  await query(
    `INSERT INTO admin_credentials (id, passcode_hash) VALUES (1, $1)
     ON CONFLICT (id) DO UPDATE SET passcode_hash = EXCLUDED.passcode_hash, claimed_at = now()`,
    [passcodeHash]
  );
}
