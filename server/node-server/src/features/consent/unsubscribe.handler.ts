import type { Request, Response } from 'express';
import { disableMarketingForEmail, suppressEmail } from './consent.repo';

export async function unsubscribeHandler(req: Request, res: Response): Promise<void> {
  const { email, reason } = req.body as { email: string; reason?: string };
  await suppressEmail(email, reason ?? '');
  await disableMarketingForEmail(email);
  res.json({ ok: true, email, reason: reason ?? '' });
}
