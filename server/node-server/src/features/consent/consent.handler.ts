import type { Request, Response } from 'express';
import { insertConsentLog } from './consent.repo';

export async function consentHandler(req: Request, res: Response): Promise<void> {
  const body = req.body as { analytics?: boolean; translation_memory?: boolean };
  const preferences = {
    essential: true,
    analytics: Boolean(body.analytics),
    translation_memory: Boolean(body.translation_memory),
  };
  const entry = await insertConsentLog({
    preferences,
    ip: req.ip,
    userAgent: req.headers['user-agent'],
    userId: req.user?.id,
  });
  res.json({ ok: true, consent: entry });
}
