import { expect, test } from '@playwright/test';

test.describe('public pages', () => {
  test('home page renders the hero for signed-out visitors', async ({ page }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', { name: 'Meet new people, instantly.' })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Log in' }).first()).toBeVisible();
  });

  test('primary navigation reaches the public pages', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Main' });

    await nav.getByRole('link', { name: 'FAQ' }).click();
    await expect(page.getByRole('heading', { name: 'Frequently Asked Questions' })).toBeVisible();

    await nav.getByRole('link', { name: 'Safety' }).click();
    await expect(page.getByRole('heading', { level: 1 }).first()).toBeVisible();

    await page.goto('/terms');
    await expect(page.getByRole('heading', { name: 'Terms of Service' })).toBeVisible();

    await page.goto('/privacy');
    await expect(page.getByRole('heading', { name: 'Privacy Policy' })).toBeVisible();

    await page.goto('/stories');
    await expect(page.getByRole('heading', { name: 'Community Stories' })).toBeVisible();
  });

  test('signed-out visitors must log in before entering chat', async ({ page }) => {
    await page.goto('/chat?mode=language_practice');
    await expect(page).toHaveURL(/\/login\?/);
    expect(new URL(page.url()).searchParams.get('next')).toBe('/chat?mode=language_practice');
    await expect(page.getByRole('button', { name: 'Start matching' })).toHaveCount(0);
  });

  test('unknown profile slugs render the not-found state', async ({ page }) => {
    await page.goto('/this-member-does-not-exist');
    await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible();
  });
});
