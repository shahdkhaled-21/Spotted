/**
 * Hardening tests (N-2, N-3): rate limits, security headers, request rules, production configuration and
 * the guards that protect real data. No database needed (an in-memory PostgreSQL emulator stands in).
 */
import bcrypt from 'bcryptjs';
import { newDb } from 'pg-mem';
import request from 'supertest';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { loadConfig, type Config } from '../src/config';
import { withSecureSsl } from '../src/db';
import {
  assertCanApplySchema,
  chooseTestDatabase,
  parseDbUrl,
  productionReason,
  sameDatabase,
} from '../src/lib/dbSafety';

const baseConfig: Config = {
  nodeEnv: 'test',
  isProduction: false,
  port: 0,
  databaseUrl: 'postgresql://localhost/none',
  jwtSecret: 'test-secret-used-only-by-the-test-suite',
  jwtExpiresIn: '7d',
  frontendOrigins: ['http://localhost:5173'],
  crowdStaleMinutes: 120,
  crowdReportCooldownMinutes: 10,
  trustProxy: 0,
  rateLimits: {
    enabled: true,
    general: { windowMs: 60_000, max: 1000 },
    login: { windowMs: 60_000, max: 1000 },
    register: { windowMs: 60_000, max: 1000 },
  },
};
const withLimits = (over: Partial<Config['rateLimits']>): Config => ({ ...baseConfig, rateLimits: { ...baseConfig.rateLimits, ...over } });

let pool: import('pg').Pool;
beforeAll(async () => {
  const db = newDb();
  db.public.none(`CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, email_verified BOOLEAN NOT NULL DEFAULT FALSE, verification_token_hash TEXT, verification_expires_at TIMESTAMPTZ, reset_token_hash TEXT, reset_expires_at TIMESTAMPTZ);`);
  const hash = bcrypt.hashSync('longenough1', 4);
  db.public.none(`INSERT INTO users (name, email, password_hash) VALUES ('Real', 'real@example.test', '${hash}')`);
  const { Pool } = db.adapters.createPg();
  pool = new Pool();
});

const login = (app: ReturnType<typeof createApp>, password: string) =>
  request(app).post('/api/auth/login').send({ email: 'real@example.test', password });

describe('rate limits', () => {
  it('the general limit returns 429 in the standard error shape, with Retry-After and CORS headers', async () => {
    const app = createApp({ pool, config: withLimits({ general: { windowMs: 60_000, max: 3 } }) });
    for (let i = 0; i < 3; i++) expect((await request(app).get('/api/nothing-here')).status).toBe(404);
    const res = await request(app).get('/api/nothing-here').set('Origin', 'http://localhost:5173');
    expect(res.status).toBe(429);
    expect(res.body.error.code).toBe('RATE_LIMITED');
    expect(res.body.error.message).toBeTypeOf('string');
    expect(res.body.error.details[0].retryAfterSeconds).toBeGreaterThan(0);
    expect(Number(res.headers['retry-after'])).toBeGreaterThan(0);
    // the browser can only show the message if the 429 carries the CORS header
    expect(res.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('never limits /api/health (uptime checks)', async () => {
    const app = createApp({ pool, config: withLimits({ general: { windowMs: 60_000, max: 1 } }) });
    for (let i = 0; i < 5; i++) expect((await request(app).get('/api/health')).status).toBe(200);
  });

  it('login: only FAILED attempts count, then 429', async () => {
    const app = createApp({ pool, config: withLimits({ login: { windowMs: 60_000, max: 2 } }) });
    for (let i = 0; i < 5; i++) expect((await login(app, 'longenough1')).status).toBe(200); // correct passwords are free
    expect((await login(app, 'wrong-1')).status).toBe(401);
    expect((await login(app, 'wrong-2')).status).toBe(401);
    const blocked = await login(app, 'wrong-3');
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });

  it('register: the Nth account from one address is accepted, the next one gets 429', async () => {
    const app = createApp({ pool, config: withLimits({ register: { windowMs: 60_000, max: 2 } }) });
    const reg = (n: number) => request(app).post('/api/auth/register').send({ name: 'T', email: `limit-${n}@example.test`, password: 'longenough1' });
    expect((await reg(1)).status).toBe(201);
    expect((await reg(2)).status).toBe(201);
    const blocked = await reg(3);
    expect(blocked.status).toBe(429);
    expect(blocked.body.error.code).toBe('RATE_LIMITED');
  });

  it('each app has its own counters, and RATE_LIMIT_DISABLED turns the limits off', async () => {
    const off = createApp({ pool, config: { ...withLimits({ general: { windowMs: 60_000, max: 1 } }), rateLimits: { ...baseConfig.rateLimits, enabled: false } } });
    for (let i = 0; i < 4; i++) expect((await request(off).get('/api/nothing-here')).status).toBe(404);
  });
});

describe('request rules and headers', () => {
  let app: ReturnType<typeof createApp>;
  beforeAll(() => {
    app = createApp({ pool, config: baseConfig });
  });

  it('sends security headers and hides the framework name', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['strict-transport-security']).toBeDefined();
  });

  it('keeps photos loadable from the frontend origin (cross-origin resource policy)', async () => {
    const res = await request(app).get('/api/health');
    expect(res.headers['cross-origin-resource-policy']).toBe('cross-origin');
  });

  it('rejects a body that is not JSON with 415', async () => {
    const res = await request(app).post('/api/auth/login').set('Content-Type', 'text/plain').send('email=a&password=b');
    expect(res.status).toBe(415);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('rejects a body over 100 kb with 413 (not a 500)', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'a@example.test', password: 'x'.repeat(150_000) });
    expect(res.status).toBe(413);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('answers malformed JSON with 400 and an unknown API path with a JSON 404', async () => {
    const bad = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{oops');
    expect(bad.status).toBe(400);
    const missing = await request(app).get('/api/does-not-exist');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
  });

  it('protected routes answer 401 for a missing, bad or expired token', async () => {
    const jwt = (await import('jsonwebtoken')).default;
    const expired = jwt.sign({}, baseConfig.jwtSecret, { subject: '1', expiresIn: -10 });
    for (const header of [undefined, 'Bearer nonsense', `Bearer ${expired}`]) {
      const r = request(app).get('/api/me');
      const res = await (header ? r.set('Authorization', header) : r);
      expect(res.status).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    }
  });

  it('password limits: 8 characters minimum, 72 bytes maximum, hash never returned', async () => {
    const reg = (password: string, n: string) => request(app).post('/api/auth/register').send({ name: 'P', email: `pw-${n}@example.test`, password });
    expect((await reg('1234567', 'a')).status).toBe(400);
    expect((await reg('x'.repeat(73), 'b')).status).toBe(400);
    const ok = await reg('x'.repeat(72), 'c');
    expect(ok.status).toBe(201);
    expect(JSON.stringify(ok.body)).not.toMatch(/hash|\$2[aby]\$/);
  });
});

describe('production configuration is checked at start-up', () => {
  const saved = { ...process.env };
  afterEach(() => {
    for (const k of Object.keys(process.env)) if (!(k in saved)) delete process.env[k];
    Object.assign(process.env, saved);
  });
  const prod = (over: Record<string, string | undefined> = {}) => {
    Object.assign(process.env, {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://u:p@db.example-host.com:5432/spotted?sslmode=verify-full',
      JWT_SECRET: 'f3a9c1d27b8e4a6059d1c3e7b2a48f60d5c91e3b7a2f4c08',
      CORS_ORIGIN: 'https://spotted.example-host.com',
    }, over);
    for (const [k, v] of Object.entries(over)) if (v === undefined) delete process.env[k];
    delete process.env.ALLOW_DB_RESET; delete process.env.RATE_LIMIT_DISABLED;
    for (const [k, v] of Object.entries(over)) if (v !== undefined) process.env[k] = v;
    return loadConfig();
  };

  it('accepts a safe production setup and trusts one proxy by default', () => {
    const c = prod();
    expect(c.isProduction).toBe(true);
    expect(c.trustProxy).toBe(1);
    expect(c.rateLimits.enabled).toBe(true);
  });
  it('refuses a short or example-looking JWT_SECRET', () => {
    expect(() => prod({ JWT_SECRET: 'short-but-sixteen-chars' })).toThrow(/at least 32/);
    expect(() => prod({ JWT_SECRET: 'please-change-me-to-something-long-and-random-1234' })).toThrow(/example/);
  });
  it('refuses a missing, wildcard, http or localhost CORS_ORIGIN', () => {
    expect(() => prod({ CORS_ORIGIN: undefined })).toThrow(/CORS_ORIGIN must be set/);
    expect(() => prod({ CORS_ORIGIN: '*' })).toThrow(/not allowed in production/);
    expect(() => prod({ CORS_ORIGIN: 'http://spotted.example-host.com' })).toThrow(/https/);
    expect(() => prod({ CORS_ORIGIN: 'https://localhost:5173' })).toThrow(/not allowed in production/);
  });
  it('refuses a localhost database, ALLOW_DB_RESET and disabled rate limits', () => {
    expect(() => prod({ DATABASE_URL: 'postgresql://postgres:x@localhost:5432/spotted' })).toThrow(/not at localhost/);
    expect(() => prod({ ALLOW_DB_RESET: 'true' })).toThrow(/ALLOW_DB_RESET/);
    expect(() => prod({ RATE_LIMIT_DISABLED: 'true' })).toThrow(/RATE_LIMIT_DISABLED/);
  });
  it('removes a trailing slash from CORS_ORIGIN (it would never match the browser)', () => {
    expect(prod({ CORS_ORIGIN: 'https://spotted.example-host.com/' }).frontendOrigins).toEqual(['https://spotted.example-host.com']);
  });
});

describe('guards that protect real data', () => {
  const PROD = 'postgresql://u:secret@db.prod-host.com:5432/spotted_prod?sslmode=verify-full';
  it('recognises the same database whatever the user, password or options', () => {
    expect(sameDatabase(PROD, 'postgres://other:pw@DB.PROD-HOST.com/spotted_prod')).toBe(true);
    expect(sameDatabase(PROD, 'postgresql://u:secret@db.prod-host.com:5432/spotted_staging')).toBe(false);
    expect(parseDbUrl('not a url')).toBeNull();
  });
  it('productionReason: NODE_ENV or PRODUCTION_DATABASE_URL', () => {
    expect(productionReason(PROD, { NODE_ENV: 'production' })).toMatch(/NODE_ENV/);
    expect(productionReason(PROD, { PRODUCTION_DATABASE_URL: PROD })).toMatch(/PRODUCTION_DATABASE_URL/);
    expect(productionReason(PROD, {})).toBeNull();
  });
  it('the test suite refuses production and remote databases it was not told to use', () => {
    expect(() => chooseTestDatabase({ NODE_ENV: 'production', DATABASE_URL: 'postgresql://localhost/x' })).toThrow(/NODE_ENV/);
    expect(() => chooseTestDatabase({ DATABASE_URL: PROD, PRODUCTION_DATABASE_URL: PROD })).toThrow(/production database/);
    expect(() => chooseTestDatabase({ TEST_DATABASE_URL: PROD, PRODUCTION_DATABASE_URL: PROD })).toThrow(/production database/);
    expect(() => chooseTestDatabase({ DATABASE_URL: PROD })).toThrow(/TEST_DATABASE_URL/);
    expect(chooseTestDatabase({ DATABASE_URL: 'postgresql://postgres:x@localhost:5432/spotted' })).toContain('localhost');
    expect(chooseTestDatabase({ DATABASE_URL: PROD, TEST_DATABASE_URL: 'postgresql://t@db.test-host.com/t' })).toContain('test-host');
    expect(chooseTestDatabase({})).toBeUndefined();
  });
  it('the schema (which drops all tables) needs ALLOW_DB_RESET, and never runs on a production database with tables', () => {
    const dev = { url: 'postgresql://localhost/spotted', withSeed: true };
    expect(() => assertCanApplySchema({ ...dev, env: {}, hasTables: true })).toThrow(/ALLOW_DB_RESET/);
    expect(() => assertCanApplySchema({ ...dev, env: { ALLOW_DB_RESET: 'true' }, hasTables: true })).not.toThrow();
    expect(() => assertCanApplySchema({ ...dev, env: {}, hasTables: false })).not.toThrow(); // empty database
    expect(() => assertCanApplySchema({ url: PROD, env: { NODE_ENV: 'production', ALLOW_DB_RESET: 'true' }, hasTables: true, withSeed: false })).toThrow(/never reset/);
    expect(() => assertCanApplySchema({ url: PROD, env: { NODE_ENV: 'production' }, hasTables: false, withSeed: true })).toThrow(/seed/);
    expect(() => assertCanApplySchema({ url: PROD, env: { NODE_ENV: 'production' }, hasTables: false, withSeed: false })).not.toThrow(); // first production setup
  });
  it('a remote database connection is upgraded to sslmode=verify-full, a local one is left alone', () => {
    expect(withSecureSsl('postgresql://u:p@db.host.com/x')).toContain('sslmode=verify-full');
    expect(withSecureSsl('postgresql://u:p@db.host.com/x?sslmode=require')).toContain('sslmode=verify-full');
    expect(withSecureSsl('postgresql://u:p@db.host.com/x?sslmode=require')).not.toContain('require');
    expect(withSecureSsl('postgresql://postgres:p@localhost:5432/x')).toBe('postgresql://postgres:p@localhost:5432/x');
  });
});