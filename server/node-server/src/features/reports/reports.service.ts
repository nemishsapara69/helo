import { z } from 'zod';
import type { createReportSchema } from './reports.schemas';
import { insertReport } from './reports.repo';
import type { ReportRow } from './reports.types';

type CreateReportBody = z.infer<typeof createReportSchema>;

export function createReport(body: CreateReportBody): Promise<ReportRow> {
  return insertReport({
    session_id: body.session_id || 'direct',
    reported_user_id: body.reported_user_id || 'guest',
    reported_name: body.reported_name?.trim() || 'Anonymous Partner',
    reason: body.reason,
    details: body.details?.slice(0, 600) ?? '',
  });
}
