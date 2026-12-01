'use client';

import type { AdminUserRow } from './types';

interface AdminUsersTableProps {
  users: AdminUserRow[];
  onToggleBan: (userId: string) => void;
}

export function AdminUsersTable({ users, onToggleBan }: AdminUsersTableProps) {
  return (
    <section className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] overflow-hidden">
      <div className="px-5 py-4 border-b border-neutral-200 dark:border-white/10 flex items-center justify-between">
        <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
          Registered Accounts
        </h2>
        <span className="text-xs text-neutral-500 dark:text-neutral-400 tabular-nums">
          {users.length} members
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0A1C] text-xs text-neutral-500 dark:text-neutral-400">
              <th className="px-5 py-2.5 font-medium">Name</th>
              <th className="px-5 py-2.5 font-medium">Email</th>
              <th className="px-5 py-2.5 font-medium">Country</th>
              <th className="px-5 py-2.5 font-medium text-right">Trust</th>
              <th className="px-5 py-2.5 font-medium">State</th>
              <th className="px-5 py-2.5 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-100 dark:divide-white/10">
            {users.map((u) => (
              <tr key={u.id} className="hover:bg-neutral-50 dark:hover:bg-white/5">
                <td className="px-5 py-3 font-medium text-neutral-900 dark:text-neutral-100">
                  {u.display_name}
                </td>
                <td className="px-5 py-3 text-neutral-600 dark:text-neutral-400">{u.email}</td>
                <td className="px-5 py-3 text-neutral-600 dark:text-neutral-400">{u.country}</td>
                <td className="px-5 py-3 text-right font-mono tabular-nums text-neutral-800 dark:text-neutral-200">
                  {u.trust_score}%
                </td>
                <td className="px-5 py-3">
                  <span
                    className={`text-xs font-semibold ${
                      u.banned ? 'text-red-700 dark:text-red-400' : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    {u.banned ? 'Banned' : 'Active'}
                  </span>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    onClick={() => onToggleBan(u.id)}
                    className={`rounded-md border px-3 py-1 text-xs font-semibold cursor-pointer ${
                      u.banned
                        ? 'border-blue-200 dark:border-blue-500/30 text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-500/15'
                        : 'border-red-200 dark:border-red-500/30 text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15'
                    }`}
                  >
                    {u.banned ? 'Unban' : 'Ban'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
