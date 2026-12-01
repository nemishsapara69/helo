import { query } from '../../db/pool';

/** Records an accepted friendship. The unique pair index makes this idempotent. */
export async function insertAcceptedFriend(a: string, b: string): Promise<void> {
  await query(
    `INSERT INTO friends (requester_id, addressee_id, status, responded_at)
     VALUES ($1, $2, 'accepted', now())
     ON CONFLICT DO NOTHING`,
    [a, b]
  );
}
