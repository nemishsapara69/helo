import { defineConfig, devices } from '@playwright/test';

const WEB_PORT = Number(process.env.E2E_WEB_PORT ?? 4173);
const API_PORT = Number(process.env.E2E_API_PORT ?? 3100);
const WEB_ORIGIN = `http://127.0.0.1:${WEB_PORT}`;
const API_ORIGIN = `http://127.0.0.1:${API_PORT}`;

const E2E_DATABASE_URL =
  process.env.E2E_DATABASE_URL ?? 'postgres://helo:helo@localhost:55432/helo_e2e';

export default defineConfig({
  testDir: '.',
  globalSetup: './global-setup.ts',
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  outputDir: 'test-results',
  use: {
    baseURL: WEB_ORIGIN,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: [
    {
      command: 'npm --prefix ../server/node-server run start:e2e',
      url: `${API_ORIGIN}/health/live`,
      timeout: 60_000,
      reuseExistingServer: false,
      env: {
        NODE_ENV: 'test',
        PORT: String(API_PORT),
        DATABASE_URL: E2E_DATABASE_URL,
        JWT_SECRET: 'e2e-only-secret-0123456789abcdefghij',
        APP_URL: WEB_ORIGIN,
        CORS_ORIGIN: WEB_ORIGIN,
        LOG_LEVEL: 'error',
        CHAT_PERSISTENCE: 'false',
        GMAIL_EMAIL_FROM: '',
        GMAIL_APP_PASSWORD: '',
        SMTP_HOST: '127.0.0.1',
        SMTP_PORT: process.env.E2E_SMTP_PORT ?? '1025',
        SMTP_USER: '',
        SMTP_PASS: '',
      },
    },
    {
      command: `npm --prefix ../client run build && npm --prefix ../client run start -- --port ${WEB_PORT} --hostname 127.0.0.1`,
      url: `${WEB_ORIGIN}/`,
      timeout: 120_000,
      reuseExistingServer: false,
      env: {
        API_PROXY_TARGET: API_ORIGIN,
        NEXT_PUBLIC_API_URL: API_ORIGIN,
        NEXT_PUBLIC_SOCKET_URL: API_ORIGIN,
      },
    },
  ],
});
