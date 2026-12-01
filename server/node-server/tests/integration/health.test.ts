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

describe('health endpoints', () => {
  it('GET /health reports liveness without touching the database', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('helo-api');
    expect(res.body.uptime_seconds).toBeGreaterThanOrEqual(0);
  });

  it('GET /healthz is an alias', async () => {
    const res = await request(app).get('/healthz');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });

  it('GET /health/live is the cheap liveness probe', async () => {
    const res = await request(app).get('/health/live');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /health/ready verifies the database', async () => {
    const res = await request(app).get('/health/ready');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ready');
    expect(res.body.checks.database).toBe(true);
    expect(res.body.realtime).toMatchObject({ waitingQueue: 0, activeSessions: 0 });
  });

  it('GET /health/deep exposes memory and uptime', async () => {
    const res = await request(app).get('/health/deep');
    expect(res.status).toBe(200);
    expect(res.body.memory_mb).toBeGreaterThan(0);
  });

  it('returns JSON 404s for unknown API routes', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Endpoint not found.');
  });

  it('serves reference data', async () => {
    const interests = await request(app).get('/api/interests');
    expect(interests.status).toBe(200);
    expect(interests.body.interests.length).toBeGreaterThan(10);

    const languages = await request(app).get('/api/languages');
    expect(languages.status).toBe(200);
    expect(languages.body.languages[0]).toHaveProperty('code');
  });

  it('returns ICE servers including STUN', async () => {
    const res = await request(app).get('/api/turn-credentials');
    expect(res.status).toBe(200);
    expect(res.body.iceServers[0].urls).toContain('stun:');
  });
});
