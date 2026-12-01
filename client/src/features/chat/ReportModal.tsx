'use client';

import { X } from 'lucide-react';
import { REPORT_REASONS } from '@shared/constants';
import type { ChatReport } from './useChatReport';

interface ReportModalProps {
  report: ChatReport;
}

export function ReportModal({ report }: ReportModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Report user"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
    >
      <div className="w-full max-w-md rounded-xl border border-neutral-200 dark:border-white/15 bg-white dark:bg-[#17151D] p-6 text-neutral-900 dark:text-neutral-100">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold">Report safety issue</h2>
          <button
            type="button"
            onClick={() => report.setReportOpen(false)}
            aria-label="Close report modal"
            className="text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={report.handleSubmitReport} className="space-y-4">
          <div className="space-y-2">
            {REPORT_REASONS.map((r) => (
              <label
                key={r.id}
                className="flex items-center gap-2.5 rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-[#0E0A1C] px-3.5 py-2.5 text-sm cursor-pointer"
              >
                <input
                  type="radio"
                  name="reason"
                  checked={report.reportReason === r.id}
                  onChange={() => report.setReportReason(r.id)}
                  className="text-blue-600 focus:ring-blue-600"
                />
                <span>{r.label}</span>
              </label>
            ))}
          </div>
          <div>
            <label htmlFor="report-details" className="block text-xs text-neutral-600 dark:text-neutral-400 mb-1">
              Additional context (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={report.reportDetails}
              onChange={(e) => report.setReportDetails(e.target.value)}
              className="w-full rounded-lg border border-neutral-300 dark:border-white/15 bg-neutral-50 dark:bg-[#0E0A1C] px-3 py-2 text-sm text-neutral-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          {report.reportStatus && (
            <p className="text-xs text-blue-600 dark:text-blue-400">{report.reportStatus}</p>
          )}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => report.setReportOpen(false)}
              className="rounded-lg border border-neutral-300 dark:border-white/15 px-4 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-white/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              Submit report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
