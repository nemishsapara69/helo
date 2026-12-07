import { afterEach, describe, expect, it, vi } from 'vitest';

describe('Gmail delivery configuration', () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
    vi.doUnmock('nodemailer');
  });

  it('sends mail through Gmail using the configured sender and app password', async () => {
    vi.stubEnv('GMAIL_EMAIL_FROM', 'sender@example.test');
    vi.stubEnv('GMAIL_APP_PASSWORD', 'test-app-password');
    const deliver = vi.fn().mockResolvedValue({ accepted: ['recipient@example.test'] });
    const createTransport = vi.fn().mockReturnValue({ sendMail: deliver });
    vi.doMock('nodemailer', () => ({ createTransport, default: { createTransport } }));
    vi.resetModules();
    const { sendMail } = await import('../../src/lib/mailer');
    await sendMail({ to: 'recipient@example.test', subject: 'Welcome', text: 'Hello', html: '<p>Hello</p>' });
    expect(createTransport).toHaveBeenCalledWith(expect.objectContaining({
      host: 'smtp.gmail.com', port: 465, secure: true,
      auth: { user: 'sender@example.test', pass: 'test-app-password' },
    }));
    expect(deliver).toHaveBeenCalledWith(expect.objectContaining({
      from: 'sender@example.test', to: 'recipient@example.test', subject: 'Welcome',
    }));
  });

  it('rejects incomplete Gmail configuration instead of silently dropping mail', async () => {
    vi.stubEnv('GMAIL_EMAIL_FROM', 'sender@example.test');
    vi.stubEnv('GMAIL_APP_PASSWORD', '');
    vi.resetModules();
    const { sendMail } = await import('../../src/lib/mailer');
    await expect(sendMail({ to: 'recipient@example.test', subject: 'Welcome', text: 'Hello', html: '<p>Hello</p>' }))
      .rejects.toThrow('Gmail configuration is incomplete');
  });

  it('uses the uppercase Gmail app password configured in the root environment', async () => {
    vi.stubEnv('GMAIL_EMAIL_FROM', 'sender@example.test');
    vi.stubEnv('GMAIL_app_password', '');
    vi.stubEnv('GMAIL_APP_PASSWORD', 'uppercase-test-password');
    const deliver = vi.fn().mockResolvedValue({ accepted: ['recipient@example.test'] });
    const createTransport = vi.fn().mockReturnValue({ sendMail: deliver });
    vi.doMock('nodemailer', () => ({ createTransport, default: { createTransport } }));
    vi.resetModules();
    const { sendMail } = await import('../../src/lib/mailer');
    await sendMail({ to: 'recipient@example.test', subject: 'Test', text: 'Hello', html: '<p>Hello</p>' });
    expect(createTransport).toHaveBeenCalledWith(expect.objectContaining({
      auth: { user: 'sender@example.test', pass: 'uppercase-test-password' },
    }));
    expect(deliver).toHaveBeenCalledOnce();
  });

  it('rejects the old lowercase password variable on its own', async () => {
    vi.stubEnv('GMAIL_EMAIL_FROM', 'sender@example.test');
    vi.stubEnv('GMAIL_APP_PASSWORD', '');
    vi.stubEnv('GMAIL_app_password', 'old-password');
    vi.doMock('nodemailer', () => ({ createTransport: vi.fn().mockReturnValue({ sendMail: vi.fn().mockResolvedValue({}) }) }));
    vi.resetModules();
    const { sendMail } = await import('../../src/lib/mailer');
    await expect(sendMail({ to: 'recipient@example.test', subject: 'Test', text: 'Hello', html: '<p>Hello</p>' })).rejects.toThrow('Gmail configuration is incomplete');
  });

  it('supports an unauthenticated local SMTP capture server', async () => {
    vi.stubEnv('GMAIL_EMAIL_FROM', '');
    vi.stubEnv('GMAIL_APP_PASSWORD', '');
    vi.stubEnv('SMTP_HOST', '127.0.0.1');
    vi.stubEnv('SMTP_PORT', '1025');
    vi.stubEnv('SMTP_USER', '');
    vi.stubEnv('SMTP_PASS', '');
    const sendMail = vi.fn().mockResolvedValue({});
    const createTransport = vi.fn().mockReturnValue({ sendMail });
    vi.doMock('nodemailer', () => ({ createTransport }));
    vi.resetModules();
    const mailer = await import('../../src/lib/mailer');
    await mailer.sendMail({ to: 'recipient@example.test', subject: 'Test', text: 'Hello', html: '<p>Hello</p>' });
    expect(createTransport).toHaveBeenCalledWith(expect.objectContaining({ host: '127.0.0.1', port: 1025 }));
    expect(sendMail).toHaveBeenCalledOnce();
  });
});
