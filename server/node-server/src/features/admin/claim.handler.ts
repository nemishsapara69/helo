import type { Request, Response } from 'express';
import { claimAdmin } from './admin.service';

export async function adminClaimHandler(req: Request, res: Response): Promise<void> {
  const { passcode } = req.body as { passcode: string };
  const adminToken = await claimAdmin(passcode);
  res.status(201).json({ adminToken });
}
