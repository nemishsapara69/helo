import { query } from '../../db/pool';
import { todayPrefix } from '../../lib/dates';
import type { CreateReportInput, ReportRow } from './reports.types';

const REPORT_COLUMNS = `
  id, session_id, reporter_id, reported_user_id, reported_name, reason,
  details, status, created_at, resolved_at, resolved_by
`;

export async function insertReport(input: CreateReportInput): Promise<ReportRow> {
  const result = await query<ReportRow>(
    `INSERT INTO reports
       (session_id, reporter_id, reported_user_id, reported_name, reason, details)
     VALUES ($1, 'session-user', $2, $3, $4, $5)
     RETURNING ${REPORT_COLUMNS}`,
    [input.session_id, input.reported_user_id, input.reported_name, input.reason, input.details]
  );
  return result.rows[0]!;
}

export async function listReports(limit = 200): Promise<ReportRow[]> {
  const result = await query<ReportRow>(
    `SELECT ${REPORT_COLUMNS} FROM reports ORDER BY created_at DESC LIMIT $1`,
    [limit]
  );
  return result.rows;
}

export async function findReportById(id: string): Promise<ReportRow | null> {
  const result = await query<ReportRow>(
    `SELECT ${REPORT_COLUMNS} FROM reports WHERE id = $1`,
    [id]
  );
  return result.rows[0] ?? null;
}

export async function toggleReportStatus(
  id: string,
  actor: string
): Promise<ReportRow | null> {
  const result = await query<ReportRow>(
    `UPDATE reports
        SET status = CASE WHEN status = 'open' THEN 'resolved'::report_status_t ELSE 'open'::report_status_t END,
            resolved_at = CASE WHEN status = 'open' THEN now() ELSE NULL END,
            resolved_by = CASE WHEN status = 'open' THEN $2 ELSE NULL END
      WHERE id = $1
      RETURNING ${REPORT_COLUMNS}`,
    [id, actor]
  );
  return result.rows[0] ?? null;
}

export async function countOpenReports(): Promise<number> {
  const result = await query<{ count: string }>(
    "SELECT count(*)::text AS count FROM reports WHERE status = 'open'"
  );
  return Number(result.rows[0]?.count ?? 0);
}

export async function countResolvedToday(): Promise<number> {
  const prefix = todayPrefix();
  const result = await query<{ count: string }>(
    `SELECT count(*)::text AS count FROM reports
      WHERE status = 'resolved' AND coalesce(resolved_at, created_at)::date = $1::date`,
    [prefix]
  );
  return Number(result.rows[0]?.count ?? 0);
}
