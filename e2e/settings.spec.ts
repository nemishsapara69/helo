import { expect, test } from '@playwright/test';
import { signupThroughUi, uniqueEmail } from './helpers';

test.describe('account settings', () => {
  test('profile edits survive a reload', async ({ page }) => {
    await signupThroughUi(page, { name: 'E2E Settings', email: uniqueEmail('settings') });

    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: 'Account Settings' })).toBeVisible();

    const bio = `Testing persistence at ${Date.now()}`;
    await page.locator('#s-bio').fill(bio);
    await page.getByRole('button', { name: 'Save changes' }).click();
    await expect(page.getByText('Settings saved.')).toBeVisible();

    await page.reload();
    await expect(page.locator('#s-bio')).toHaveValue(bio);
  });

  test('data export downloads a JSON snapshot', async ({ page }) => {
    await signupThroughUi(page, { name: 'E2E Export', email: uniqueEmail('export') });
    await page.goto('/settings');
    await expect(page.getByRole('heading', { name: 'Account Settings' })).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Download data' }).click();
    const download = await downloadPromise;

    expect(download.suggestedFilename()).toMatch(/^helo-data-.+\.json$/);
  });
});
