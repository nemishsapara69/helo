export interface AdminStats {
  active_sessions: number;
  waiting_queue: number;
  open_reports: number;
  resolved_today: number;
  online_users: number;
}

export interface AdminReport {
  id: string;
  session_id: string;
  reported_name: string;
  reason: string;
  details: string;
  status: 'open' | 'resolved';
  created_at: string;
}

export interface AdminUserRow {
  id: string;
  display_name: string;
  email: string;
  country: string;
  trust_score: number;
  banned: boolean;
  created_at: string;
}
