import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@shared': path.resolve(__dirname, '../../shared'),
      '@': path.resolve(__dirname, './src'),
    },
  },
  test: {
    globals: true,
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    testTimeout: 20_000,
    hookTimeout: 30_000,
    // Integration suites share one Postgres database and truncate between
    // tests, so files must never run in parallel.
    pool: 'forks',
    fileParallelism: false,
    sequence: { concurrent: false },
    env: {
      NODE_ENV: 'test',
      JWT_SECRET: 'test-secret-0123456789-abcdefghijklmnop',
      DATABASE_URL:
        process.env.TEST_DATABASE_URL ??
        process.env.DATABASE_URL ??
        'postgres://helo:helo@localhost:55432/helo_test',
      LOG_LEVEL: 'error',
      APP_URL: 'http://localhost:3000',
    },
  },
});
