import { query } from '../../db/pool';

export async function hasIdentityPermission(userId: string, permission: string): Promise<boolean> {
  const result = await query<{ allowed: boolean }>(
    `SELECT EXISTS (
       SELECT 1 FROM users u
       JOIN identity_user_roles ur ON ur.user_id = u.id
       JOIN identity_role_permissions rp ON rp.role_id = ur.role_id
       WHERE u.id = $1 AND u.account_status = 'ACTIVE'
         AND u.deleted_at IS NULL AND u.banned = false AND rp.permission_key = $2
     ) AS allowed`,
    [userId, permission]
  );
  return result.rows[0]?.allowed ?? false;
}
