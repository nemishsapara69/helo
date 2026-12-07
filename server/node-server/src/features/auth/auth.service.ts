import type { Gender } from '@shared/types';
import { env } from '../../config/env';
import { badRequest, conflict, forbidden, unauthorized } from '../../lib/http-error';
import { hashPassword, randomToken, sha256Hex, verifyPassword } from '../../lib/password';
import { signToken, TOKEN_TTL } from '../../lib/jwt';
import { ageFromDob } from '../../lib/dates';
import { isSafeMediaUrl } from '../../lib/media';
import { logResetLink, sendPasswordResetEmail } from '../../lib/mailer';
import { emailExists, findUserByEmail } from '../users/users.repo';
import { insertUser, setPasswordHash } from '../users/users.repo.writes';
import { sanitizeInterests, uniqueSlug, validLanguage } from '../users/users.service';
import type { UserRow } from '../users/users.types';
import {
  clearResetTokensForUser,
  consumeResetToken,
  insertResetToken,
  recordResetRequest,
} from './auth.repo';

export interface SignupInput {
  display_name: string;
  email: string;
  password: string;
  dob: string;
  gender?: Gender;
  country?: string;
  interests?: string[];
  language?: string;
  avatar?: string;
  marketing_consent?: boolean;
}

export function issueSession(userId: string): { accessToken: string; refreshToken: string } {
  return {
    accessToken: signToken({ sub: userId, type: 'access' }, TOKEN_TTL.access),
    refreshToken: signToken({ sub: userId, type: 'refresh' }, TOKEN_TTL.refresh),
  };
}

export async function registerUser(input: SignupInput): Promise<UserRow> {
  const age = ageFromDob(input.dob);
  if (age < 18 || age > 120) {
    throw badRequest('You must be at least 18 years old to join Helo (DPDP Act compliance).');
  }
  if (await emailExists(input.email)) {
    throw conflict('An account with this email already exists.');
  }
  return insertUser({
    slug: await uniqueSlug(input.display_name),
    display_name: input.display_name,
    email: input.email,
    password_hash: hashPassword(input.password),
    dob: input.dob,
    gender: input.gender ?? 'non-binary',
    country: input.country?.trim().slice(0, 60) || 'United States',
    interests: sanitizeInterests(input.interests ?? []),
    language: validLanguage(input.language),
    marketing_consent: Boolean(input.marketing_consent),
    avatar: input.avatar && isSafeMediaUrl(input.avatar) ? input.avatar : '',
  });
}

export async function authenticate(email: string, password: string): Promise<UserRow> {
  const user = await findUserByEmail(email);
  if (!user || !verifyPassword(password, user.password_hash)) {
    throw unauthorized('Invalid email or password.');
  }
  if (user.banned) throw forbidden('This account has been suspended for community safety.');
  if (user.account_status !== 'ACTIVE') throw unauthorized('Account unavailable.');
  return user;
}

export async function requestPasswordReset(email: string, ip?: string): Promise<void> {
  await recordResetRequest(email, ip);
  const user = await findUserByEmail(email);
  if (!user) return;

  await clearResetTokensForUser(user.id);
  const rawToken = randomToken(32);
  await insertResetToken(sha256Hex(rawToken), user.id, new Date(Date.now() + 60 * 60 * 1000));

  const base = env.APP_URL.replace(/\/$/, '');
  const link = `${base}/reset-password?token=${rawToken}`;
  try {
    await sendPasswordResetEmail(user.email, user.display_name, link);
  } catch {
    // Fall through to the dev log so a broken SMTP config never blocks resets locally.
  }
  logResetLink(user.email, link);
}

export async function resetPassword(rawToken: string, password: string): Promise<void> {
  const user = await consumeResetToken(sha256Hex(rawToken));
  if (!user) throw badRequest('Invalid or expired reset link. Please request a new one.');
  await setPasswordHash(user.id, hashPassword(password));
}
