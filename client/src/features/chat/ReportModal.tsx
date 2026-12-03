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
      <div className="w-full max-w-md ui-card p-6 text-ink">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold">Report safety issue</h2>
          <button
            type="button"
            onClick={() => report.setReportOpen(false)}
            aria-label="Close report modal"
            className="text-muted hover:text-ink cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={report.handleSubmitReport} className="space-y-4">
          <div className="space-y-2">
            {REPORT_REASONS.map((r) => (
              <label
                key={r.id}
                className="flex items-center gap-2.5 rounded-lg border border-line bg-canvas px-3.5 py-2.5 text-sm cursor-pointer"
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
            <label htmlFor="report-details" className="block text-xs text-muted mb-1">
              Additional context (optional)
            </label>
            <textarea
              id="report-details"
              rows={3}
              value={report.reportDetails}
              onChange={(e) => report.setReportDetails(e.target.value)}
              className="w-full ui-field"
            />
          </div>
          {report.reportStatus && (
            <p className="text-xs text-accent">{report.reportStatus}</p>
          )}
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => report.setReportOpen(false)}
              className="rounded-lg border border-field-line px-4 py-2 text-xs font-medium text-ink hover:bg-hover cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-lg bg-danger-action px-4 py-2 text-xs font-semibold text-white hover:bg-danger-hover cursor-pointer"
            >
              Submit report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
