import { env } from '../config/env';
import { logger } from './logger';
import { passwordResetEmail } from './email-templates';

interface MailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  attachments?: Array<{ filename: string; path: string; cid: string; contentDisposition: 'inline' }>;
}

let transporter: import('nodemailer').Transporter | null = null;
const gmailPassword = env.GMAIL_APP_PASSWORD;

async function getTransporter(): Promise<import('nodemailer').Transporter | null> {
  if (transporter) return transporter;
  if (Boolean(env.GMAIL_EMAIL_FROM) !== Boolean(gmailPassword)) {
    throw new Error('Gmail configuration is incomplete');
  }
  if (env.GMAIL_EMAIL_FROM && gmailPassword) {
    const nodemailer = await import('nodemailer');
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: env.GMAIL_EMAIL_FROM, pass: gmailPassword },
    });
    return transporter;
  }
  if (!env.SMTP_HOST) return null;
  if (Boolean(env.SMTP_USER) !== Boolean(env.SMTP_PASS)) throw new Error('SMTP configuration is incomplete');
  const nodemailer = await import('nodemailer');
  transporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    ...(env.SMTP_USER && env.SMTP_PASS ? { auth: { user: env.SMTP_USER, pass: env.SMTP_PASS } } : {}),
  });
  return transporter;
}

export async function sendMail(options: MailOptions): Promise<void> {
  const client = await getTransporter();
  if (!client) {
    throw new Error('Email delivery is not configured');
  }
  await client.sendMail({ from: env.GMAIL_EMAIL_FROM && gmailPassword ? env.GMAIL_EMAIL_FROM : env.MAIL_FROM, ...options });
}

export async function sendPasswordResetEmail(
  to: string,
  name: string,
  resetLink: string
): Promise<void> {
  await sendMail({ to, ...passwordResetEmail(name, resetLink) });
}

/** Development fallback: print the link so password resets can be tested without SMTP. */
export function logResetLink(email: string, link: string): void {
  logger.info('password reset link generated');
  if (!env.isProduction) console.log(`\n[Password Reset] ${email}\n${link}\n`);
}
