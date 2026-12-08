import { env } from '../config/env';

const DEFAULT_LOGO_URL = 'https://raw.githubusercontent.com/nemishsapara69/helo/ef3229b1344709faea6039b2ee2a5b2c543c7a98/client/public/brand/logo.png';
const SUPPORT_EMAIL = 'omchoksi01@gmail.com';
const textFooter = () => `Helo · Chat. Connect. Belong.\n\nNeed help? Contact us at ${SUPPORT_EMAIL}\n© ${new Date().getFullYear()} Helo. All rights reserved.`;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!);
}

function layout(title: string, content: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${escapeHtml(title)}</title></head>
<body style="margin:0;padding:0;background:#f5f5fa;color:#191d3a;font-family:Arial,sans-serif;">
<table role="presentation" style="width:100%;border-collapse:collapse;background:#f5f5fa;"><tr><td align="center" style="padding:32px 16px;">
<table role="presentation" style="width:100%;max-width:560px;border-collapse:collapse;background:#ffffff;border:1px solid #e2e4f0;border-radius:16px;"><tr><td style="padding:32px;">
<table role="presentation" style="border-collapse:collapse;"><tr><td><img src="${escapeHtml(env.EMAIL_LOGO_URL || DEFAULT_LOGO_URL)}" alt="Helo mascot" width="44" style="display:block;border:0;width:44px;height:auto;"></td><td style="padding-left:10px;font-size:27px;font-weight:800;color:#191d3a;">helo!</td></tr></table>
<h1 style="margin:30px 0 14px;font-size:24px;line-height:1.25;color:#191d3a;">${escapeHtml(title)}</h1>
${content}
<p style="margin:32px 0 0;color:#626982;font-size:13px;line-height:1.5;">Helo · Chat. Connect. Belong.</p>
<p style="margin:16px 0 0;color:#626982;font-size:13px;line-height:1.5;">Need help? Contact us at <a href="mailto:${SUPPORT_EMAIL}" style="color:#3446c4;">${SUPPORT_EMAIL}</a></p>
<p style="margin:8px 0 0;color:#626982;font-size:12px;line-height:1.5;">© ${new Date().getFullYear()} Helo. All rights reserved.</p>
</td></tr></table></td></tr></table></body></html>`;
}

export function verificationEmail(code: string) {
  if (!/^\d{6}$/.test(code)) throw new Error('Invalid verification code');
  const loginUrl = `${env.APP_URL.replace(/\/+$/, '')}/login`;
  const content = `<p style="font-size:16px;line-height:1.6;">Use this code to verify your email address and finish signing in to Helo:</p>
<p style="margin:24px 0 8px;padding:18px;background:#f1f3ff;border:1px solid #d6dcff;border-radius:10px;font-family:monospace;font-size:32px;font-weight:700;color:#3446c4;">${code}</p>
<p style="font-size:14px;line-height:1.6;">Select and copy the code above. It expires in 10 minutes and can be used once.</p>
<p style="margin:28px 0;"><a href="${escapeHtml(loginUrl)}" style="display:inline-block;padding:14px 22px;border-radius:9px;background:#3948c9;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;">Sign in to Helo</a></p>
<p style="font-size:14px;line-height:1.6;">Already on the verification screen? Return to it and enter your code. If you sign in again, use the most recent code sent to you.</p>
<p style="font-size:14px;line-height:1.6;color:#626982;">If you didn’t request this code, you can safely ignore this email. Never share your code with anyone.</p>`;
  return { subject: 'Your Helo verification code', text: `Your Helo verification code: ${code}\n\nSelect and copy this code, then enter it on the Helo verification screen. It expires in 10 minutes and can be used once.\n\nSign in to Helo: ${loginUrl}\nIf you sign in again, use the most recent code sent to you.\n\nIf you didn't request this code, ignore this email. Never share your code.\n\n${textFooter()}`, html: layout('Verify your email', content), attachments: [] };
}

export function welcomeEmail() {
  const content = '<p style="font-size:16px;line-height:1.6;">Your email is verified, and your Helo account is ready.</p><p style="font-size:16px;line-height:1.6;">Meet new people, share stories, and start a conversation whenever you’re ready.</p>';
  return { subject: 'Welcome to Helo', text: `Welcome to Helo! Your email is verified and your account is ready.\n\n${textFooter()}`, html: layout('Welcome to Helo!', content), attachments: [] };
}

export function passwordResetEmail(name: string, resetLink: string) {
  const safeName = escapeHtml(name);
  const safeLink = escapeHtml(resetLink);
  const content = `<p style="font-size:16px;line-height:1.6;">Hi ${safeName},</p><p style="font-size:16px;line-height:1.6;">We received a request to reset your Helo password. This link expires in one hour.</p>
<p style="margin:28px 0;"><a href="${safeLink}" style="display:inline-block;padding:14px 22px;border-radius:9px;background:#3948c9;color:#ffffff;text-decoration:none;font-size:15px;font-weight:700;">Reset password</a></p>
<p style="font-size:14px;line-height:1.6;color:#626982;">If you didn’t request this, you can safely ignore this email.</p>`;
  return { subject: 'Reset your Helo password', text: `Hi ${name},\n\nReset your Helo password using this link (expires in one hour):\n${resetLink}\n\nIf you didn't request this, ignore this email.\n\n${textFooter()}`, html: layout('Reset your password', content), attachments: [] };
}
