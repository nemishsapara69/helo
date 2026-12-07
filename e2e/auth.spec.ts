import { expect, test } from '@playwright/test';
import { PASSWORD, expectPath, readVerificationCode, signupThroughUi, uniqueEmail } from './helpers';

test.describe('authentication', () => {
  test('signup, session restore, logout, and login', async ({ page }) => {
    const email = uniqueEmail('auth');
    await signupThroughUi(page, { name: 'E2E Auth', email });

    await expect(page.getByRole('button', { name: 'Open account menu' })).toBeVisible();

    // The refresh cookie must rebuild the in-memory session after a hard reload.
    await page.reload();
    await expect(page.getByRole('button', { name: 'Start matching' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Open account menu' })).toBeVisible();

    await page.getByRole('button', { name: 'Open account menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await expectPath(page, '/');
    await expect(page.getByRole('link', { name: 'Log in' }).first()).toBeVisible();

    await page.goto('/login');
    await page.locator('#login-email').fill(email);
    await page.locator('#login-password').fill(PASSWORD);
    await page.locator('form').getByRole('button', { name: 'Log in' }).click();

    await expectPath(page, '/chat');
    await expect(page.getByRole('button', { name: 'Start matching' })).toBeVisible();
  });

  test('rejects a wrong password without leaking which field failed', async ({ page }) => {
    const email = uniqueEmail('wrong-pass');
    await signupThroughUi(page, { name: 'E2E Wrong Pass', email });

    await page.getByRole('button', { name: 'Open account menu' }).click();
    await page.getByRole('menuitem', { name: 'Log out' }).click();
    await page.goto('/login');

    await page.locator('#login-email').fill(email);
    await page.locator('#login-password').fill('not-the-right-password');
    await page.locator('form').getByRole('button', { name: 'Log in' }).click();

    await expect(page.getByRole('alert').filter({ hasText: 'Invalid email or password.' })).toBeVisible();
    await expectPath(page, '/login');
  });

  test('rejects a wrong verification code and throttles an immediate resend', async ({ page }) => {
    const email = uniqueEmail('wrong-code');
    await page.goto('/login?tab=signup');
    await page.locator('#signup-name').fill('OTP Test');
    await page.locator('#signup-dob').fill('1990-01-01');
    await page.locator('#signup-email').fill(email);
    await page.locator('#signup-password').fill(PASSWORD);
    await page.getByRole('checkbox', { name: /at least 18/ }).check();
    await page.getByRole('checkbox', { name: /Community Safety Guidelines/ }).check();
    await page.getByRole('button', { name: 'Create account & enter chat' }).click();
    const actual = await readVerificationCode(email);
    await page.getByLabel('Verification code').fill(actual === '000000' ? '000001' : '000000');
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Invalid or expired' })).toBeVisible();
    await page.getByRole('button', { name: 'Resend code' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'Please wait' })).toBeVisible();
    await page.getByLabel('Verification code').fill(actual);
    await page.getByRole('button', { name: 'Verify email' }).click();
    await expectPath(page, '/chat');
  });
});

test('home matching preserves the selected mode through the login redirect', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/users/community/recent', (route) => route.fulfill({ json: { profiles: [] } }));
  await page.goto('/');
  await page.getByRole('button', { name: /^Sofia/ }).click();
  await expect(page).toHaveURL(/\/login\?/);
  const destination = new URL(page.url()).searchParams.get('next');
  expect(destination).toBe('/chat?mode=language_practice');
});
