import type { Request, Response } from 'express';
import { getRealtimeStats } from '../../realtime/presence';
import { listAdminUsers } from '../users/users.repo';
import { toReportDTO } from '../reports/reports.mapper';
import { countOpenReports, countResolvedToday, listReports } from '../reports/reports.repo';
import { iso } from '../../lib/dates';

export async function adminOverviewHandler(_req: Request, res: Response): Promise<void> {
  const [openReports, resolvedToday, reports, users] = await Promise.all([
    countOpenReports(),
    countResolvedToday(),
    listReports(),
    listAdminUsers(),
  ]);
  const live = getRealtimeStats();

  res.json({
    stats: {
      active_sessions: live.activeSessions,
      waiting_queue: live.waitingQueue,
      open_reports: openReports,
      resolved_today: resolvedToday,
      online_users: live.onlineUsers,
    },
    reports: reports.map(toReportDTO),
    users: users.map((u) => ({ ...u, created_at: iso(u.created_at) })),
  });
}
