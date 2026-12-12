/**
 * Creates the schema and loads seed data into the TEST database only.
 *
 *   npm run test:db:setup
 *
 * Reads TEST_DATABASE_URL from backend/.env (or the environment) and runs
 * scripts/db-setup.ts against that database. Never touches DATABASE_URL.
 *
 * Safety:
 *   - ALLOW_DB_RESET=true is set only for this command and only against the
 *     test database URL, so repeated runs are idempotent.
 *   - The production database is never touched: the script parses TEST_DATABASE_URL
 *     and refuses to continue if it equals PRODUCTION_DATABASE_URL.
 *
 * Safe to run twice: the second run drops and recreates the Spotted tables in
 * the empty, local test database only.
 */
import { parseDbUrl, isLocalHost, isSameDatabase } from '../src/lib/dbSafety';
import { spawnSync } from 'node:child_process';
import { Pool } from 'pg';

async function ensureTestDatabase(testUrl: string): Promise<void> {
  const target = parseDbUrl(testUrl);
  if (!target) {
    throw new Error(`TEST_DATABASE_URL is not a valid connection string: ${testUrl}`);
  }

  // Connect to the default 'postgres' database on the same server to create spotted_test if missing.
  const adminUrl = `postgresql://postgres:postgres@${target.host}:${target.port || '5432'}/postgres`;
  const pool = new Pool({ connectionString: adminUrl });
  try {
    const { rows } = await pool.query(
      "SELECT 1 FROM pg_database WHERE datname = $1",
      [target.name],
    );
    if (rows.length === 0) {
      await pool.query(`CREATE DATABASE "${target.name}"`);
      console.log(`Created database '${target.name}'.`);
    } else {
      console.log(`Database '${target.name}' already exists.`);
    }
  } finally {
    await pool.end();
  }
}

async function main(): Promise<void> {
  const testUrl = process.env.TEST_DATABASE_URL;
  if (!testUrl) {
    console.error('TEST_DATABASE_URL is not set.');
    console.error('Add it to backend/.env (copy from .env.example) and point it at a throwaway test database.');
    console.error('Example: TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/spotted_test');
    process.exit(1);
  }

  // Never run against the production database, even by mistake.
  const prodUrl = process.env.PRODUCTION_DATABASE_URL;
  if (prodUrl && parseDbUrl(testUrl)?.host === parseDbUrl(prodUrl)?.host && parseDbUrl(testUrl)?.name === parseDbUrl(prodUrl)?.name) {
    console.error('Refusing to run test setup against the production database (PRODUCTION_DATABASE_URL).');
    process.exit(1);
  }

  const testTarget = parseDbUrl(testUrl);
  if (!testTarget || !isLocalHost(testTarget.host)) {
    console.error('Refusing: TEST_DATABASE_URL must point at localhost or 127.0.0.1.');
    process.exit(1);
  }

  // TEST_DATABASE_URL must differ from DATABASE_URL. Same host+port+database is refused;
  // same host with a different database name is fine.
  const dbUrl = process.env.DATABASE_URL;
  if (dbUrl && isSameDatabase(testUrl, dbUrl)) {
    console.error('Refusing: TEST_DATABASE_URL must not be the same as DATABASE_URL. If you need the same host, use a different database name (e.g., spotted_test vs spotted).');
    process.exit(1);
  }

  await ensureTestDatabase(testUrl);
  console.log('About to spawn db-setup.ts against test database.');

  const result = spawnSync('npx', ['tsx', 'scripts/db-setup.ts'], {
    env: { ...process.env, DATABASE_URL: testUrl, ALLOW_DB_RESET: 'true' },
    stdio: 'inherit',
  });
  console.log('db-setup.ts exited with status:', result.status);
  console.log('db-setup stderr:', result.stderr?.toString() ?? '(none)');

  process.exit(result.status ?? 1);
}

main().catch((err) => {
  console.error(err.message || err);
  process.exit(1);
});