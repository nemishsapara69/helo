'use client';

import { AdminHeader } from './AdminHeader';
import { AdminKpiStrip } from './AdminKpiStrip';
import { AdminReportsTable } from './AdminReportsTable';
import { AdminUsersTable } from './AdminUsersTable';
import type { AdminReport, AdminStats, AdminUserRow } from './types';

interface AdminDashboardProps {
  stats: AdminStats | null;
  reports: AdminReport[];
  users: AdminUserRow[];
  loadingData: boolean;
  onRefresh: () => void;
  onLock: () => void;
  onToggleResolve: (reportId: string) => void;
  onToggleBan: (userId: string) => void;
}

export function AdminDashboard({
  stats,
  reports,
  users,
  loadingData,
  onRefresh,
  onLock,
  onToggleResolve,
  onToggleBan,
}: AdminDashboardProps) {
  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-[#0E0A1C] text-neutral-900 dark:text-neutral-100 transition-colors">
      <AdminHeader loadingData={loadingData} onRefresh={onRefresh} onLock={onLock} />

      <main className="mx-auto max-w-6xl px-4 sm:px-6 py-8 space-y-8">
        <AdminKpiStrip stats={stats} />
        <AdminReportsTable reports={reports} onToggleResolve={onToggleResolve} />
        <AdminUsersTable users={users} onToggleBan={onToggleBan} />
      </main>
    </div>
  );
}
