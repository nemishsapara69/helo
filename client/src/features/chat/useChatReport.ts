import { useState } from 'react';
import type { FormEvent } from 'react';
import { REPORT_REASONS } from '@shared/constants';
import { apiRequest } from '@/lib/api';
import type { PartnerInfo } from './types';

interface UseChatReportArgs {
  sessionId: string | null;
  partner: PartnerInfo | null;
  lastPartner: PartnerInfo | null;
}

export function useChatReport({ sessionId, partner, lastPartner }: UseChatReportArgs) {
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] =
    useState<(typeof REPORT_REASONS)[number]['id']>('harassment');
  const [reportDetails, setReportDetails] = useState('');
  const [reportStatus, setReportStatus] = useState<string | null>(null);

  const handleSubmitReport = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/api/reports', {
        method: 'POST',
        body: JSON.stringify({
          session_id: sessionId || 'disconnected',
          reported_user_id: partner?.id || lastPartner?.id || 'guest',
          reported_name: partner?.display_name || lastPartner?.display_name || 'Partner',
          reason: reportReason,
          details: reportDetails,
        }),
      });
      setReportStatus('Report submitted to our moderation team.');
      setReportDetails('');
      setTimeout(() => {
        setReportOpen(false);
        setReportStatus(null);
      }, 1200);
    } catch (err) {
      setReportStatus(err instanceof Error ? err.message : 'Could not submit report.');
    }
  };

  return {
    reportOpen,
    setReportOpen,
    reportReason,
    setReportReason,
    reportDetails,
    setReportDetails,
    reportStatus,
    handleSubmitReport,
  };
}

export type ChatReport = ReturnType<typeof useChatReport>;
