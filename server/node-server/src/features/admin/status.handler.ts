import type { Request, Response } from 'express';
import { verifyToken } from '../../lib/jwt';
import { adminStatus } from './admin.service';

export async function adminStatusHandler(req: Request, res: Response): Promise<void> {
  const status = await adminStatus();
  const header = req.headers.authorization;
  const authenticated = Boolean(header?.startsWith('Bearer ') && verifyToken(header.slice(7), 'admin'));
  res.json({ ...status, authenticated });
}
