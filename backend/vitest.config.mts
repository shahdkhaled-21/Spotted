import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Tests share one database, so run test files one after another.
    fileParallelism: false,
    testTimeout: 15000,
  },
});
