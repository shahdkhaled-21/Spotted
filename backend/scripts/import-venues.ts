/**
 * Turns the team's spreadsheet (data/venues.csv) into venues, opening hours,
 * photos, amenities and data_provenance rows (DATA-4).
 *
 *   npm run data:check                       validate only, writes nothing
 *   npm run data:import -- --reset           empty database -> schema + real venues
 *   npm run data:import                      add the venues to a database that already has the schema
 *   options: --file <path>   (default: ../data/venues.csv)
 *
 * The fictional seed (npm run db:setup) is kept SEPARATE so the tests keep working:
 * use a second database for the real data, for example
 *   psql -U postgres -c "CREATE DATABASE spotted_real;"
 *   DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/spotted_real npm run data:import -- --reset
 * and point DATABASE_URL in backend/.env at it when you want the app to show real venues.
 */
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { Pool, type PoolClient } from 'pg';
import { AMENITIES, CATEGORIES, parseCsv, summarize, validateRows, type ImportVenue } from './lib/venueCsv';

dotenv.config();

const args = process.argv.slice(2);
const flag = (name: string) => args.includes(name);
const option = (name: string) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
};

/** updated_at: NULL for an unavailable group, otherwise the collection date at noon in Cairo. */
const UPDATED_AT = `CASE WHEN $4::data_quality_label = 'unavailable' THEN NULL
                         ELSE ($1::date + time '12:00') AT TIME ZONE 'Africa/Cairo' END`;

async function insertVenue(db: PoolClient, v: ImportVenue): Promise<number> {
  const exists = await db.query('SELECT 1 FROM venues WHERE lower(name) = lower($1)', [v.name]);
  if ((exists.rowCount ?? 0) > 0) throw new Error(`Line ${v.line}: a venue named "${v.name}" is already in the database.`);

  const addr = v.address.quality === 'unavailable' ? null : v.address.value;
  const contact = v.contact.quality === 'unavailable' ? null : v.contact.value;
  const price = v.prices.quality === 'unavailable' ? null : v.prices.value;
  const { rows } = await db.query(
    `INSERT INTO venues (name, category_id, description, address, latitude, longitude, phone, website,
                         price_level, price_min_egp, price_max_egp)
     VALUES ($1, (SELECT id FROM categories WHERE name = $2), $3, $4, $5, $6, $7, $8, $9, $10, $11)
     RETURNING id`,
    [v.name, v.category, v.description, addr, v.latitude, v.longitude, contact?.phone ?? null, contact?.website ?? null,
     price?.level ?? null, price?.minEgp ?? null, price?.maxEgp ?? null],
  );
  const id: number = rows[0].id;

  if (v.hours.quality !== 'unavailable') {
    for (const d of v.hours.value) {
      await db.query(
        'INSERT INTO opening_hours (venue_id, weekday, opens_at, closes_at, is_closed) VALUES ($1, $2, $3, $4, $5)',
        [id, d.weekday, d.opensAt, d.closesAt, d.isClosed],
      );
    }
  }
  if (v.amenities.quality !== 'unavailable') {
    await db.query(
      'INSERT INTO venue_amenities (venue_id, amenity_id) SELECT $1, id FROM amenities WHERE name = ANY($2::text[])',
      [id, v.amenities.value],
    );
  }
  if (v.photos.quality !== 'unavailable') {
    await db.query('INSERT INTO photos (venue_id, url, caption, sort_order) VALUES ($1, $2, $3, 0)', [id, v.photos.value.url, v.photos.value.caption]);
  }

  const groups = [
    ['address', v.address], ['opening_hours', v.hours], ['prices', v.prices],
    ['amenities', v.amenities], ['contact', v.contact], ['photos', v.photos],
  ] as const;
  for (const [group, g] of groups) {
    await db.query(
      `INSERT INTO data_provenance (venue_id, field_group, quality_label, source_note, updated_at)
       VALUES ($2, $3::field_group, $4::data_quality_label, $5, ${UPDATED_AT})`,
      [v.collectedOn, id, group, g.quality, g.source ?? (g.quality === 'unavailable' ? 'No value recorded' : null)],
    );
  }
  return id;
}

async function main() {
  const file = path.resolve(option('--file') ?? path.resolve(__dirname, '..', '..', 'data', 'venues.csv'));
  let text: string;
  try {
    text = readFileSync(file, 'utf8');
  } catch {
    throw new Error(`Cannot read ${file}. Pass the file with --file <path>.`);
  }

  const today = new Date().toISOString().slice(0, 10);
  const { venues, errors, warnings } = validateRows(parseCsv(text), today);
  for (const w of warnings) console.warn(`warning  line ${w.line}${w.column ? ` [${w.column}]` : ''}: ${w.message}`);
  if (errors.length > 0) {
    for (const e of errors) console.error(`ERROR    line ${e.line}${e.column ? ` [${e.column}]` : ''}: ${e.message}`);
    console.error(`\n${errors.length} problem(s) found. Nothing was imported. Fix the CSV and run again.`);
    process.exit(1);
  }
  console.log(`${path.basename(file)} is valid.`);
  for (const line of summarize(venues)) console.log(line);
  if (flag('--dry-run')) {
    console.log('\nDry run: nothing was written to the database.');
    return;
  }

  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set. Copy .env.example to .env first.');
  const pool = new Pool({ connectionString: url });
  const client = await pool.connect();
  try {
    if (flag('--reset')) {
      await client.query(readFileSync(path.resolve(__dirname, '..', 'db', 'schema.sql'), 'utf8'));
      console.log('Schema recreated (all previous data in this database is gone).');
    } else {
      const fictional = await client.query("SELECT count(*)::int AS n FROM venues WHERE name LIKE '%(fictional)'");
      if (fictional.rows[0].n > 0) {
        throw new Error(
          'This database holds the fictional seed venues. Real venues go in a separate database ' +
            '(see the top of scripts/import-venues.ts), or use --reset to replace everything.',
        );
      }
    }

    await client.query('BEGIN');
    for (const c of CATEGORIES) await client.query('INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [c]);
    for (const a of AMENITIES) await client.query('INSERT INTO amenities (name) VALUES ($1) ON CONFLICT (name) DO NOTHING', [a]);
    if (flag('--reset')) {
      // Development login so the app can be used (documented in backend/README.md).
      const hash = await bcrypt.hash('SpottedDev#2026', 10);
      await client.query("INSERT INTO users (name, email, password_hash) VALUES ('Dev User', 'dev@spotted.example', $1)", [hash]);
    }
    const ids: number[] = [];
    for (const v of venues) ids.push(await insertVenue(client, v));
    await client.query('COMMIT');
    console.log(`\nImported ${ids.length} venue(s) (ids ${ids[0]} to ${ids[ids.length - 1]}).`);
  } catch (err) {
    await client.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((err: { code?: string; message?: string }) => {
  console.error(err.message || err.code || err);
  if (err.code === '42P01') console.error('The tables do not exist yet. Run again with --reset, or run: npm run db:schema');
  if (err.code === 'ECONNREFUSED') console.error('PostgreSQL is not running or DATABASE_URL has the wrong host or port.');
  if (err.code === '3D000') console.error('The database does not exist yet. Create it first with CREATE DATABASE.');
  process.exit(1);
});