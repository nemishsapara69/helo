import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import type { Express } from 'express';
import { testApp, signup } from '../helpers/app';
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

async function claimAdmin(passcode = 'admin-secret'): Promise<string> {
  const res = await request(app).post('/api/admin/claim').send({ passcode });
  expect(res.status).toBe(201);
  return res.body.adminToken as string;
}

describe('admin authentication', () => {
  it('reports unconfigured before the first claim', async () => {
    const res = await request(app).get('/api/admin/status');
    expect(res.status).toBe(200);
    expect(res.body.configured).toBe(false);
  });

  it('claims access once, then refuses a second claim', async () => {
    const token = await claimAdmin();
    expect(token).toBeTypeOf('string');

    const status = await request(app).get('/api/admin/status');
    expect(status.body.configured).toBe(true);

    const second = await request(app).post('/api/admin/claim').send({ passcode: 'another-one' });
    expect(second.status).toBe(409);
  });

  it('logs in with the claimed passcode only', async () => {
    await claimAdmin('correct-passcode');

    const bad = await request(app).post('/api/admin/login').send({ passcode: 'wrong-passcode' });
    expect(bad.status).toBe(401);

    const ok = await request(app).post('/api/admin/login').send({ passcode: 'correct-passcode' });
    expect(ok.status).toBe(200);
    expect(ok.body.adminToken).toBeTypeOf('string');
  });

  it('rejects a short passcode', async () => {
    const res = await request(app).post('/api/admin/claim').send({ passcode: 'abc' });
    expect(res.status).toBe(400);
  });
});

describe('admin moderation', () => {
  it('requires an admin token for the overview', async () => {
    const res = await request(app).get('/api/admin/overview');
    expect(res.status).toBe(401);
  });

  it('returns stats, reports, and users', async () => {
    const token = await claimAdmin();
    await signup(app);

    const res = await request(app)
      .get('/api/admin/overview')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.stats.open_reports).toBe(0);
    expect(res.body.users).toHaveLength(1);
    expect(res.body.users[0].password_hash).toBeUndefined();
  });

  it('toggles a user ban', async () => {
    const token = await claimAdmin();
    const { user } = await signup(app);

    const ban = await request(app)
      .post(`/api/admin/users/${user.id}/toggle-ban`)
      .set('Authorization', `Bearer ${token}`);
    expect(ban.status).toBe(200);
    expect(ban.body.user.banned).toBe(true);

    const unban = await request(app)
      .post(`/api/admin/users/${user.id}/toggle-ban`)
      .set('Authorization', `Bearer ${token}`);
    expect(unban.body.user.banned).toBe(false);
  });

  it('resolves and reopens a report', async () => {
    const token = await claimAdmin();
    const created = await request(app).post('/api/reports').send({ reason: 'spam' });
    const reportId = created.body.report.id as string;

    const resolved = await request(app)
      .post(`/api/admin/reports/${reportId}/resolve`)
      .set('Authorization', `Bearer ${token}`);
    expect(resolved.status).toBe(200);
    expect(resolved.body.report.status).toBe('resolved');
    expect(resolved.body.report.resolved_at).toBeTruthy();

    const reopened = await request(app)
      .post(`/api/admin/reports/${reportId}/resolve`)
      .set('Authorization', `Bearer ${token}`);
    expect(reopened.body.report.status).toBe('open');
  });

  it('404s for an unknown report', async () => {
    const token = await claimAdmin();
    const res = await request(app)
      .post('/api/admin/reports/00000000-0000-4000-8000-000000000000/resolve')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
