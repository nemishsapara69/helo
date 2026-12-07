import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { pool } from '../../src/db/pool';
import { testApp, signup } from '../helpers/app';
import { closeDatabase, migrateUp, truncateAll } from '../helpers/db';
import { hasIdentityPermission } from '../../src/features/identity/permissions';
import { requireIdentityPermission } from '../../src/features/identity/permission-middleware';
import { requireAuth } from '../../src/middleware/auth';
import express from 'express';
import request from 'supertest';
import { errorHandler } from '../../src/middleware/error';

beforeAll(async () => { await migrateUp(); });
beforeEach(async () => { await truncateAll(); });
afterAll(async () => { await closeDatabase(); });

describe('identity permissions', () => {
  it('denies ordinary users and immediately reflects grants, revocation and deactivation', async () => {
    const { user } = await signup(testApp());
    expect(await hasIdentityPermission(user.id, 'users.read')).toBe(false);
    await pool.query("INSERT INTO identity_permissions (key) VALUES ('users.read') ON CONFLICT DO NOTHING");
    const role = await pool.query("INSERT INTO identity_roles (key, name) VALUES ('TEST_READER', 'Test reader') ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name RETURNING id");
    await pool.query('INSERT INTO identity_role_permissions (role_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING', [role.rows[0].id, 'users.read']);
    await pool.query('INSERT INTO identity_user_roles (user_id, role_id) VALUES ($1, $2)', [user.id, role.rows[0].id]);
    expect(await hasIdentityPermission(user.id, 'users.read')).toBe(true);
    expect(await hasIdentityPermission(user.id, 'users.manage')).toBe(false);
    await pool.query('DELETE FROM identity_role_permissions WHERE role_id = $1', [role.rows[0].id]);
    expect(await hasIdentityPermission(user.id, 'users.read')).toBe(false);
    await pool.query('INSERT INTO identity_role_permissions (role_id, permission_key) VALUES ($1, $2)', [role.rows[0].id, 'users.read']);
    await pool.query("UPDATE users SET account_status = 'DEACTIVATED' WHERE id = $1", [user.id]);
    expect(await hasIdentityPermission(user.id, 'users.read')).toBe(false);
  });

  it('protects routes from anonymous and unauthorized users and allows a granted user', async () => {
    const app = express();
    app.get('/protected-test', requireAuth, requireIdentityPermission('users.read'), (_req, res) => res.sendStatus(204));
    app.use(errorHandler);
    const { user, token } = await signup(testApp());
    expect((await request(app).get('/protected-test')).status).toBe(401);
    expect((await request(app).get('/protected-test').set('Authorization', `Bearer ${token}`)).status).toBe(403);
    await pool.query("INSERT INTO identity_permissions (key) VALUES ('users.read') ON CONFLICT DO NOTHING");
    const role = await pool.query("INSERT INTO identity_roles (key, name) VALUES ('ROUTE_READER', 'Route reader') ON CONFLICT (key) DO UPDATE SET name = EXCLUDED.name RETURNING id");
    await pool.query('INSERT INTO identity_role_permissions (role_id, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING', [role.rows[0].id, 'users.read']);
    await pool.query('INSERT INTO identity_user_roles (user_id, role_id) VALUES ($1, $2)', [user.id, role.rows[0].id]);
    expect((await request(app).get('/protected-test').set('Authorization', `Bearer ${token}`)).status).toBe(204);
  });
});
