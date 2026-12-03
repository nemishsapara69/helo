import { expect, test } from '@playwright/test';
import { PASSWORD, expectPath, signupThroughUi, uniqueEmail } from './helpers';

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
