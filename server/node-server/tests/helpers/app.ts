import type { Express } from 'express';
import request from 'supertest';
import { createApp } from '../../src/app';
import { vi } from 'vitest';
import * as mailer from '../../src/lib/mailer';

let sequence = 0;

export function testApp(): Express {
  return createApp();
}

export interface RegisteredUser {
  token: string;
  cookie: string;
  email: string;
  user: { id: string; slug: string; display_name: string };
}

export function nextEmail(prefix = 'user'): string {
  sequence += 1;
  return `${prefix}.${Date.now()}.${sequence}@example.com`;
}

export async function signup(
  app: Express,
  overrides: Record<string, unknown> = {}
): Promise<RegisteredUser> {
  sequence += 1;
  const email = (overrides.email as string) ?? nextEmail();
  let deliveredText = '';
  const mail = vi.spyOn(mailer, 'sendMail').mockImplementation(async (message) => { deliveredText = message.text; });
  const response = await request(app)
    .post('/api/auth/signup')
    .send({
      display_name: `Test User ${sequence}`,
      email,
      password: 'password123',
      dob: '1995-01-01',
      gender: 'male',
      country: 'India',
      age_confirmed: true,
      terms_accepted: true,
      ...overrides,
    });

  mail.mockRestore();
  if (response.status !== 202) {
    throw new Error(`signup failed (${response.status}): ${JSON.stringify(response.body)}`);
  }

  const code = deliveredText.match(/\b\d{6}\b/)?.[0];
  const verified = await request(app).post('/api/auth/verify-email').send({ verificationToken: response.body.verificationToken, code });
  if (verified.status !== 200) throw new Error(`verification failed (${verified.status})`);

  return {
    token: verified.body.accessToken,
    cookie: (verified.headers['set-cookie'] as unknown as string[])?.[0] ?? '',
    email,
    user: verified.body.user,
  };
}

export function auth(token: string): [string, string] {
  return ['Authorization', `Bearer ${token}`];
}
