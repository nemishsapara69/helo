import { query } from '../../db/pool';

export async function insertConsentLog(input: {
  preferences: Record<string, boolean>;
  ip?: string;
  userAgent?: string;
  userId?: string;
}): Promise<{ id: string; preferences: Record<string, boolean>; timestamp: string }> {
  const result = await query<{ id: string; created_at: Date }>(
    `INSERT INTO consent_logs (user_id, preferences, ip, user_agent)
     VALUES ($1, $2::jsonb, $3, $4)
     RETURNING id, created_at`,
    [input.userId ?? null, JSON.stringify(input.preferences), input.ip ?? null, input.userAgent ?? null]
  );
  const row = result.rows[0]!;
  return { id: row.id, preferences: input.preferences, timestamp: row.created_at.toISOString() };
}

export async function suppressEmail(email: string, reason: string): Promise<void> {
  await query(
    `INSERT INTO email_suppressions (email, reason) VALUES ($1, $2)
     ON CONFLICT (email) DO UPDATE SET reason = EXCLUDED.reason`,
    [email, reason]
  );
}

export async function disableMarketingForEmail(email: string): Promise<void> {
  await query(
    `UPDATE users SET marketing_consent = false, notif_email = false
      WHERE email = $1 AND deleted_at IS NULL`,
    [email]
  );
}
