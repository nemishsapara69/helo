import { expect, test } from '@playwright/test';
import { signupThroughUi, uniqueEmail } from './helpers';

test.use({ launchOptions: { args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] } });

test('two people match, chat, and skip to the next stranger', async ({ browser }) => {
  const aliceContext = await browser.newContext();
  const bobContext = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const alice = await aliceContext.newPage();
  const bob = await bobContext.newPage();

  try {
    await signupThroughUi(alice, { name: 'E2E Alice', email: uniqueEmail('alice') });
    await signupThroughUi(bob, { name: 'E2E Bob', email: uniqueEmail('bob') });

    await alice.getByRole('button', { name: 'Start matching' }).click();
    await expect(alice.getByText(/Searching worldwide/)).toBeVisible();

    await bob.getByRole('button', { name: 'Start matching' }).click();

    await expect(alice.getByText(/Matched with E2E Bob/)).toBeVisible();
    await expect(bob.getByText(/Matched with E2E Alice/)).toBeVisible();

    for (const page of [alice, bob]) {
      await expect.poll(() => page.locator('video').first().evaluate((video: HTMLVideoElement) => {
        const stream = video.srcObject as MediaStream | null;
        return [stream?.getAudioTracks().filter(track => track.readyState === 'live').length ?? 0, stream?.getVideoTracks().filter(track => track.readyState === 'live').length ?? 0];
      }), { timeout: 20000 }).toEqual([1, 1]);
      await expect.poll(() => page.locator('video').first().evaluate((video: HTMLVideoElement) => video.videoWidth), { timeout: 20000 }).toBeGreaterThan(0);
      await expect(page.getByRole('button', { name: 'Mute microphone' })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Turn camera off' })).toBeVisible();
    }
    expect(await bob.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await alice.getByRole('button', { name: 'Mute microphone' }).click();
    await expect(alice.getByRole('button', { name: 'Unmute microphone' })).toBeVisible();
    expect(await alice.locator('video').nth(1).evaluate((video: HTMLVideoElement) => (video.srcObject as MediaStream).getAudioTracks()[0]?.enabled)).toBe(false);
    await alice.getByRole('button', { name: 'Unmute microphone' }).click();
    await alice.getByRole('button', { name: 'Turn camera off' }).click();
    await expect(alice.getByRole('button', { name: 'Turn camera on' })).toBeVisible();
    expect(await alice.locator('video').nth(1).evaluate((video: HTMLVideoElement) => (video.srcObject as MediaStream).getVideoTracks()[0]?.enabled)).toBe(false);
    await alice.getByRole('button', { name: 'Turn camera on' }).click();

    const message = 'Hello from E2E Alice';
    await alice.getByPlaceholder(/Type a message/).fill(message);
    await alice.getByRole('button', { name: 'Send message' }).click();
    await expect(bob.getByText(message, { exact: true })).toBeVisible();

    await bob.getByRole('button', { name: 'Next' }).click();
    await expect(alice.getByText('Rate chat with E2E Bob')).toBeVisible();
    await expect(bob.getByText(/Searching worldwide/)).toBeVisible();
  } finally {
    await aliceContext.close();
    await bobContext.close();
  }
});
