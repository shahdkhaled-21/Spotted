/**
 * Creates the tables (db/schema.sql) and loads the placeholder data (db/seed.sql).
 *   npm run db:setup     -> schema + seed
 *   npm run db:schema    -> schema only
 * schema.sql drops the existing Spotted tables first, so running this on a database that already has
 * tables DELETES ALL ITS DATA. Because of that:
 *  - on a database that already has tables it only runs with ALLOW_DB_RESET=true (development only);
 *  - it never touches a production database that already has tables, and never loads the placeholder
 *    seed into production (NODE_ENV=production, or PRODUCTION_DATABASE_URL in your local .env).
 * On an EMPTY database `npm run db:schema` is always allowed (this is how the production tables are created).
 */
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createPool } from '../src/db';
import { assertCanApplySchema } from '../src/lib/dbSafety';

dotenv.config();

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env first.');

  const pool = createPool(url);
  const read = (file: string) => readFileSync(path.resolve(__dirname, '..', 'db', file), 'utf8');
  try {
    const withSeed = !process.argv.includes('--no-seed');
    const { rows } = await pool.query(
      "SELECT (to_regclass('public.users') IS NOT NULL OR to_regclass('public.venues') IS NOT NULL) AS has_tables",
    );
    assertCanApplySchema({ url, env: process.env, hasTables: rows[0].has_tables, withSeed });
    await pool.query(read('schema.sql'));
    console.log('Schema created.');
    if (withSeed) {
      await pool.query(read('seed.sql'));
      console.log('Seed data loaded (8 fictional venues, 1 dev user).');
    }
  } finally {
    await pool.end();
  }
}

/** Plain-language hints for the three mistakes people make most often. */
function hint(err: { code?: string }): string {
  if (err.code === 'ECONNREFUSED') return 'PostgreSQL is not running or DATABASE_URL has the wrong host or port.';
  if (err.code === '3D000') return 'The database does not exist yet. Create it first: psql -U postgres -c "CREATE DATABASE spotted;"';
  if (err.code === '28P01') return 'Wrong password in DATABASE_URL (URL-encode special characters such as @ as %40).';
  return '';
}

main().catch((err) => {
  console.error('Database setup failed:', err.message || err.code || err);
  const tip = hint(err);
  if (tip) console.error(tip);
  process.exit(1);
});