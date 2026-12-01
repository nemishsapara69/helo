import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { testApp, signup } from '../helpers/app';
import { closeDatabase, migrateUp, seedStories, truncateAll } from '../helpers/db';

let app: Express;

beforeAll(async () => {
  await migrateUp();
  app = testApp();
});

beforeEach(async () => {
  await truncateAll();
  await seedStories();
});

afterAll(async () => {
  await closeDatabase();
});

describe('GET /api/stories', () => {
  it('hides community stories from anonymous visitors', async () => {
    const res = await request(app).get('/api/stories');
    expect(res.status).toBe(200);
    expect(res.body.stories).toHaveLength(1);
    expect(res.body.stories[0].privacy).toBe('public');
  });

  it('shows community stories to authenticated users', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .get('/api/stories')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.stories).toHaveLength(2);
  });
});

describe('POST /api/stories', () => {
  it('requires authentication', async () => {
    const res = await request(app)
      .post('/api/stories')
      .send({ title: 'A valid title', caption: 'A valid caption here' });
    expect(res.status).toBe(401);
  });

  it('creates a story with defaults applied', async () => {
    const { token, user } = await signup(app);
    const res = await request(app)
      .post('/api/stories')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'My first helo story', caption: 'Met someone wonderful today.' });

    expect(res.status).toBe(201);
    expect(res.body.story.author_handle).toBe(`@${user.slug}`);
    expect(res.body.story.privacy).toBe('public');
    expect(res.body.story.media_url).toContain('/src/assets/');
  });

  it('accepts community privacy', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .post('/api/stories')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Community only',
        caption: 'Only logged-in people see this.',
        privacy: 'community',
      });
    expect(res.status).toBe(201);
    expect(res.body.story.privacy).toBe('community');
  });

  it('rejects a too-short title', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .post('/api/stories')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'x', caption: 'A valid caption here' });
    expect(res.status).toBe(400);
  });

  it('rejects an unsafe media url', async () => {
    const { token } = await signup(app);
    const res = await request(app)
      .post('/api/stories')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Unsafe media',
        caption: 'Should fall back to the default image.',
        media_url: 'javascript:alert(1)',
      });
    expect(res.status).toBe(201);
    expect(res.body.story.media_url).not.toContain('javascript');
  });
});
