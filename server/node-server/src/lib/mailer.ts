import { env } from '../config/env';
import { logger } from './logger';

interface MailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

let transporter: import('nodemailer').Transporter | null = null;

async function getTransporter(): Promise<import('nodemailer').Transporter | null> {
  if (transporter) return transporter;
  if (!env.SMTP_HOST || !env.SMTP_USER || !env.SMTP_PASS) return null;
  const nodemailer = await import('nodemailer');
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  });
  return transporter;
}

export async function sendMail(options: MailOptions): Promise<void> {
  const client = await getTransporter();
  if (!client) {
    logger.warn('SMTP not configured; email suppressed', { to: options.to, subject: options.subject });
    return;
  }
  await client.sendMail({ from: env.MAIL_FROM, ...options });
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetLink: string
): Promise<void> {
  const html = `
    <p>Hi ${name},</p>
    <p>Click the button below to reset your Helo password. This link expires in <strong>1 hour</strong>.</p>
    <p><a href="${resetLink}" style="display:inline-block;padding:10px 20px;background:#2563eb;color:#fff;border-radius:8px;text-decoration:none;font-weight:600;">Reset password</a></p>
    <p>If you did not request this, you can safely ignore this email.</p>`;

  await sendMail({
    to,
    subject: 'Reset your Helo password',
    text: `Hi ${name},\n\nReset your password (expires in 1 hour):\n${resetLink}\n\nIf you did not request this, ignore this email.`,
    html,
  });
}

/** Development fallback: print the link so password resets can be tested without SMTP. */
export function logResetLink(email: string, link: string): void {
  logger.info('password reset link generated', { email, link });
  if (!env.isProduction) console.log(`\n[Password Reset] ${email}\n${link}\n`);
}
