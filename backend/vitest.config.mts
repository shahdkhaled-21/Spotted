import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Runs before every test file: picks the test database and refuses a production one.
    setupFiles: ['./tests/setup.ts'],
  },
});
