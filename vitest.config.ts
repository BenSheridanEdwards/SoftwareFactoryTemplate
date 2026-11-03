import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: 'scripts',
          environment: 'node',
          include: ['scripts/**/*.test.ts'],
          globals: true,
          globalSetup: 'scripts/jest-global-setup.mjs',
          setupFiles: ['scripts/vitest-console.setup.ts'],
          testTimeout: 60_000,
        },
      },
    ],
  },
});
