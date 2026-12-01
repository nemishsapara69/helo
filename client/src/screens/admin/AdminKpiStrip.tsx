'use client';

import type { AdminStats } from './types';

export function AdminKpiStrip({ stats }: { stats: AdminStats | null }) {
  return (
    <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {[
        { label: 'Active sessions', value: stats?.active_sessions ?? 0 },
        { label: 'Waiting in queue', value: stats?.waiting_queue ?? 0 },
        { label: 'Open reports', value: stats?.open_reports ?? 0 },
        { label: 'Resolved today', value: stats?.resolved_today ?? 0 },
        { label: 'Connected sockets', value: stats?.online_users ?? 0 },
      ].map((kpi) => (
        <div
          key={kpi.label}
          className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-5"
        >
          <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{kpi.label}</p>
          <p className="mt-2 font-mono text-2xl font-bold text-neutral-950 dark:text-white tabular-nums">
            {kpi.value}
          </p>
        </div>
      ))}
    </section>
  );
}
