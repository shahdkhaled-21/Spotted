/**
 * Creates the tables (db/schema.sql) and loads the placeholder data (db/seed.sql).
 *   npm run db:setup     -> schema + seed
 *   npm run db:schema    -> schema only
 * Safe to re-run: schema.sql drops the existing Spotted tables first, so a
 * second run resets the database to the placeholder data. Development only:
 * never point DATABASE_URL at real data.
 */
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';

dotenv.config();

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env first.');

  const pool = new Pool({ connectionString: url });
  const read = (file: string) => readFileSync(path.resolve(__dirname, '..', 'db', file), 'utf8');
  try {
    await pool.query(read('schema.sql'));
    console.log('Schema created.');
    if (!process.argv.includes('--no-seed')) {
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