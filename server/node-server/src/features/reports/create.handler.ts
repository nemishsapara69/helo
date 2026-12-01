import type { Request, Response } from 'express';
import { createReport } from './reports.service';
import { toReportDTO } from './reports.mapper';

export async function createReportHandler(req: Request, res: Response): Promise<void> {
  const report = await createReport(req.body);
  res.status(201).json({ report: toReportDTO(report) });
}
