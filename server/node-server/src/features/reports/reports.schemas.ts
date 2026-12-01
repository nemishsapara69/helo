import { z } from 'zod';
import { REPORT_REASONS } from '@shared/constants';

export const createReportSchema = z.object({
  reason: z
    .string()
    .refine((v) => REPORT_REASONS.some((r) => r.id === v), 'Please select a valid report reason.'),
  session_id: z.string().optional(),
  details: z.string().trim().max(600).optional(),
  reported_name: z.string().trim().optional(),
  reported_user_id: z.string().optional(),
});
