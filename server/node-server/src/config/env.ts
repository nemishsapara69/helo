import { config } from 'dotenv';
import { resolve } from 'node:path';
import { z } from 'zod';

if (process.env.NODE_ENV !== 'test') {
  config({ path: resolve(process.cwd(), '../../.env'), quiet: true });
}

const booleanFlag = z
  .enum(['true', 'false', '1', '0'])
  .default('false')
  .transform((v) => v === 'true' || v === '1');

const schema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().min(1).default('postgres://helo:helo@localhost:5432/helo'),
  MONGO_URL: z.string().default('mongodb://localhost:27017'),
  MONGO_DB: z.string().default('helo'),
  REDIS_URL: z.string().optional(),
  JWT_SECRET: z.string().min(16).optional(),
  APP_URL: z.string().default('http://localhost:3000'),
  CORS_ORIGIN: z.string().default(''),
  ADMIN_PASSCODE: z.string().optional(),
  GEMINI_API_KEY: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().default(587),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  GMAIL_EMAIL_FROM: z.string().optional(),
  GMAIL_APP_PASSWORD: z.string().optional(),
  EMAIL_LOGO_URL: z.preprocess(
    (value) => typeof value === 'string' && value.trim() === '' ? undefined : value,
    z.string().url().refine((value) => new URL(value).protocol === 'https:', 'Must use HTTPS').optional()
  ),
  MAIL_FROM: z.string().default('Helo <no-reply@helo.example.com>'),
  TURN_URL: z.string().optional(),
  TURN_USERNAME: z.string().optional(),
  TURN_CREDENTIAL: z.string().optional(),
  CHAT_PERSISTENCE: booleanFlag,
  MIGRATIONS_DIR: z.string().optional(),
  SEED_DIR: z.string().optional(),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  LOGS_ACCESS_KEY: z.string().default(''),
});

const parsed = schema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`).join('; ');
  throw new Error(`Invalid environment: ${details}`);
}

const raw = parsed.data;

if (raw.NODE_ENV === 'production' && !raw.JWT_SECRET) {
  throw new Error('JWT_SECRET is required in production.');
}

if (raw.NODE_ENV === 'production' && raw.ADMIN_PASSCODE === undefined) {
  // Not fatal: first-run claim flow is still available.
  console.warn('[env] ADMIN_PASSCODE is not set; admin claim may be available.');
}

export const env = {
  ...raw,
  JWT_SECRET: raw.JWT_SECRET ?? 'dev-only-insecure-secret-change-me',
  isProduction: raw.NODE_ENV === 'production',
  isTest: raw.NODE_ENV === 'test',
  corsOrigins: raw.CORS_ORIGIN.split(',')
    .map((o) => o.trim())
    .filter(Boolean),
  logsAccessKeys: raw.LOGS_ACCESS_KEY.split(',').map((key) => key.trim()).filter(Boolean),
};

export type Env = typeof env;
