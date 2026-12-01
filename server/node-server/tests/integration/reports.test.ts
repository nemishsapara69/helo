import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { testApp } from '../helpers/app';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';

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

describe('POST /api/reports', () => {
  it('creates an open report', async () => {
    const res = await request(app).post('/api/reports').send({
      reason: 'harassment',
      details: 'Repeated insults after being asked to stop.',
      reported_name: 'Guest #4821',
      session_id: 'sess-1',
    });
    expect(res.status).toBe(201);
    expect(res.body.report.status).toBe('open');
    expect(res.body.report.reported_name).toBe('Guest #4821');
  });

  it('defaults an anonymous partner name', async () => {
    const res = await request(app).post('/api/reports').send({ reason: 'spam' });
    expect(res.status).toBe(201);
    expect(res.body.report.reported_name).toBe('Anonymous Partner');
  });

  it('rejects an unknown reason', async () => {
    const res = await request(app).post('/api/reports').send({ reason: 'just-because' });
    expect(res.status).toBe(400);
  });

  it('truncates very long details', async () => {
    const res = await request(app)
      .post('/api/reports')
      .send({ reason: 'spam', details: 'x'.repeat(2000) });
    expect(res.status).toBe(400);
  });
});

describe('consent and unsubscribe', () => {
  it('records a consent decision', async () => {
    const res = await request(app)
      .post('/api/consent-proxy')
      .send({ analytics: true, translation_memory: false });
    expect(res.status).toBe(200);
    expect(res.body.consent.preferences).toEqual({
      essential: true,
      analytics: true,
      translation_memory: false,
    });
  });

  it('suppresses an email address', async () => {
    const res = await request(app)
      .post('/api/unsubscribe')
      .send({ email: 'leave@example.com', reason: 'too many emails' });
    expect(res.status).toBe(200);
    expect(res.body.email).toBe('leave@example.com');

    const again = await request(app).post('/api/unsubscribe').send({ email: 'leave@example.com' });
    expect(again.status).toBe(200);
  });

  it('rejects an invalid unsubscribe email', async () => {
    const res = await request(app).post('/api/unsubscribe').send({ email: 'not-an-email' });
    expect(res.status).toBe(400);
  });
});
