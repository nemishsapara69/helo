import type { Request, Response } from 'express';
import { adminLogin } from './admin.service';

export async function adminLoginHandler(req: Request, res: Response): Promise<void> {
  const { passcode } = req.body as { passcode: string };
  const adminToken = await adminLogin(passcode);
  res.json({ adminToken });
}
