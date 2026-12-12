/**
 * Runs before every test file (vitest.config.ts).
 * The tests create and DELETE rows, so they must never run against the real data. This picks the database
 * with chooseTestDatabase() (src/lib/dbSafety.ts) and stops everything if it is a production one:
 *  - TEST_DATABASE_URL is used when it is set, otherwise DATABASE_URL, which must then be on this computer;
 *  - the database in PRODUCTION_DATABASE_URL, and NODE_ENV=production, are refused.
 */
import dotenv from 'dotenv';
import { chooseTestDatabase } from '../src/lib/dbSafety';

dotenv.config(); // so TEST_DATABASE_URL and PRODUCTION_DATABASE_URL can live in backend/.env

const url = chooseTestDatabase(process.env);
if (url) process.env.DATABASE_URL = url;
// Tests build their own apps with explicit limits; the default limits must not interfere with them.
process.env.RATE_LIMIT_DISABLED = 'true';
process.env.JWT_SECRET ??= 'test-secret-used-only-by-the-test-suite';