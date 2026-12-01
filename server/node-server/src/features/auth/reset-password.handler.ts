import type { Request, Response } from 'express';
import { resetPassword } from './auth.service';

export async function resetPasswordHandler(req: Request, res: Response): Promise<void> {
  const { token, password } = req.body as { token: string; password: string };
  await resetPassword(token, password);
  res.json({ ok: true, message: 'Password updated successfully. You can now log in.' });
}
