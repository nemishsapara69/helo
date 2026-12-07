import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool';
import { testApp, signup } from '../helpers/app';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import { issueEmailCode, verifyEmailCode } from '../../src/features/auth/email-verification';

beforeAll(async () => { await migrateUp(); });
beforeEach(async () => { await truncateAll(); });
afterAll(async () => { await closeDatabase(); });

describe('email verification challenge', () => {
  it('accepts the correct code only once and marks the account verified', async () => {
    const { user } = await signup(testApp());
    const code = await issueEmailCode(user.id);
    expect(code).toMatch(/^\d{6}$/);
    expect(await verifyEmailCode(user.id, code)).toBe(true);
    expect(await verifyEmailCode(user.id, code)).toBe(false);
    const result = await pool.query('SELECT email_verified_at FROM users WHERE id = $1', [user.id]);
    expect(result.rows[0].email_verified_at).not.toBeNull();
  });

  it('invalidates old codes on resend and limits incorrect guesses', async () => {
    const { user } = await signup(testApp());
    await issueEmailCode(user.id);
    const current = await issueEmailCode(user.id);
    const wrong = current === '000000' ? '000001' : '000000';
    for (let attempt = 0; attempt < 5; attempt++) expect(await verifyEmailCode(user.id, wrong)).toBe(false);
    expect(await verifyEmailCode(user.id, current)).toBe(false);
  });

  it('never accepts expired codes', async () => {
    const { user } = await signup(testApp());
    const code = await issueEmailCode(user.id);
    await pool.query("UPDATE email_verification_codes SET expires_at = now() - interval '1 second' WHERE user_id = $1", [user.id]);
    expect(await verifyEmailCode(user.id, code)).toBe(false);
  });

  it('accepts a code at most once under concurrent requests', async () => {
    const { user } = await signup(testApp());
    const code = await issueEmailCode(user.id);
    const results = await Promise.all([verifyEmailCode(user.id, code), verifyEmailCode(user.id, code)]);
    expect(results.filter(Boolean)).toHaveLength(1);
  });
});
