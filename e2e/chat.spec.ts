import { expect, test } from '@playwright/test';
import { signupThroughUi, uniqueEmail } from './helpers';

test('two people match in text mode, chat, and skip to the next stranger', async ({ browser }) => {
  const aliceContext = await browser.newContext();
  const bobContext = await browser.newContext();
  const alice = await aliceContext.newPage();
  const bob = await bobContext.newPage();

  try {
    await signupThroughUi(alice, { name: 'E2E Alice', email: uniqueEmail('alice') });
    await signupThroughUi(bob, { name: 'E2E Bob', email: uniqueEmail('bob') });

    // Text mode keeps the test headless: no camera or microphone prompt.
    await alice.getByRole('button', { name: 'text', exact: true }).click();
    await bob.getByRole('button', { name: 'text', exact: true }).click();

    await alice.getByRole('button', { name: 'Start matching' }).click();
    await expect(alice.getByText(/Searching worldwide/)).toBeVisible();

    await bob.getByRole('button', { name: 'Start matching' }).click();

    await expect(alice.getByText(/Matched with E2E Bob/)).toBeVisible();
    await expect(bob.getByText(/Matched with E2E Alice/)).toBeVisible();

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
