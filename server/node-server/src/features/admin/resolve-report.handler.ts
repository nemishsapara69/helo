import type { Request, Response } from 'express';
import { notFound } from '../../lib/http-error';
import { toggleReportStatus } from '../reports/reports.repo';
import { toReportDTO } from '../reports/reports.mapper';
import { recordAudit } from './audit.repo';

export async function resolveReportHandler(req: Request, res: Response): Promise<void> {
  const report = await toggleReportStatus(String(req.params.id), 'admin');
  if (!report) throw notFound('Report not found.');
  await recordAudit({ actor: 'admin', action: 'report.toggle', target: report.id });
  res.json({ report: toReportDTO(report) });
}
