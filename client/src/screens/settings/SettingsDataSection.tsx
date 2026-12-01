'use client';

import { Download, Trash2 } from 'lucide-react';
import type { SettingsForm } from './useSettingsForm';

export function SettingsDataSection({ form }: { form: SettingsForm }) {
  return (
    <section className="rounded-xl border border-neutral-200 dark:border-white/10 bg-white dark:bg-[#17151D] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div>
        <h2 className="font-display text-base font-bold text-neutral-950 dark:text-white">
          Your data &amp; account controls
        </h2>
        <p className="mt-1 text-xs text-neutral-600 dark:text-neutral-300">
          Download a portable copy of your profile or permanently delete your account.
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={form.handleExportData}
          className="inline-flex items-center gap-1.5 rounded-lg border border-neutral-300 dark:border-white/15 px-3.5 py-2 text-xs font-semibold text-neutral-800 dark:text-neutral-200 hover:bg-neutral-50 dark:hover:bg-white/5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Download data</span>
        </button>
        {!form.confirmDelete ? (
          <button
            type="button"
            onClick={() => form.setConfirmDelete(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 dark:border-red-500/30 px-3.5 py-2 text-xs font-semibold text-red-700 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/15 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete account</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={form.handleDeleteAccount}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
          >
            Confirm permanent delete
          </button>
        )}
      </div>
    </section>
  );
}
