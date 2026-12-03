import { expect, test, type Locator } from '@playwright/test';

async function contrast(locator: Locator, foreground: 'color' | 'borderColor' | 'outlineColor' = 'color') {
  const colors = await locator.evaluate((element, property) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d')!;
    const backgrounds: string[] = [];
    for (let surface: Element | null = element; surface; surface = surface.parentElement) {
      backgrounds.unshift(getComputedStyle(surface).backgroundColor);
    }
    const paint = (color: string) => {
      context.fillStyle = color;
      context.fillRect(0, 0, 1, 1);
    };
    paint('white');
    backgrounds.forEach(paint);
    const background = context.getImageData(0, 0, 1, 1).data;
    paint(getComputedStyle(element)[property]);
    const foreground = context.getImageData(0, 0, 1, 1).data;
    return [foreground, background].map((rgba) => Array.from(rgba.slice(0, 3)));
  }, foreground);

  const luminance = (rgb: number[]) => {
    const channels = rgb.map((value) => {
      const channel = value / 255;
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
  };
  const [dark, light] = colors.map(luminance).sort((a, b) => a - b);
  return (light + 0.05) / (dark + 0.05);
}

test('plays the intro for a new navigation and skips normal and cache-bypassing refreshes', async ({ page, context }) => {
  // Keep the page unhydrated to verify that the intro and saved theme work before React loads.
  await context.addInitScript(() => {
    localStorage.setItem('helo_theme_pref', 'dark');
    localStorage.setItem('helo:intro-seen', '1');
  });
  await context.route('**/_next/static/**/*.js', (route) => route.abort());

  const intro = page.locator('dialog[aria-label="Say HELO!"]');
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(intro).toHaveJSProperty('open', true);
  await expect(page.locator('html')).toHaveClass('dark');
  await expect(page.getByRole('button', { name: 'Skip intro' })).toHaveCount(0);

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(intro).toHaveJSProperty('open', false);
  const cdp = await context.newCDPSession(page);
  await Promise.all([
    page.waitForEvent('domcontentloaded'),
    cdp.send('Page.reload', { ignoreCache: true }),
  ]);
  expect(await page.evaluate(() => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    return [navigation.type, document.querySelector<HTMLDialogElement>('dialog')?.open];
  })).toEqual(['reload', false]);

  const newTab = await context.newPage();
  await newTab.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(newTab.locator('dialog[aria-label="Say HELO!"]')).toHaveJSProperty('open', true);
});

for (const [size, width, height] of [['mobile', 320, 740], ['tablet', 768, 900], ['desktop', 1440, 960]] as const) {
  test(`login, navigation, and video chat share readable themes on ${size}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.addInitScript(() => localStorage.setItem('helo_consent_saved', 'false'));
    let authenticated = false;
    const session = {
      accessToken: 'theme-test-token',
      user: {
        id: 'theme-test', slug: 'theme-test', display_name: 'Theme Test',
        language: 'en', country: 'United States', interests: ['Music'],
      },
    };
    await page.route('**/api/auth/refresh', (route) => authenticated
      ? route.fulfill({ json: session })
      : route.fulfill({ status: 401 }));
    await page.route('**/api/auth/login', (route) => route.fulfill({
      status: 401,
      json: { error: 'Invalid email or password.' },
    }));
    await page.goto('/login');

    const header = page.getByRole('banner');
    const toggleTheme = async () => {
      if (size === 'mobile') await header.getByRole('button', { name: 'Open navigation menu' }).click();
      await header.getByRole('button', { name: 'Toggle dark mode' }).click();
      if (size === 'mobile') await header.getByRole('button', { name: 'Close navigation menu' }).click();
    };
    const main = page.getByRole('main');
    const email = main.getByLabel('Email address');
    const form = main.locator('form');
    const submit = form.getByRole('button', { name: 'Log in', exact: true });
    await expect(main.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    await expect(page.locator('dialog[aria-label="Say HELO!"]')).toBeHidden();

    const noOverflow = () => expect.poll(() => page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    )).toBeTruthy();
    const contrastOnLogin = async () => {
      await noOverflow();
      expect(await contrast(email)).toBeGreaterThanOrEqual(4.5);
      expect(await contrast(email, 'borderColor')).toBeGreaterThanOrEqual(3);
      expect(await contrast(submit)).toBeGreaterThanOrEqual(4.5);
      await submit.hover();
      expect(await contrast(submit)).toBeGreaterThanOrEqual(4.5);
      await email.press('Tab');
      await page.keyboard.press('Shift+Tab');
      await expect(email).toBeFocused();
      expect(await contrast(email, 'outlineColor')).toBeGreaterThanOrEqual(3);
    };

    await contrastOnLogin();
    const beforeTheme = await header.boundingBox();
    await toggleTheme();
    await expect(page.locator('html')).toHaveClass('dark');
    expect(await header.boundingBox()).toEqual(beforeTheme);
    await contrastOnLogin();
    await email.fill('invalid');
    await submit.click();
    expect(await email.evaluate((input: HTMLInputElement) => input.validity.typeMismatch)).toBe(true);
    await email.fill('visitor@example.test');
    await main.getByLabel('Password', { exact: true }).fill('incorrect-password');
    await submit.click();
    const error = main.getByRole('alert');
    await expect(error).toHaveText('Invalid email or password.');
    expect(await contrast(error)).toBeGreaterThanOrEqual(4.5);

    if (size === 'mobile') await header.getByRole('button', { name: 'Open navigation menu' }).click();
    const chatLink = header.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Chat' });
    expect(await contrast(chatLink)).toBeGreaterThanOrEqual(4.5);
    await chatLink.click();
    await expect(page).toHaveURL(/\/login\?next=/);
    expect(new URL(page.url()).searchParams.get('next')).toBe('/chat');
    await page.route('**/api/auth/login', (route) => {
      authenticated = true;
      return route.fulfill({ json: session });
    });
    await email.fill('visitor@example.test');
    await main.getByLabel('Password', { exact: true }).fill('correct-password');
    await submit.click();
    await expect(page).toHaveURL(/\/chat$/);
    await expect(page.locator('html')).toHaveClass('dark');
    const stage = page.getByRole('heading', { name: 'Ready when you are' });
    const card = page.getByRole('complementary');
    const message = card.getByPlaceholder('Match to start messaging');
    await expect(stage).toBeVisible();
    const videoArea = page.locator('section').filter({ has: stage });
    const videoLayout = () => videoArea.evaluate((element: HTMLElement) => ({
      top: element.offsetTop,
      left: element.offsetLeft,
      width: element.offsetWidth,
      height: element.offsetHeight,
    }));
    const stageBefore = await videoLayout();
    const interests = page.getByRole('button', { name: /^Interests/ });
    await interests.click();
    const picker = page.getByRole('dialog', { name: 'Interests' });
    await expect(picker).toBeVisible();
    expect(await videoLayout()).toEqual(stageBefore);
    const music = picker.getByRole('button', { name: 'Music', exact: true });
    const selected = await music.getAttribute('aria-pressed');
    await music.click();
    await expect(music).toHaveAttribute('aria-pressed', selected === 'true' ? 'false' : 'true');
    await page.keyboard.press('Escape');
    await expect(picker).toBeHidden();
    await expect(interests).toBeFocused();
    for (const mode of ['Video', 'Audio', 'Text']) {
      await expect(page.getByRole('button', { name: mode, exact: true })).toHaveCount(0);
    }
    await expect(message).toBeDisabled();
    expect(await contrast(stage)).toBeGreaterThanOrEqual(4.5);
    expect(await contrast(message)).toBeGreaterThanOrEqual(4.5);
    await noOverflow();

    await page.reload();
    await expect(page.locator('html')).toHaveClass('dark');
    await expect(page.locator('dialog[aria-label="Say HELO!"]')).toBeHidden();
    await toggleTheme();
    await expect(page.locator('html')).not.toHaveClass('dark');
    await expect(stage).toBeVisible();
    expect(await contrast(stage)).toBeGreaterThanOrEqual(4.5);
    expect(await contrast(message)).toBeGreaterThanOrEqual(4.5);
    await noOverflow();
  });
}

for (const plan of ['free', 'plus', 'premium'] as const) {
  test(`navbar shows the ${plan} account controls`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.route('**/api/auth/refresh', (route) => route.fulfill({
      json: {
        accessToken: 'navbar-test-token',
        user: {
          id: 'navbar-test', slug: 'navbar-test', display_name: 'Navbar Test',
          language: 'en', interests: [], ...(plan === 'free' ? {} : {
            plan, plan_renews_at: '2027-01-15',
          }),
        },
      },
    }));
    await page.goto('/faq');
    await expect(page.locator('dialog[aria-label="Say HELO!"]')).toBeHidden();
    const navbar = page.getByRole('banner');
    const account = navbar.getByRole('button', { name: /Open account menu/ });
    await expect(account.locator('.nav-plan-badge')).toHaveCount(plan === 'free' ? 0 : 1);
    await expect(account.locator('svg')).toHaveCount(plan === 'premium' ? 1 : 0);
    await account.click();
    const menu = navbar.getByRole('menu');
    await expect(menu.getByRole('menuitem', { name: 'Profile' })).toBeFocused();
    await page.keyboard.press('ArrowDown');
    await expect(menu.getByRole('menuitem', { name: 'Settings' })).toBeFocused();
    await expect(menu.getByRole('menuitem', { name: /Plan and billing/ })).toContainText(
      plan === 'free' ? 'Plan: Free' : new RegExp(`Plan: ${plan}, renews on Jan 15, 2027`, 'i'),
    );
    await expect(menu.getByRole('menuitem', { name: 'Upgrade' })).toHaveCount(plan === 'free' ? 1 : 0);
    await page.keyboard.press('Escape');
    await expect(account).toBeFocused();
  });
}

test('mobile navbar drawer locks scrolling and dismisses from Escape and the backdrop', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.route('**/api/auth/refresh', (route) => route.fulfill({ status: 401 }));
  await page.goto('/faq');
  await expect(page.locator('dialog[aria-label="Say HELO!"]')).toBeHidden();

  const open = page.getByRole('button', { name: 'Open navigation menu' });
  const drawer = page.getByRole('dialog', { name: 'Navigation menu' });
  await open.click();
  await expect(drawer).toBeVisible();
  await expect(page.locator('body')).toHaveCSS('overflow', 'hidden');
  await expect(drawer.getByRole('link', { name: 'FAQ' })).toHaveAttribute('aria-current', 'page');
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  await expect(open).toBeFocused();
  await expect(page.locator('body')).not.toHaveCSS('overflow', 'hidden');
  await open.click();
  await drawer.click({ position: { x: 4, y: 10 } });
  await expect(drawer).toBeHidden();
});
