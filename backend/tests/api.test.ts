/**
 * API tests for Nada's endpoints (all under /api).
 * They need the database created and seeded first:  npm run db:setup
 * (They only read the seed data and create/delete their own temporary users.)
 */
import express from 'express';
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import { errorHandler } from '../src/errors';
import { requireAuth } from '../src/middleware/auth';
import { getVenueSummaries } from '../src/routes/venues';

process.env.JWT_SECRET ??= 'test-secret-used-only-by-the-test-suite';

const config = loadConfig();
const pool = new Pool({ connectionString: config.databaseUrl });
const app = createApp({ pool, config }); // real clock

/** App whose clock is fixed, so "open now" results are predictable. */
const appAt = (iso: string) => createApp({ pool, config, now: () => new Date(iso) });

const ids = (res: request.Response) =>
  res.body.data.map((v: { id: number }) => v.id).sort((a: number, b: number) => a - b);
const TEST_EMAIL = `test-${Date.now()}@example.test`;

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE 'test-%@example.test'");
  await pool.end();
});

describe('GET /health', () => {
  it('returns ok when the database answers', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});

describe('API prefix and catalog (BE-1)', () => {
  it('answers under /api and returns 404 for the old paths without /api', async () => {
    expect((await request(app).get('/api/health')).status).toBe(200);
    for (const old of ['/health', '/venues', '/categories', '/amenities']) {
      const res = await request(app).get(old);
      expect(res.status).toBe(404);
      expect(res.body.error.code).toBe('NOT_FOUND');
    }
  });

  it('GET /api/categories returns { data: [{ id, name }] } sorted by name', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    for (const c of res.body.data) {
      expect(Object.keys(c).sort()).toEqual(['id', 'name']);
      expect(c.id).toBeTypeOf('number');
      expect(c.name).toBeTypeOf('string');
    }
    const names: string[] = res.body.data.map((c: { name: string }) => c.name);
    expect(names).toEqual([...names].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0)));
    expect(names).toContain('Cafe');
  });

  it('GET /api/amenities returns { data: [{ id, name }] }', async () => {
    const res = await request(app).get('/api/amenities');
    expect(res.status).toBe(200);
    expect(res.body.data.length).toBeGreaterThan(0);
    expect(res.body.data.map((a: { name: string }) => a.name)).toContain('Wi-Fi');
  });

  it('allows the frontend origin, including the Authorization header (CORS)', async () => {
    const origin = config.frontendOrigins[0];
    const res = await request(app)
      .options('/api/venues')
      .set('Origin', origin)
      .set('Access-Control-Request-Method', 'GET')
      .set('Access-Control-Request-Headers', 'authorization');
    expect(res.headers['access-control-allow-origin']).toBe(origin);
    expect(res.headers['access-control-allow-headers'].toLowerCase()).toContain('authorization');
  });
});

describe('GET /venues filters', () => {
  it('lists all seeded venues with labels', async () => {
    const res = await request(app).get('/api/venues');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(8);
    const first = res.body.data[0];
    expect(first).toHaveProperty('openNowQuality');
    expect(first).toHaveProperty('priceQuality');
    expect(first).toHaveProperty('crowd');
    expect(first).toHaveProperty('primaryPhotoUrl');
  });

  it('puts total, limit and offset at the top level (no nested meta.total)', async () => {
    const res = await request(app).get('/api/venues');
    expect(res.body).toMatchObject({ total: 8, limit: 50, offset: 0 });
    expect(res.body.meta).toBeUndefined();
  });

  it('each summary has exactly the contract fields', async () => {
    const res = await request(app).get('/api/venues');
    for (const v of res.body.data) {
      expect(Object.keys(v).sort()).toEqual(
        ['category', 'crowd', 'id', 'location', 'name', 'openNow', 'openNowQuality',
         'priceLevel', 'priceQuality', 'primaryPhotoUrl'].sort(),
      );
      expect(Object.keys(v.crowd).sort()).toEqual(['quality', 'sourceNote', 'updatedAt', 'value']);
    }
  });

  it('combines category, amenities and price filters', async () => {
    const res = await request(app).get('/api/venues?category=cafe&amenities=wi-fi&priceMax=2');
    expect(res.status).toBe(200);
    expect(ids(res)).toEqual([1, 4, 8]);
  });

  it('requires ALL requested amenities', async () => {
    const res = await request(app).get('/api/venues?amenities=Wi-Fi,Quiet zone');
    expect(ids(res)).toEqual([2, 5]);
  });

  it('matches text against name, category and description', async () => {
    expect(ids(await request(app).get('/api/venues?q=restaurant'))).toEqual([3, 6]);
    expect(ids(await request(app).get('/api/venues?q=late-night'))).toEqual([8]);
  });

  it('filters by distance, sorts by it and returns distanceKm', async () => {
    const res = await request(app).get('/api/venues?lat=31.2153&lng=29.9553&maxDistanceKm=3&sort=distance');
    expect(res.status).toBe(200);
    const km = res.body.data.map((v: { distanceKm: number }) => v.distanceKm);
    expect(km.length).toBeGreaterThan(0);
    expect(km).toEqual([...km].sort((a: number, b: number) => a - b));
    expect(Math.max(...km)).toBeLessThanOrEqual(3);
  });

  it('paginates with limit and offset', async () => {
    const res = await request(app).get('/api/venues?limit=3&offset=6');
    expect(res.body.data).toHaveLength(2);
    expect(res.body).toMatchObject({ total: 8, limit: 3, offset: 6 });
  });

  it('rejects invalid parameters with the standard error shape', async () => {
    const res = await request(app).get('/api/venues?priceMin=9&sort=distance');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(res.body.error.message).toBeTypeOf('string');
    expect(Array.isArray(res.body.error.details)).toBe(true);
    expect(res.body.error.details.length).toBeGreaterThanOrEqual(2);
  });
});

describe('openNow (Africa/Cairo)', () => {
  it('Sunday 12:00 Cairo: open venues only, unavailable hours excluded and reported', async () => {
    const res = await request(appAt('2026-11-15T10:00:00Z')).get('/api/venues?openNow=true');
    expect(ids(res)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(res.body.meta).toEqual({ excludedForUnavailableHours: 1 });
  });

  it('Friday 12:00 Cairo: the venue closed on Fridays is not open', async () => {
    const res = await request(appAt('2026-11-13T10:00:00Z')).get('/api/venues?openNow=true');
    expect(ids(res)).toEqual([1, 3, 4, 5, 6]);
  });

  it('00:30 after midnight: venues open past midnight count as open', async () => {
    const res = await request(appAt('2026-11-14T22:30:00Z')).get('/api/venues?openNow=true');
    expect(ids(res)).toEqual([3, 8]);
  });

  it('reports openNow as null (not false) when hours are unavailable', async () => {
    const res = await request(appAt('2026-11-15T10:00:00Z')).get('/api/venues/7');
    expect(res.body.openNow).toBeNull();
  });
});

describe('GET /venues/:id', () => {
  it('returns every group as { value, quality, updatedAt, sourceNote }', async () => {
    const res = await request(app).get('/api/venues/1');
    expect(res.status).toBe(200);
    for (const g of ['address', 'openingHours', 'prices', 'amenities', 'contact', 'photos', 'crowd']) {
      expect(Object.keys(res.body[g]).sort()).toEqual(['quality', 'sourceNote', 'updatedAt', 'value']);
    }
    expect(res.body.amenities).toMatchObject({
      quality: 'verified',
      value: ['Air conditioning', 'Power outlets', 'Wi-Fi'],
    });
    expect(res.body.prices.value).toEqual({ level: 2, minEgp: 60, maxEgp: 150 });
    expect(res.body.crowd).toMatchObject({ quality: 'user_reported', value: { level: 'moderate', isStale: false } });
    expect(res.body.photos.value[0]).toEqual({ url: expect.any(String), caption: expect.anything() });
  });

  it('never shows a value for an unavailable group', async () => {
    const hours = (await request(app).get('/api/venues/7')).body.openingHours;
    const none = { value: null, quality: 'unavailable', updatedAt: null, sourceNote: null };
    expect(hours).toEqual(none);
    const contact = (await request(app).get('/api/venues/4')).body.contact;
    expect(contact).toEqual(none);
    const photos = (await request(app).get('/api/venues/5')).body.photos;
    expect(photos).toEqual(none);
    const prices = (await request(app).get('/api/venues/6')).body.prices;
    expect(prices).toEqual(none);
  });

  it('flags an old crowd report as stale and a missing one as unavailable', async () => {
    expect((await request(app).get('/api/venues/2')).body.crowd.value).toMatchObject({ level: 'quiet', isStale: true });
    expect((await request(app).get('/api/venues/5')).body.crowd).toEqual({
      value: null,
      quality: 'unavailable',
      updatedAt: null,
      sourceNote: null,
    });
  });

  it('handles after-midnight hours and a closed day', async () => {
    const v3 = (await request(app).get('/api/venues/3')).body.openingHours.value[0];
    expect(v3).toEqual({ weekday: 0, opensAt: '12:00', closesAt: '01:00', isClosed: false });
    const friday = (await request(app).get('/api/venues/2')).body.openingHours.value.find(
      (h: { weekday: number }) => h.weekday === 5,
    );
    expect(friday).toEqual({ weekday: 5, opensAt: null, closesAt: null, isClosed: true });
  });

  it('returns 404 for an unknown venue and 400 for a bad id', async () => {
    const missing = await request(app).get('/api/venues/9999');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('NOT_FOUND');
    const bad = await request(app).get('/api/venues/abc');
    expect(bad.status).toBe(400);
    expect(bad.body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('getVenueSummaries (used by Nesma\'s /me routes)', () => {
  it('returns summaries in the order of the ids and skips unknown ids', async () => {
    const out = await getVenueSummaries(pool, [3, 1, 9999, 2], () => new Date());
    expect(out.map((v) => v.id)).toEqual([3, 1, 2]);
  });

  it('returns the same shape as the list endpoint', async () => {
    const [fromHelper] = await getVenueSummaries(pool, [1], () => new Date());
    const fromList = (await request(app).get('/api/venues')).body.data.find((v: { id: number }) => v.id === 1);
    expect(Object.keys(fromHelper).sort()).toEqual(Object.keys(fromList).sort());
  });

  it('returns an empty list for no ids', async () => {
    expect(await getVenueSummaries(pool, [], () => new Date())).toEqual([]);
  });
});

describe('auth', () => {
  it('registers a user without exposing the password hash', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Test User', email: TEST_EMAIL, password: 'longenough1' });
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Test User', email: TEST_EMAIL });
    expect(Object.keys(res.body.user).sort()).toEqual(['email', 'id', 'name']);
    expect(JSON.stringify(res.body.user)).not.toMatch(/password/i);
    // registering logs the user in at once: the token is valid and belongs to the new user
    const payload = jwt.verify(res.body.token, config.jwtSecret) as jwt.JwtPayload;
    expect(Number(payload.sub)).toBe(res.body.user.id);
    const row = await pool.query('SELECT password_hash FROM users WHERE email = $1', [TEST_EMAIL]);
    expect(row.rows[0].password_hash).toMatch(/^\$2[aby]\$/); // stored as a bcrypt hash
  });

  it('rejects a duplicate email (case-insensitive) with 409', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ name: 'Again', email: TEST_EMAIL.toUpperCase(), password: 'longenough1' });
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('rejects short passwords, bad emails and bad JSON with 400', async () => {
    const short = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'test-short@example.test', password: 'short' });
    expect(short.status).toBe(400);
    expect(short.body.error.details[0].field).toBe('password');
    const badEmail = await request(app)
      .post('/api/auth/register')
      .send({ name: 'X', email: 'nope', password: 'longenough1' });
    expect(badEmail.status).toBe(400);
    const badJson = await request(app)
      .post('/api/auth/register')
      .set('Content-Type', 'application/json')
      .send('{oops');
    expect(badJson.status).toBe(400);
    expect(badJson.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('logs in with valid credentials and returns a usable token', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: TEST_EMAIL, password: 'longenough1' });
    expect(res.status).toBe(200);
    const payload = jwt.verify(res.body.token, config.jwtSecret) as jwt.JwtPayload;
    expect(Number(payload.sub)).toBe(res.body.user.id);
  });

  it('returns 401 for a wrong password or unknown email', async () => {
    const wrong = await request(app).post('/api/auth/login').send({ email: TEST_EMAIL, password: 'wrong-password' });
    expect(wrong.status).toBe(401);
    expect(wrong.body.error.code).toBe('UNAUTHORIZED');
    const unknown = await request(app)
      .post('/api/auth/login')
      .send({ email: 'test-nobody@example.test', password: 'whatever123' });
    expect(unknown.status).toBe(401);
    // the message must not reveal which part was wrong
    expect(unknown.body.error.message).toBe(wrong.body.error.message);
  });

  it('the seeded development account can log in', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'dev@spotted.example', password: 'SpottedDev#2026' });
    expect(res.status).toBe(200);
  });
});

describe('requireAuth middleware (used by /me and crowd-report POST)', () => {
  const guarded = express();
  guarded.get('/me/ping', requireAuth(config.jwtSecret), (_req, res) => {
    res.json({ userId: res.locals.userId });
  });
  guarded.use(errorHandler);

  it('rejects a missing, malformed or wrongly signed token with 401', async () => {
    expect((await request(guarded).get('/me/ping')).status).toBe(401);
    expect((await request(guarded).get('/me/ping').set('Authorization', 'Bearer nonsense')).status).toBe(401);
    const forged = jwt.sign({}, 'some-other-secret', { subject: '1' });
    expect((await request(guarded).get('/me/ping').set('Authorization', `Bearer ${forged}`)).status).toBe(401);
  });

  it('accepts a valid token and exposes the user id', async () => {
    const token = jwt.sign({}, config.jwtSecret, { subject: '42' });
    const res = await request(guarded).get('/me/ping').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: 42 });
  });
});

describe('database rules', () => {
  it('cannot store a data-quality label outside the five allowed', async () => {
    await expect(
      pool.query("UPDATE data_provenance SET quality_label = 'live' WHERE venue_id = 1 AND field_group = 'address'"),
    ).rejects.toThrow();
  });

  it('every venue has all six provenance groups and the seed uses all five labels', async () => {
    const perVenue = await pool.query('SELECT venue_id, count(*)::int AS n FROM data_provenance GROUP BY venue_id');
    expect(perVenue.rows.every((r) => r.n === 6)).toBe(true);
    const labels = await pool.query('SELECT DISTINCT quality_label FROM data_provenance');
    const crowd = await pool.query('SELECT DISTINCT quality_label FROM crowd_reports');
    const all = new Set([...labels.rows, ...crowd.rows].map((r) => r.quality_label));
    expect(all).toEqual(new Set(['verified', 'estimated', 'user_reported', 'simulated', 'unavailable']));
  });

  it('a group labelled unavailable has no stored value behind it', async () => {
    const { rows } = await pool.query(`
      SELECT dp.venue_id, dp.field_group FROM data_provenance dp JOIN venues v ON v.id = dp.venue_id
      WHERE dp.quality_label = 'unavailable' AND (
           (dp.field_group = 'address'       AND v.address IS NOT NULL)
        OR (dp.field_group = 'contact'       AND (v.phone IS NOT NULL OR v.website IS NOT NULL))
        OR (dp.field_group = 'prices'        AND v.price_level IS NOT NULL)
        OR (dp.field_group = 'opening_hours' AND EXISTS (SELECT 1 FROM opening_hours h WHERE h.venue_id = v.id))
        OR (dp.field_group = 'photos'        AND EXISTS (SELECT 1 FROM photos p WHERE p.venue_id = v.id))
        OR (dp.field_group = 'amenities'     AND EXISTS (SELECT 1 FROM venue_amenities a WHERE a.venue_id = v.id)))`);
    expect(rows).toEqual([]);
  });

  it('enforces 2 to 3 venues per saved comparison at commit time', async () => {
    const client = await pool.connect();
    try {
      const { rows } = await client.query("SELECT id FROM users WHERE email = 'dev@spotted.example'");
      await client.query('BEGIN');
      const c = await client.query('INSERT INTO saved_comparisons (user_id) VALUES ($1) RETURNING id', [rows[0].id]);
      await client.query('INSERT INTO saved_comparison_items VALUES ($1, 1, 1)', [c.rows[0].id]);
      await expect(client.query('COMMIT')).rejects.toThrow(/2 or 3 venues/);
    } finally {
      await client.query('ROLLBACK').catch(() => undefined);
      client.release();
    }
  });
});