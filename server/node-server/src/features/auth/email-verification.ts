import crypto from 'node:crypto';
import { env } from '../../config/env';
import { pool, query } from '../../db/pool';

function codeHash(userId: string, code: string): string {
  return crypto.createHmac('sha256', env.JWT_SECRET).update(`${userId}:${code}`).digest('hex');
}

export async function issueEmailCode(userId: string): Promise<string> {
  const code = String(crypto.randomInt(1_000_000)).padStart(6, '0');
  await query(
    `INSERT INTO email_verification_codes (user_id, code_hash, expires_at)
     VALUES ($1, $2, now() + interval '10 minutes')
     ON CONFLICT (user_id) DO UPDATE SET code_hash = EXCLUDED.code_hash,
       expires_at = EXCLUDED.expires_at, attempts = 0, consumed_at = NULL, created_at = now()`,
    [userId, codeHash(userId, code)]
  );
  return code;
}

export async function verifyEmailCode(userId: string, code: string): Promise<boolean> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query<{ code_hash: string; attempts: number; usable: boolean }>(
      `SELECT code_hash, attempts, (expires_at > now() AND consumed_at IS NULL) AS usable
       FROM email_verification_codes WHERE user_id = $1 FOR UPDATE`, [userId]
    );
    const challenge = result.rows[0];
    if (!challenge || !challenge.usable || challenge.attempts >= 5 || !/^\d{6}$/.test(code)) {
      await client.query('COMMIT');
      return false;
    }
    const expected = Buffer.from(challenge.code_hash, 'hex');
    const actual = Buffer.from(codeHash(userId, code), 'hex');
    const matches = expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
    if (matches) {
      await client.query('UPDATE email_verification_codes SET consumed_at = now() WHERE user_id = $1', [userId]);
      await client.query('UPDATE users SET email_verified_at = now() WHERE id = $1 AND deleted_at IS NULL', [userId]);
    } else {
      await client.query('UPDATE email_verification_codes SET attempts = attempts + 1 WHERE user_id = $1', [userId]);
    }
    await client.query('COMMIT');
    return matches;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
