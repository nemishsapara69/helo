import type { ReportStatus } from '@shared/types';

export interface ReportRow {
  id: string;
  session_id: string | null;
  reporter_id: string | null;
  reported_user_id: string | null;
  reported_name: string;
  reason: string;
  details: string;
  status: ReportStatus;
  created_at: Date;
  resolved_at: Date | null;
  resolved_by: string | null;
}

export interface CreateReportInput {
  session_id: string;
  reason: string;
  details: string;
  reported_name: string;
  reported_user_id: string;
}
