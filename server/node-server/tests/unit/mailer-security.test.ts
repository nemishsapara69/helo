import { describe, expect, it, vi } from 'vitest';
import { env } from '../../src/config/env';
import { logger } from '../../src/lib/logger';
import { logResetLink } from '../../src/lib/mailer';

describe('password reset logging', () => {
  it('never emits the reset token to logs in production', () => {
    const original = env.isProduction;
    env.isProduction = true;
    const info = vi.spyOn(logger, 'info').mockImplementation(() => undefined);
    const consoleLog = vi.spyOn(console, 'log').mockImplementation(() => undefined);
    try {
      logResetLink('person@example.test', 'https://example.test/reset?token=secret-token');
      expect(JSON.stringify(info.mock.calls)).not.toContain('secret-token');
      expect(JSON.stringify(consoleLog.mock.calls)).not.toContain('secret-token');
    } finally {
      env.isProduction = original;
      info.mockRestore();
      consoleLog.mockRestore();
    }
  });
});
