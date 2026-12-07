import type { Request, Response } from 'express';
import { signToken, verifyToken } from '../../lib/jwt';
import { badRequest, unauthorized, HttpError } from '../../lib/http-error';
import { setRefreshCookie } from '../../lib/cookies';
import { sendMail } from '../../lib/mailer';
import { findUserById } from '../users/users.repo';
import { toUserDTO } from '../users/users.mapper';
import type { UserRow } from '../users/users.types';
import { issueSession } from './auth.service';
import { issueEmailCode, verifyEmailCode } from './email-verification';
import { query } from '../../db/pool';
import { logger } from '../../lib/logger';
import { verificationEmail, welcomeEmail } from '../../lib/email-templates';

export async function beginEmailVerification(user: UserRow, force = false): Promise<{ verificationToken: string; email: string }> {
  const reserved = await query<{ last_sent_at: string }>(
    `INSERT INTO email_verification_limits (user_id) VALUES ($1)
     ON CONFLICT (user_id) DO UPDATE SET
       send_count = CASE WHEN email_verification_limits.window_started_at <= now() - interval '1 hour' THEN 1 ELSE email_verification_limits.send_count + 1 END,
       window_started_at = CASE WHEN email_verification_limits.window_started_at <= now() - interval '1 hour' THEN now() ELSE email_verification_limits.window_started_at END,
       last_sent_at = now()
     WHERE email_verification_limits.last_sent_at <= now() - interval '60 seconds'
       AND (email_verification_limits.window_started_at <= now() - interval '1 hour' OR email_verification_limits.send_count < 5)
     RETURNING last_sent_at::text`, [user.id]);
  if (!reserved.rowCount) {
    if (force) throw new HttpError(429, 'Please wait before requesting another code.', 'rate_limited');
    return { verificationToken: signToken({ sub: user.id, type: 'email_verification' }, 900), email: user.email };
  }
  try {
    const code = await issueEmailCode(user.id);
    await sendMail({ to: user.email, ...verificationEmail(code) });
  } catch {
    await query('DELETE FROM email_verification_limits WHERE user_id = $1 AND last_sent_at = $2', [user.id, reserved.rows[0]!.last_sent_at]);
    throw new HttpError(503, 'Unable to send a verification email. Please try signing in again later.', 'email_unavailable');
  }
  return { verificationToken: signToken({ sub: user.id, type: 'email_verification' }, 900), email: user.email };
}

export async function resendVerificationHandler(req: Request, res: Response): Promise<void> {
  const payload = verifyToken(req.body.verificationToken, 'email_verification');
  if (!payload) throw unauthorized('Verification session expired. Please log in again.');
  const user = await findUserById(payload.sub);
  if (!user || user.banned || user.account_status !== 'ACTIVE' || user.email_verified_at) throw unauthorized('Account unavailable.');
  res.json(await beginEmailVerification(user, true));
}

export async function verifyEmailHandler(req: Request, res: Response): Promise<void> {
  const { verificationToken, code } = req.body as { verificationToken: string; code: string };
  const payload = verifyToken(verificationToken, 'email_verification');
  if (!payload) throw unauthorized('Verification session expired. Please log in again.');
  const user = await findUserById(payload.sub);
  if (!user || user.banned || user.account_status !== 'ACTIVE') throw unauthorized('Account unavailable.');
  if (!await verifyEmailCode(user.id, code)) throw badRequest('Invalid or expired verification code.');
  const verified = await findUserById(user.id);
  if (!verified) throw unauthorized('Account unavailable.');
  try {
    await sendMail({ to: verified.email, ...welcomeEmail() });
  } catch {
    logger.warn('Welcome email delivery failed');
  }
  const session = issueSession(user.id);
  setRefreshCookie(res, session.refreshToken);
  res.json({ accessToken: session.accessToken, user: toUserDTO(verified) });
}
