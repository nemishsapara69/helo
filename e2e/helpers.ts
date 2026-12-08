import { expect, type Page } from '@playwright/test';

export const PASSWORD = 'e2e-password-123';

let sequence = 0;

/** Unique per run so repeated local runs never collide on the account email. */
export function uniqueEmail(label: string): string {
  sequence += 1;
  const stamp = `${Date.now()}-${process.pid}-${sequence}`;
  return `e2e.${label}.${stamp}@example.com`;
}

export async function expectPath(page: Page, path: string): Promise<void> {
  await expect.poll(() => new URL(page.url()).pathname).toBe(path);
}

/** Waits until the live Socket.IO connection has reported at least one user online. */
export async function waitForRealtime(page: Page): Promise<void> {
  await expect(page.getByText(/[1-9]\d* online/)).toBeVisible({ timeout: 15_000 });
}

export interface SignupOptions {
  name: string;
  email: string;
  password?: string;
  avatar?: { name: string; mimeType: string; buffer: Buffer };
}

export async function readVerificationCode(email: string): Promise<string> {
  const api = process.env.E2E_MAIL_API ?? 'http://127.0.0.1:8025';
  let code = '';
  await expect.poll(async () => {
    const listing = await fetch(`${api}/api/v1/messages`).then((res) => res.json()) as { messages: Array<{ ID: string; Subject: string; To: Array<{ Address: string }> }> };
    const message = listing.messages.find((item) => item.Subject === 'Your Helo verification code' && item.To.some((recipient) => recipient.Address === email));
    if (!message) return false;
    const detail = await fetch(`${api}/api/v1/message/${message.ID}`).then((res) => res.json()) as { Text: string };
    code = detail.Text.match(/\b\d{6}\b/)?.[0] ?? '';
    return Boolean(code);
  }, { timeout: 15000 }).toBe(true);
  return code;
}

/** Drives the real signup form and lands on /chat. */
export async function signupThroughUi(page: Page, options: SignupOptions): Promise<void> {
  const password = options.password ?? PASSWORD;

  await page.goto('/login');
  await page.getByRole('button', { name: 'Create account', exact: true }).click();

  await page.locator('#signup-name').fill(options.name);
  await page.locator('#signup-dob').fill('1990-01-01');
  await page.locator('#signup-email').fill(options.email);
  await page.locator('#signup-password').fill(password);
  if (options.avatar) {
    await page.locator('#avatar-upload').setInputFiles(options.avatar);
    await expect(page.getByRole('img', { name: options.name })).toHaveAttribute('src', /^data:image\/jpeg;base64,/);
  }

  await page.getByRole('checkbox', { name: /at least 18/ }).check();
  await page.getByRole('checkbox', { name: /Community Safety Guidelines/ }).check();

  await page.getByRole('button', { name: 'Create account & enter chat' }).click();

  await expect(page.getByRole('heading', { name: 'Verify your email' })).toBeVisible();
  const code = await readVerificationCode(options.email);
  await page.getByLabel('Verification code').fill(code);
  await page.getByRole('button', { name: 'Verify email' }).click();

  await expectPath(page, '/chat');
  await expect(page.getByRole('button', { name: 'Start matching' })).toBeVisible();
  await waitForRealtime(page);
}
