/**
 * Creates the schema and loads seed data into the TEST database only.
 *
 *   npm run test:db:setup
 *
 * Reads TEST_DATABASE_URL from backend/.env (or the environment) and runs
 * scripts/db-setup.ts against that database. Never touches DATABASE_URL.
 *
 * Safety: db-setup.ts already refuses to run on a database that has tables
 * unless ALLOW_DB_RESET=true, and refuses production databases. spotted_test
 * is empty and local, so this always works.
 */
import { spawnSync } from 'node:child_process';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) {
  console.error('TEST_DATABASE_URL is not set.');
  console.error('Add it to backend/.env (copy from .env.example) and point it at a throwaway test database.');
  console.error('Example: TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/spotted_test');
  process.exit(1);
}

const result = spawnSync('npx', ['tsx', 'scripts/db-setup.ts'], {
  env: { ...process.env, DATABASE_URL: testUrl },
  stdio: 'inherit',
});

process.exit(result.status ?? 1);