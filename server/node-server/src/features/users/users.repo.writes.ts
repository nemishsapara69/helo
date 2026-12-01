import { query } from '../../db/pool';
import type { CreateUserInput, ProfilePatch, UserRow } from './users.types';
import { USER_COLUMNS } from './users.repo';

const PATCHABLE: Record<keyof ProfilePatch, string> = {
  display_name: 'display_name',
  gender: 'gender',
  country: 'country',
  bio: 'bio',
  avatar: 'avatar',
  interests: 'interests',
  language: 'language',
  auto_translate: 'auto_translate',
  default_mode: 'default_mode',
  notif_email: 'notif_email',
  notif_push: 'notif_push',
};

export async function insertUser(input: CreateUserInput): Promise<UserRow> {
  const result = await query<UserRow>(
    `INSERT INTO users
       (slug, display_name, email, password_hash, dob, gender, country, interests,
        language, marketing_consent, notif_email, avatar)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$10,$11)
     RETURNING ${USER_COLUMNS}`,
    [
      input.slug,
      input.display_name,
      input.email,
      input.password_hash,
      input.dob,
      input.gender,
      input.country,
      input.interests,
      input.language,
      input.marketing_consent,
      input.avatar,
    ]
  );
  return result.rows[0]!;
}

export async function updateProfile(id: string, patch: ProfilePatch): Promise<UserRow> {
  const sets: string[] = [];
  const values: unknown[] = [];
  for (const [key, column] of Object.entries(PATCHABLE)) {
    const value = patch[key as keyof ProfilePatch];
    if (value === undefined) continue;
    values.push(value);
    sets.push(`${column} = $${values.length}`);
  }
  if (sets.length === 0) {
    const current = await query<UserRow>(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [id]);
    return current.rows[0]!;
  }
  values.push(id);
  const result = await query<UserRow>(
    `UPDATE users SET ${sets.join(', ')} WHERE id = $${values.length} AND deleted_at IS NULL
     RETURNING ${USER_COLUMNS}`,
    values
  );
  return result.rows[0]!;
}

export async function softDeleteUser(id: string): Promise<void> {
  await query(
    `UPDATE users
        SET deleted_at = now(), email = concat('deleted+', id, '@example.invalid'),
            password_hash = '', bio = '', avatar = ''
      WHERE id = $1`,
    [id]
  );
}

export async function setUserBanned(id: string, banned: boolean): Promise<boolean> {
  const result = await query<{ banned: boolean }>(
    'UPDATE users SET banned = $2 WHERE id = $1 AND deleted_at IS NULL RETURNING banned',
    [id, banned]
  );
  return result.rows[0]?.banned ?? false;
}

export async function setPasswordHash(id: string, passwordHash: string): Promise<void> {
  await query('UPDATE users SET password_hash = $2 WHERE id = $1', [id, passwordHash]);
}

export async function adjustTrustScore(id: string, delta: number): Promise<void> {
  await query(
    'UPDATE users SET trust_score = LEAST(100, GREATEST(10, trust_score + $2)) WHERE id = $1',
    [id, delta]
  );
}

export async function blockUser(blockerId: string, blockedId: string): Promise<void> {
  await query(
    `INSERT INTO blocks (blocker_id, blocked_id) VALUES ($1, $2)
     ON CONFLICT DO NOTHING`,
    [blockerId, blockedId]
  );
}
