import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { testApp, signup, nextEmail } from '../helpers/app';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import * as mailer from '../../src/lib/mailer';

let app: Express;

beforeAll(async () => {
  await migrateUp();
  app = testApp();
});

beforeEach(async () => {
  await truncateAll();
});

afterAll(async () => {
  await closeDatabase();
});

describe('POST /api/auth/signup', () => {
  it('creates an account and requires email verification before returning a session', async () => {
    const email = nextEmail();
    let message = '';
    const spy = vi.spyOn(mailer, 'sendMail').mockImplementation(async (mail) => { message = mail.text; });
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        display_name: 'Ada Lovelace',
        email,
        password: 'password123',
        dob: '1990-12-10',
        gender: 'female',
        country: 'United Kingdom',
        interests: ['Tech', 'Books'],
        age_confirmed: true,
        terms_accepted: true,
      });

    spy.mockRestore();
    expect(res.status).toBe(202);
    expect(res.body.accessToken).toBeUndefined();
    const verified = await request(app).post('/api/auth/verify-email').send({ verificationToken: res.body.verificationToken, code: message.match(/\b\d{6}\b/)?.[0] });
    expect(verified.status).toBe(200);
    expect(verified.body.user.email).toBe(email);
    expect(verified.body.user.slug).toBe('ada-lovelace');
    expect(verified.body.user.password_hash).toBeUndefined();
    expect(verified.headers['set-cookie']?.[0]).toContain('helo_refresh=');
  });

  it('rejects an under-18 date of birth', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        display_name: 'Too Young',
        email: nextEmail(),
        password: 'password123',
        dob: new Date().toISOString().slice(0, 10),
        age_confirmed: true,
        terms_accepted: true,
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/18 years old/);
  });

  it('rejects missing consent flags', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        display_name: 'No Consent',
        email: nextEmail(),
        password: 'password123',
        dob: '1990-01-01',
      });
    expect(res.status).toBe(400);
  });

  it('rejects a duplicate email', async () => {
    const { email } = await signup(app);
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        display_name: 'Second',
        email,
        password: 'password123',
        dob: '1990-01-01',
        age_confirmed: true,
        terms_accepted: true,
      });
    expect(res.status).toBe(409);
  });

  it('rejects a weak password', async () => {
    const res = await request(app)
      .post('/api/auth/signup')
      .send({
        display_name: 'Weak',
        email: nextEmail(),
        password: 'short',
        dob: '1990-01-01',
        age_confirmed: true,
        terms_accepted: true,
      });
    expect(res.status).toBe(400);
  });
});

describe('login and session', () => {
  it('logs in with the right password and rejects the wrong one', async () => {
    const { email } = await signup(app);
    const ok = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
    expect(ok.status).toBe(200);
    expect(ok.body.user.email).toBe(email);

    const bad = await request(app).post('/api/auth/login').send({ email, password: 'nope-nope' });
    expect(bad.status).toBe(401);
  });

  it('refreshes using the refresh cookie', async () => {
    const { cookie } = await signup(app);
    const res = await request(app)
      .post('/api/auth/refresh')
      .set('Cookie', cookie)
      .set('x-requested-with', 'XMLHttpRequest');
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTypeOf('string');
  });

  it('rejects refresh without a cookie', async () => {
    const res = await request(app)
      .post('/api/auth/refresh')
      .set('x-requested-with', 'XMLHttpRequest');
    expect(res.status).toBe(401);
  });

  it('logs out', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('x-requested-with', 'XMLHttpRequest');
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie']?.[0]).toContain('Max-Age=0');
  });
});

describe('GET/PATCH /api/users/me', () => {
  it('returns the current user for a valid token', async () => {
    const { token, user } = await signup(app);
    const res = await request(app).get('/api/users/me').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe(user.id);
  });

  it('rejects anonymous access', async () => {
    const res = await request(app).get('/api/users/me');
    expect(res.status).toBe(401);
  });

  it('updates profile fields', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .patch('/api/users/me')
      .set('Authorization', `Bearer ${token}`)
      .send({ display_name: 'Renamed', bio: 'Hello there', language: 'ja' });
    expect(res.status).toBe(200);
    expect(res.body.user.display_name).toBe('Renamed');
    expect(res.body.user.bio).toBe('Hello there');
    expect(res.body.user.language).toBe('ja');
  });

  it('exports account data as JSON', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .get('/api/users/me/export')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.account).toBeDefined();
    expect(res.body.stories).toEqual([]);
  });

  it('soft-deletes the account', async () => {
    const { token, email } = await signup(app);
    const del = await request(app)
      .post('/api/users/me/delete')
      .set('Authorization', `Bearer ${token}`);
    expect(del.status).toBe(200);

    const login = await request(app).post('/api/auth/login').send({ email, password: 'password123' });
    expect(login.status).toBe(401);
  });
});

describe('password reset', () => {
  it('always answers the same for unknown emails', async () => {
    const res = await request(app)
      .post('/api/auth/forgot-password')
      .send({ email: nextEmail('nobody') });
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/If an account matches/);
  });

  it('rejects an invalid reset token', async () => {
    const res = await request(app)
      .post('/api/auth/reset-password')
      .send({ token: 'not-real', password: 'newpassword123' });
    expect(res.status).toBe(400);
  });
});
