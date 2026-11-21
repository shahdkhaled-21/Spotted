/**
 * Creates the tables (db/schema.sql) and loads the placeholder data (db/seed.sql).
 *   npm run db:setup     -> schema + seed
 *   npm run db:schema    -> schema only
 * WARNING: schema.sql drops existing Spotted tables first.
 */
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Pool } from 'pg';

dotenv.config();

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env first.');

  const isCloud =
    url.includes('neon.tech') ||
    url.includes('supabase.co') ||
    url.includes('render.com') ||
    url.includes('aivencloud.com') ||
    url.includes('sslmode=require');
  const pool = new Pool({
    connectionString: url,
    ssl: isCloud ? { rejectUnauthorized: false } : undefined,
  });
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

main().catch((err) => {
  console.error('Database setup failed:', err.message);
  process.exit(1);
});
