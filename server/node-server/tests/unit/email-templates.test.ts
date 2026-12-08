import { afterEach, describe, expect, it, vi } from 'vitest';
import { passwordResetEmail, verificationEmail, welcomeEmail } from '../../src/lib/email-templates';
import nodemailer from 'nodemailer';

describe('branded email templates', () => {
  afterEach(() => { vi.unstubAllEnvs(); vi.resetModules(); });
  it('includes a working Helo support link and current copyright in every email', () => {
    for (const email of [verificationEmail('012345'), welcomeEmail(), passwordResetEmail('Person', 'https://example.test/reset')]) {
      expect(email.html).toContain('mailto:omchoksi01@gmail.com');
      expect(email.text).toContain('omchoksi01@gmail.com');
      expect(email.html).toContain(`© ${new Date().getFullYear()} Helo. All rights reserved.`);
      expect(email.text).toContain(`© ${new Date().getFullYear()} Helo. All rights reserved.`);
    }
  });
  it('includes the configured sign-in URL and a copyable code in both versions without putting the code in the link', async () => {
    vi.stubEnv('APP_URL', 'https://helo.example.test/');
    vi.resetModules();
    const { verificationEmail: render } = await import('../../src/lib/email-templates');
    const email = render('012345');
    expect(email.text).toContain('https://helo.example.test/login');
    expect(email.html).toContain('href="https://helo.example.test/login"');
    expect(email.html).toMatch(/sign in/i);
    expect(email.text).toContain('012345');
    expect(email.html).toContain('012345');
    expect(email.html).not.toMatch(/href="[^"]*012345/);
  });
  it('provides a contiguous, selectable verification code and a hosted Helo logo', () => {
    const email = verificationEmail('012345');
    expect(email.text).toContain('012345');
    expect(email.html).toContain('012345');
    expect(email.html).toContain('https://raw.githubusercontent.com/nemishsapara69/helo/');
    expect(email.attachments).toHaveLength(0);
    expect(email.html).not.toContain('<script');
  });

  it('escapes names and reset links when rendering password reset HTML', () => {
    const email = passwordResetEmail('<img src=x onerror=alert(1)>', 'https://example.test/reset?token=a&next=b');
    expect(email.html).not.toContain('<img src=x onerror=alert(1)>');
    expect(email.html).toContain('&lt;img');
    expect(email.html).toContain('token=a&amp;next=b');
    expect(email.text).toContain('https://example.test/reset?token=a&next=b');
    expect(email.attachments).toHaveLength(0);
  });

  it('gives welcome messages a plain-text alternative and branded logo', () => {
    const email = welcomeEmail();
    expect(email.text).toMatch(/welcome/i);
    expect(email.html).toContain('https://raw.githubusercontent.com/nemishsapara69/helo/');
    expect(email.attachments).toHaveLength(0);
  });

  it('builds a real MIME message without a logo attachment and with a readable code', async () => {
    const transport = nodemailer.createTransport({ streamTransport: true, buffer: true });
    const result = await transport.sendMail({ from: 'helo@example.test', to: 'member@example.test', ...verificationEmail('012345') });
    const message = result.message.toString();
    expect(message).not.toContain('Content-ID: <helo-logo>');
    expect(message).not.toContain('Content-Disposition: attachment');
    expect(message).toContain('012345');
  });

  it('uses a public HTTPS logo without adding an image attachment', async () => {
    vi.stubEnv('EMAIL_LOGO_URL', 'https://cdn.example.test/helo.png');
    vi.resetModules();
    const { verificationEmail: render } = await import('../../src/lib/email-templates');
    const email = render('012345');
    expect(email.html).toContain('https://cdn.example.test/helo.png');
    expect(email.attachments).toHaveLength(0);
    const transport = nodemailer.createTransport({ streamTransport: true, buffer: true });
    const result = await transport.sendMail({ from: 'helo@example.test', to: 'member@example.test', ...email });
    expect(result.message.toString()).not.toContain('Content-ID: <helo-logo>');
  });
});
