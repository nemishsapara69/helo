'use client';

import type { AdminReport } from './types';

interface AdminReportsTableProps {
  reports: AdminReport[];
  onToggleResolve: (reportId: string) => void;
}

export function AdminReportsTable({ reports, onToggleResolve }: AdminReportsTableProps) {
  return (
    <section className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] overflow-hidden">
      <div className="px-5 py-4 border-b border-neutral-200 dark:border-white/10 flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
          Safety Reports
        </h2>
        <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          {reports.length} total
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0A1C] text-xs text-neutral-500 dark:text-neutral-400">
              <th className="px-5 py-2.5 font-medium">Partner</th>
              <th className="px-5 py-2.5 font-medium">Reason</th>
              <th className="px-5 py-2.5 font-medium">Details</th>
              <th className="px-5 py-2.5 font-medium">Status</th>
              <th className="px-5 py-2.5 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {reports.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-5 py-8 text-center text-sm text-neutral-500 dark:text-neutral-400">
                  No safety reports submitted yet.
                </td>
              </tr>
            ) : (
              reports.map((rep) => (
                <tr key={rep.id} className="hover:bg-neutral-50 dark:hover:bg-white/5">
                  <td className="px-5 py-3 font-medium text-neutral-900 dark:text-neutral-100">
                    {rep.reported_name}
                  </td>
                  <td className="px-5 py-3 capitalize text-neutral-700 dark:text-neutral-300">
                    {rep.reason}
                  </td>
                  <td className="px-5 py-3 text-neutral-600 dark:text-neutral-400 max-w-xs truncate">
                    {rep.details || '—'}
                  </td>
                  <td className="px-5 py-3">
                    <span
                      className={`text-xs font-semibold ${
                        rep.status === 'open'
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-blue-700 dark:text-blue-400'
                      }`}
                    >
                      {rep.status === 'open' ? 'Open' : 'Resolved'}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onToggleResolve(rep.id)}
                      className="rounded-md border border-neutral-200 dark:border-white/15 px-3 py-1 text-xs font-medium text-neutral-700 dark:text-neutral-200 hover:bg-neutral-100 dark:hover:bg-white/10 cursor-pointer"
                    >
                      {rep.status === 'open' ? 'Mark resolved' : 'Reopen'}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
