import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { testApp } from '../helpers/app';
import { closeDatabase, migrateUp } from '../helpers/db';

let app: Express;

beforeAll(async () => {
  await migrateUp();
  app = testApp();
});

afterAll(async () => {
  await closeDatabase();
});

const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);

describe('POST /api/ai/translate', () => {
  it('validates the target language', async () => {
    const res = await request(app)
      .post('/api/ai/translate')
      .send({ text: 'hello', target_language: 'xx' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid target language/i);
  });

  it('rejects empty text', async () => {
    const res = await request(app)
      .post('/api/ai/translate')
      .send({ text: '   ', target_language: 'es' });

    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/between 1 and 2000/i);
  });

  it.skipIf(hasGeminiKey)('reports a missing Gemini key instead of crashing', async () => {
    const res = await request(app)
      .post('/api/ai/translate')
      .send({ text: 'hello', target_language: 'es' });

    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/GEMINI_API_KEY/);
  });
});

describe('POST /api/ai/icebreaker', () => {
  it('accepts an optional mode and interest list', async () => {
    const res = await request(app)
      .post('/api/ai/icebreaker')
      .send({ shared_interests: ['a', 'b', 'c', 'd', 'e', 'f'] });

    expect(res.status).toBe(400);
  });

  it.skipIf(hasGeminiKey)('reports a missing Gemini key instead of crashing', async () => {
    const res = await request(app)
      .post('/api/ai/icebreaker')
      .send({ mode: 'deep_talks', shared_interests: ['Music'] });

    expect(res.status).toBe(503);
    expect(res.body.error).toMatch(/GEMINI_API_KEY/);
  });
});
