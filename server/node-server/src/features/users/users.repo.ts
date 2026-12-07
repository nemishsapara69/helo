import { query } from '../../db/pool';
import type { AdminUserRow, UserRow } from './users.types';
import type { CommunityProfileDTO } from '@shared/types';

export const USER_COLUMNS = `
  id, slug, email, display_name, password_hash, dob, gender, country, bio, avatar,
  interests, language, auto_translate, default_mode, notif_email, notif_push,
  marketing_consent, trust_score, banned, banned_reason, created_at, updated_at, deleted_at,
  email_verified_at, account_status
`;

export async function findUserById(id: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE id = $1 AND deleted_at IS NULL`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE email = $1 AND deleted_at IS NULL`,
    [email]
  );
  return result.rows[0] ?? null;
}

export async function findUserBySlug(slug: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE slug = $1`,
    [slug]
  );
  return result.rows[0] ?? null;
}

export async function findPublicProfile(slug: string): Promise<UserRow | null> {
  const result = await query<UserRow>(
    `SELECT ${USER_COLUMNS} FROM users WHERE slug = $1 AND banned = false AND deleted_at IS NULL
      AND email_verified_at IS NOT NULL AND account_status = 'ACTIVE'`,
    [slug]
  );
  return result.rows[0] ?? null;
}

export async function listRecentCommunityProfiles(): Promise<CommunityProfileDTO[]> {
  const result = await query<CommunityProfileDTO>(
    `SELECT slug, display_name, country, avatar
       FROM users
      WHERE banned = false AND deleted_at IS NULL AND avatar <> ''
        AND email_verified_at IS NOT NULL AND account_status = 'ACTIVE'
      ORDER BY created_at DESC, slug ASC
      LIMIT 6`
  );
  return result.rows;
}

export async function emailExists(email: string): Promise<boolean> {
  const result = await query('SELECT 1 FROM users WHERE email = $1', [email]);
  return (result.rowCount ?? 0) > 0;
}

export async function slugExists(slug: string): Promise<boolean> {
  const result = await query('SELECT 1 FROM users WHERE slug = $1', [slug]);
  return (result.rowCount ?? 0) > 0;
}

export async function listAdminUsers(): Promise<AdminUserRow[]> {
  const result = await query<AdminUserRow>(
    `SELECT id, display_name, email, country, trust_score, banned, created_at
       FROM users WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 200`
  );
  return result.rows;
}

export async function listBlockedIds(userId: string): Promise<string[]> {
  const result = await query<{ blocked_id: string }>(
    'SELECT blocked_id FROM blocks WHERE blocker_id = $1',
    [userId]
  );
  return result.rows.map((r) => r.blocked_id);
}

export async function isBlocked(a: string, b: string): Promise<boolean> {
  if (!a || !b || a === b) return a === b;
  const result = await query(
    `SELECT 1 FROM blocks
      WHERE (blocker_id = $1 AND blocked_id = $2) OR (blocker_id = $2 AND blocked_id = $1)`,
    [a, b]
  );
  return (result.rowCount ?? 0) > 0;
}
