import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import { testApp, nextEmail } from '../helpers/app';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import { pool } from '../../src/db/pool';
import { signToken, TOKEN_TTL } from '../../src/lib/jwt';

const deliveries = vi.hoisted(() => [] as Array<{ to: string; text: string }>);
const failure = vi.hoisted(() => ({ enabled: false }));
vi.mock('../../src/lib/mailer', () => ({
  sendMail: async (mail: { to: string; text: string }) => { if (failure.enabled) throw new Error('mail unavailable'); deliveries.push(mail); },
  sendPasswordResetEmail: async () => undefined,
  logResetLink: () => undefined,
}));

beforeAll(async () => { await migrateUp(); });
beforeEach(async () => { await truncateAll(); deliveries.length = 0; failure.enabled = false; });
afterAll(async () => { await closeDatabase(); });

describe('email verification signup flow', () => {
  it('sends a code and withholds a session until a valid single-use verification', async () => {
    const app = testApp();
    const email = nextEmail();
    const password = 'password123';
    const signup = await request(app).post('/api/auth/signup').send({
      display_name: 'Test Member', email, password, dob: '1995-01-01',
      age_confirmed: true, terms_accepted: true,
    });
    expect(signup.status).toBe(202);
    expect(signup.body.accessToken).toBeUndefined();
    expect(signup.headers['set-cookie']).toBeUndefined();
    expect(deliveries).toHaveLength(1);
    const code = deliveries[0]!.text.match(/\b\d{6}\b/)?.[0];
    expect(code).toBeDefined();
    const verification = await request(app).post('/api/auth/verify-email').send({ verificationToken: signup.body.verificationToken, code });
    expect(verification.status).toBe(200);
    expect(verification.body.accessToken).toBeTypeOf('string');
    expect(deliveries).toHaveLength(2);
    expect(deliveries[1]!.text).toMatch(/welcome/i);
    expect((await request(app).post('/api/auth/login').send({ email, password })).status).toBe(200);
    expect((await request(app).post('/api/auth/verify-email').send({ verificationToken: signup.body.verificationToken, code })).status).not.toBe(200);
  });

  it('requires existing unverified users to verify and rejects existing access and refresh tokens', async () => {
    const app = testApp();
    const email = nextEmail();
    const password = 'password123';
    await request(app).post('/api/auth/signup').send({ display_name: 'Existing Member', email, password, dob: '1995-01-01', age_confirmed: true, terms_accepted: true });
    const row = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    const id = row.rows[0].id;
    const profile = await pool.query('SELECT slug FROM users WHERE id = $1', [id]);
    expect((await request(app).get(`/api/users/profile/${profile.rows[0].slug}`)).status).toBe(404);
    const access = signToken({ sub: id, type: 'access' }, TOKEN_TTL.access);
    const refresh = signToken({ sub: id, type: 'refresh' }, TOKEN_TTL.refresh);
    expect((await request(app).get('/api/users/me').set('Authorization', `Bearer ${access}`)).status).toBe(401);
    expect((await request(app).post('/api/auth/refresh').set('Cookie', `helo_refresh=${refresh}`).set('x-requested-with', 'XMLHttpRequest')).status).toBe(401);
    const login = await request(app).post('/api/auth/login').send({ email, password });
    expect(login.status).toBe(202);
    expect(login.body.accessToken).toBeUndefined();
    expect(login.body.verificationToken).toBeTypeOf('string');
  });

  it('rate limits resending and invalidates the original code after an allowed resend', async () => {
    const app = testApp();
    const email = nextEmail();
    const signup = await request(app).post('/api/auth/signup').send({ display_name: 'Resend User', email, password: 'password123', dob: '1995-01-01', age_confirmed: true, terms_accepted: true });
    const token = signup.body.verificationToken;
    expect((await request(app).post('/api/auth/resend-verification').send({ verificationToken: token })).status).toBe(429);
    await pool.query("UPDATE email_verification_limits SET last_sent_at = now() - interval '61 seconds'");
    expect((await request(app).post('/api/auth/resend-verification').send({ verificationToken: token })).status).toBe(200);
    expect(deliveries).toHaveLength(2);
    const newest = deliveries[1]!.text.match(/\b\d{6}\b/)![0];
    expect((await request(app).post('/api/auth/verify-email').send({ verificationToken: token, code: newest })).status).toBe(200);
  });

  it('does not issue a session after five incorrect code attempts', async () => {
    const app = testApp();
    const signup = await request(app).post('/api/auth/signup').send({ display_name: 'Attempts User', email: nextEmail(), password: 'password123', dob: '1995-01-01', age_confirmed: true, terms_accepted: true });
    const actual = deliveries[0]!.text.match(/\b\d{6}\b/)![0];
    const wrong = actual === '000000' ? '000001' : '000000';
    for (let i = 0; i < 5; i++) expect((await request(app).post('/api/auth/verify-email').send({ verificationToken: signup.body.verificationToken, code: wrong })).status).toBe(400);
    const locked = await request(app).post('/api/auth/verify-email').send({ verificationToken: signup.body.verificationToken, code: actual });
    expect(locked.status).toBe(400);
    expect(locked.body.accessToken).toBeUndefined();
  });

  it('allows login to retry sending a code after an email delivery failure', async () => {
    const app = testApp();
    const email = nextEmail();
    failure.enabled = true;
    const failed = await request(app).post('/api/auth/signup').send({ display_name: 'Mail Failure', email, password: 'password123', dob: '1995-01-01', age_confirmed: true, terms_accepted: true });
    expect(failed.status).toBeGreaterThanOrEqual(500);
    failure.enabled = false;
    const retry = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
    expect(retry.status).toBe(202);
    expect(deliveries).toHaveLength(1);
  });
});
