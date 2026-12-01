import type { Request, Response } from 'express';
import { requestPasswordReset } from './auth.service';

export async function forgotPasswordHandler(req: Request, res: Response): Promise<void> {
  const { email } = req.body as { email: string };
  await requestPasswordReset(email, req.ip);
  res.json({
    ok: true,
    message: 'If an account matches that email, password reset instructions have been sent.',
  });
}
