import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { auth, signup, testApp } from '../helpers/app';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import { pool } from '../../src/db/pool';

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

describe('GET /api/users/profile/:slug', () => {
  it('returns the public shape and never leaks private fields', async () => {
    const { user } = await signup(app, { display_name: 'Profile Person' });

    const res = await request(app).get(`/api/users/profile/${user.slug}`);

    expect(res.status).toBe(200);
    expect(res.body.profile).toMatchObject({
      slug: user.slug,
      display_name: 'Profile Person',
      trust_score: 95,
    });
    expect(res.body.profile.email).toBeUndefined();
    expect(res.body.profile.dob).toBeUndefined();
    expect(res.body.profile.password_hash).toBeUndefined();
  });

  it('lowercases the slug and 404s for unknown members', async () => {
    const { user } = await signup(app, { display_name: 'Case Person' });
    const upper = await request(app).get(`/api/users/profile/${user.slug.toUpperCase()}`);
    expect(upper.status).toBe(200);

    const missing = await request(app).get('/api/users/profile/nobody-here');
    expect(missing.status).toBe(404);
    expect(missing.body.error).toMatch(/not found/i);
  });

  it('hides banned members from public profiles', async () => {
    const { user } = await signup(app, { display_name: 'Banned Person' });
    await pool.query('UPDATE users SET banned = true WHERE id = $1', [user.id]);

    const res = await request(app).get(`/api/users/profile/${user.slug}`);
    expect(res.status).toBe(404);
  });
});

describe('PATCH /api/users/me', () => {
  it('requires authentication', async () => {
    const res = await request(app).patch('/api/users/me').send({ bio: 'hello' });
    expect(res.status).toBe(401);
  });

  it('updates bio, interests, notifications, and default mode', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .patch('/api/users/me')
      .set(...auth(token))
      .send({
        display_name: '  Renamed Person  ',
        bio: 'I like long walks and short calls.',
        interests: ['Music', 'Travel', 'Chess'],
        notifications: { email: false, push: true },
        default_mode: 'deep_talks',
      });

    expect(res.status).toBe(200);
    expect(res.body.user.display_name).toBe('Renamed Person');
    expect(res.body.user.bio).toBe('I like long walks and short calls.');
    expect(res.body.user.interests).toEqual(['Music', 'Travel', 'Chess']);
    expect(res.body.user.notifications).toEqual({ email: false, push: true });
    expect(res.body.user.default_mode).toBe('deep_talks');
  });

  it('drops unknown interests and leaves privileged fields untouched', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .patch('/api/users/me')
      .set(...auth(token))
      .send({
        interests: ['Music', 'Definitely Not An Interest'],
        trust_score: 100,
        banned: true,
        bio: 'x'.repeat(281),
      });

    expect(res.status).toBe(200);
    expect(res.body.user.interests).toEqual(['Music']);
    expect(res.body.user.trust_score).toBe(95);
    expect(res.body.user.bio).toBe('');

    const row = await pool.query<{ banned: boolean }>(
      'SELECT banned FROM users WHERE id = $1',
      [res.body.user.id]
    );
    expect(row.rows[0]?.banned).toBe(false);
  });

  it('ignores unknown languages and conversation modes', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .patch('/api/users/me')
      .set(...auth(token))
      .send({ language: 'xx', default_mode: 'not-a-mode' });

    expect(res.status).toBe(200);
    expect(res.body.user.language).toBe('en');
    expect(res.body.user.default_mode).toBe('just_chat');
  });
});

describe('POST /api/users/session/:id/block', () => {
  it('requires authentication', async () => {
    const res = await request(app).post('/api/users/session/sess-abc/block');
    expect(res.status).toBe(401);
  });

  it('acknowledges a session that is no longer active', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .post('/api/users/session/sess-gone/block')
      .set(...auth(token));

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ ok: true, blockedSession: 'sess-gone' });
  });
});

describe('GET /api/users/me/export', () => {
  it('returns the account snapshot as a download', async () => {
    const { token, user } = await signup(app, { display_name: 'Export Person' });

    const res = await request(app).get('/api/users/me/export').set(...auth(token));

    expect(res.status).toBe(200);
    expect(res.headers['content-disposition']).toContain(`helo-data-${user.slug}.json`);
    expect(res.body.account.id).toBe(user.id);
    expect(res.body.account.password_hash).toBeUndefined();
    expect(Array.isArray(res.body.stories)).toBe(true);
  });
});

describe('slug generation', () => {
  it('suffixes a slug that is already taken', async () => {
    const first = await signup(app, { display_name: 'Slug Twin' });
    const second = await signup(app, { display_name: 'Slug Twin' });

    expect(first.user.slug).toBe('slug-twin');
    expect(second.user.slug).toBe('slug-twin-1');
  });
});
