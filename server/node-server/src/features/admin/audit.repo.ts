import { query } from '../../db/pool';

export async function recordAudit(input: {
  actor: string;
  action: string;
  target?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  await query(
    'INSERT INTO audit_log (actor, action, target, metadata) VALUES ($1, $2, $3, $4::jsonb)',
    [input.actor, input.action, input.target ?? null, JSON.stringify(input.metadata ?? {})]
  );
}
