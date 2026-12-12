/**
 * Adds ALL of a venue's photos to the database.
 *
 *   npm run photos:add
 *
 * 1. The first run creates one folder per venue in data/photos-original/.
 * 2. Copy each venue's photos (any file names) into its folder and run it again.
 *    Photos are resized, saved in backend and frontend public/photos, and listed for the venue.
 * Only venues with photos in their folder are changed. Accounts are not touched.
 * Run it again after "npm run data:import".
 */
import dotenv from 'dotenv';
import { mkdirSync, readdirSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { createPool } from '../src/db';

dotenv.config();

const root = path.resolve(__dirname, '..', '..');
const originals = path.join(root, 'data', 'photos-original');
const targets = [path.join(root, 'backend', 'public', 'photos'), path.join(root, 'frontend', 'public', 'photos')];

const slug = (name: string) => name.toLowerCase().replace(/['’]/g, '').replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-+|-+$/g, '');

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is not set in backend/.env.');
  for (const dir of targets) mkdirSync(dir, { recursive: true });

  const pool = createPool(url);
  const db = await pool.connect();
  try {
    const { rows: venues } = await db.query('SELECT id, name FROM venues ORDER BY id');
    for (const venue of venues) {
      const folder = slug(venue.name);
      const source = path.join(originals, folder);
      mkdirSync(source, { recursive: true });
      const files = readdirSync(source).sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
      if (files.length === 0) {
        console.log(`no photos   data/photos-original/${folder}`);
        continue;
      }

      const urls: string[] = [];
      for (const file of files) {
        const name = `${folder}-full-${urls.length + 1}.jpg`;
        try {
          // rotate() keeps phone photos upright; location data is not copied.
          const image = await sharp(path.join(source, file))
            .rotate()
            .resize({ width: 1000, height: 1000, fit: 'inside', withoutEnlargement: true })
            .jpeg({ quality: 75 })
            .toBuffer();
          for (const dir of targets) await sharp(image).toFile(path.join(dir, name));
          urls.push(`/photos/${name}`);
        } catch (err) {
          console.warn(`SKIPPED     ${folder}/${file}: ${(err as Error).message}`);
        }
      }
      if (urls.length === 0) continue;

      await db.query('BEGIN');
      await db.query('DELETE FROM photos WHERE venue_id = $1', [venue.id]);
      for (const [i, photoUrl] of urls.entries()) {
        await db.query('INSERT INTO photos (venue_id, url, caption, sort_order) VALUES ($1, $2, $3, $4)', [venue.id, photoUrl, venue.name, i]);
      }
      await db.query('COMMIT');
      console.log(`${String(urls.length).padStart(3)} photos  ${venue.name}`);
    }
  } catch (err) {
    await db.query('ROLLBACK').catch(() => undefined);
    throw err;
  } finally {
    db.release();
    await pool.end();
  }
}

main().catch((err: Error) => {
  console.error(err.message);
  process.exit(1);
});
