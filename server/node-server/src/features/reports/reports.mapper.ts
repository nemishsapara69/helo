import type { ReportDTO } from '@shared/types';
import { iso, isoOrNull } from '../../lib/dates';
import type { ReportRow } from './reports.types';

export function toReportDTO(row: ReportRow): ReportDTO {
  return {
    id: row.id,
    session_id: row.session_id,
    reporter_id: row.reporter_id,
    reported_user_id: row.reported_user_id,
    reported_name: row.reported_name,
    reason: row.reason,
    details: row.details,
    status: row.status,
    created_at: iso(row.created_at),
    resolved_at: isoOrNull(row.resolved_at),
  };
}
