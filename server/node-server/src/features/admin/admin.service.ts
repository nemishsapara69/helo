import { env } from '../../config/env';
import { badRequest, conflict, unauthorized } from '../../lib/http-error';
import { hashPassword, safeCompare, verifyPassword } from '../../lib/password';
import { signToken, TOKEN_TTL } from '../../lib/jwt';
import {
  claimAdminCredential,
  getAdminCredentialHash,
  hasAdminCredential,
} from '../auth/auth.repo';
import { recordAudit } from './audit.repo';

function envPasscode(): string | undefined {
  const value = env.ADMIN_PASSCODE?.trim();
  return value ? value : undefined;
}

export async function adminStatus(): Promise<{ configured: boolean; usingEnvPasscode: boolean }> {
  const usingEnvPasscode = Boolean(envPasscode());
  const configured = usingEnvPasscode || (await hasAdminCredential());
  return { configured, usingEnvPasscode };
}

export async function claimAdmin(passcode: string): Promise<string> {
  if (envPasscode()) throw conflict('Admin passcode is managed via server environment configuration.');
  if (await hasAdminCredential()) throw conflict('Admin access has already been claimed. Please sign in.');
  if (passcode.trim().length < 6) throw badRequest('Choose an admin passcode of at least 6 characters.');

  await claimAdminCredential(hashPassword(passcode.trim()));
  await recordAudit({ actor: 'admin', action: 'admin.claim' });
  return signToken({ sub: 'admin', type: 'admin' }, TOKEN_TTL.admin);
}

export async function adminLogin(passcode: string): Promise<string> {
  const fromEnv = envPasscode();
  let valid = false;

  if (fromEnv) {
    valid = safeCompare(passcode.trim(), fromEnv);
  } else {
    const stored = await getAdminCredentialHash();
    if (!stored) throw badRequest('Admin access has not been configured yet.');
    valid = verifyPassword(passcode.trim(), stored);
  }

  if (!valid) throw unauthorized('Incorrect admin passcode.');
  await recordAudit({ actor: 'admin', action: 'admin.login' });
  return signToken({ sub: 'admin', type: 'admin' }, TOKEN_TTL.admin);
}
