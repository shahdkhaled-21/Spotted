// Real-database test for /me, comparisons and crowd reports (Person 3).
// Needs the database created and seeded first:  npm run db:setup
// Run: npx vitest run tests/me.db.test.ts
import request from 'supertest';
import { Pool } from 'pg';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config';

process.env.JWT_SECRET ??= 'test-secret-used-only-by-the-test-suite';
const config = loadConfig();
const pool = new Pool({ connectionString: config.databaseUrl });
const app = createApp({ pool, config });

let token = '';
const auth = () => ({ Authorization: `Bearer ${token}` });

beforeAll(async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'dev@spotted.example', password: 'SpottedDev#2026' });
  expect(res.status).toBe(200);
  token = res.body.token;
  await pool.query('DELETE FROM saved_places; DELETE FROM saved_comparisons;');
});
afterAll(async () => {
  await pool.query('DELETE FROM saved_places; DELETE FROM saved_comparisons;');
  await pool.end();
});

describe('/me on the real database', () => {
  it('GET /api/me needs a token and returns the user', async () => {
    expect((await request(app).get('/api/me')).status).toBe(401);
    const r = await request(app).get('/api/me').set(auth());
    expect(r.status).toBe(200);
    expect(r.body.email).toBe('dev@spotted.example');
    expect(r.body).not.toHaveProperty('password_hash');
  });

  it('saved places: 201 then 200, list, delete', async () => {
    expect((await request(app).post('/api/me/saved-places').set(auth()).send({ venueId: 1 })).status).toBe(201);
    expect((await request(app).post('/api/me/saved-places').set(auth()).send({ venueId: 1 })).status).toBe(200);
    const list = await request(app).get('/api/me/saved-places').set(auth());
    expect(list.status).toBe(200);
    expect(list.body.total).toBe(1);
    expect((await request(app).delete('/api/me/saved-places/1').set(auth())).status).toBe(204);
  });

  it('comparisons: create with 3 venues (positions 1 to 3), list, delete', async () => {
    const created = await request(app).post('/api/me/comparisons').set(auth()).send({ venueIds: [3, 1, 2], name: 'Test' });
    expect(created.status).toBe(201);
    const list = await request(app).get('/api/me/comparisons').set(auth());
    expect(list.body.total).toBe(1);
    const { rows } = await pool.query('SELECT venue_id FROM saved_comparison_items ORDER BY position');
    expect(rows.map((r) => r.venue_id)).toEqual([3, 1, 2]);
    expect((await request(app).post('/api/me/comparisons').set(auth()).send({ venueIds: [1] })).status).toBe(422);
    expect((await request(app).delete(`/api/me/comparisons/${created.body.id}`).set(auth())).status).toBe(204);
    expect((await request(app).delete(`/api/me/comparisons/${created.body.id}`).set(auth())).status).toBe(404);
  });

  it('crowd reports: POST needs login, server sets label, GET is public', async () => {
    expect((await request(app).post('/api/venues/1/crowd-reports').send({ level: 'busy' })).status).toBe(401);
    const bad = await request(app).post('/api/venues/1/crowd-reports').set(auth()).send({ level: 'packed' });
    expect(bad.status).toBe(400);
    const ok = await request(app).post('/api/venues/1/crowd-reports').set(auth())
      .send({ level: 'busy', quality: 'verified', reportedAt: '2020-01-01T00:00:00Z' });
    expect(ok.status).toBe(201);
    expect(ok.body.quality).toBe('user_reported');
    expect(ok.body.reportedAt.startsWith('2020')).toBe(false);
    const get = await request(app).get('/api/venues/1/crowd-reports');
    expect(get.status).toBe(200);
    expect(get.body.data[0].level).toBe('busy');
    await pool.query("DELETE FROM crowd_reports WHERE id = $1", [ok.body.id]);
  });
});

describe('N-3: edge cases on the real database', () => {
  const dev = async () => Number((await pool.query("SELECT id FROM users WHERE email = 'dev@spotted.example'")).rows[0].id);
  const cleanReports = async () => pool.query('DELETE FROM crowd_reports WHERE user_id = $1', [await dev()]);

  it('every /me route and the crowd-report POST answers 401 without a token', async () => {
    const calls: [string, string][] = [
      ['get', '/api/me'], ['patch', '/api/me'], ['get', '/api/me/crowd-reports'],
      ['get', '/api/me/saved-places'], ['post', '/api/me/saved-places'], ['delete', '/api/me/saved-places/1'],
      ['get', '/api/me/comparisons'], ['post', '/api/me/comparisons'], ['delete', '/api/me/comparisons/1'],
      ['post', '/api/venues/1/crowd-reports'],
    ];
    for (const [method, url] of calls) {
      const res = await (request(app) as unknown as Record<string, (u: string) => request.Test>)[method](url).send({});
      expect(res.status, `${method} ${url}`).toBe(401);
      expect(res.body.error.code).toBe('UNAUTHORIZED');
    }
  });

  it('saved places and comparisons show CURRENT venue data, not a snapshot', async () => {
    const original = (await pool.query('SELECT name FROM venues WHERE id = 1')).rows[0].name as string;
    try {
      await request(app).post('/api/me/saved-places').set(auth()).send({ venueId: 1 });
      const comp = await request(app).post('/api/me/comparisons').set(auth()).send({ venueIds: [1, 2] });
      await pool.query("UPDATE venues SET name = 'Renamed After Saving' WHERE id = 1");
      const places = await request(app).get('/api/me/saved-places').set(auth());
      expect(places.body.data[0].name).toBe('Renamed After Saving');
      const comps = await request(app).get('/api/me/comparisons').set(auth());
      expect(comps.body.data.find((c: { id: number }) => c.id === comp.body.id).venues[0].name).toBe('Renamed After Saving');
    } finally {
      await pool.query('UPDATE venues SET name = $1 WHERE id = 1', [original]);
      await pool.query('DELETE FROM saved_places; DELETE FROM saved_comparisons;');
    }
  });

  it('the same user cannot report the same venue twice within 10 minutes (429), and it is stored once', async () => {
    await cleanReports();
    try {
      const first = await request(app).post('/api/venues/2/crowd-reports').set(auth()).send({ level: 'quiet' });
      expect(first.status).toBe(201);
      const second = await request(app).post('/api/venues/2/crowd-reports').set(auth()).send({ level: 'busy' });
      expect(second.status).toBe(429);
      expect(second.body.error.code).toBe('RATE_LIMITED');
      expect(Number(second.headers['retry-after'])).toBeGreaterThan(0);
      const { rows } = await pool.query('SELECT count(*)::int AS n FROM crowd_reports WHERE user_id = $1 AND venue_id = 2', [await dev()]);
      expect(rows[0].n).toBe(1);
      // after the cooldown a new report is accepted
      await pool.query("UPDATE crowd_reports SET reported_at = now() - interval '11 minutes' WHERE user_id = $1", [await dev()]);
      expect((await request(app).post('/api/venues/2/crowd-reports').set(auth()).send({ level: 'moderate' })).status).toBe(201);
    } finally {
      await cleanReports();
    }
  });

  it('crowd: GET lists at most the latest 20, newest first, and the venue crowd group becomes stale after 120 minutes', async () => {
    await cleanReports();
    const ids: number[] = [];
    try {
      for (let i = 0; i < 23; i++) {
        const r = await pool.query(
          "INSERT INTO crowd_reports (venue_id, user_id, level, reported_at, quality_label) VALUES (3, $1, 'busy', now() - ($2 || ' minutes')::interval, 'user_reported') RETURNING id",
          [await dev(), String(i + 1)],
        );
        ids.push(r.rows[0].id);
      }
      const list = await request(app).get('/api/venues/3/crowd-reports');
      expect(list.body.data).toHaveLength(20);
      expect(list.body.limit).toBe(20);
      const times: string[] = list.body.data.map((r: { reportedAt: string }) => r.reportedAt);
      expect(times).toEqual([...times].sort().reverse());
      expect(list.body.total).toBeGreaterThanOrEqual(23);

      // newest of those is 1 minute old; the group follows the NEWEST report and flips at CROWD_STALE_MINUTES
      const at = (minutesLater: number) => createApp({ pool, config, now: () => new Date(Date.now() + minutesLater * 60_000) });
      const fresh = (await request(at(0)).get('/api/venues/3')).body.crowd;
      expect(fresh).toMatchObject({ quality: 'user_reported', value: { level: 'busy', isStale: false } });
      expect((await request(at(config.crowdStaleMinutes - 5)).get('/api/venues/3')).body.crowd.value.isStale).toBe(false);
      expect((await request(at(config.crowdStaleMinutes + 5)).get('/api/venues/3')).body.crowd.value.isStale).toBe(true);
    } finally {
      await pool.query('DELETE FROM crowd_reports WHERE id = ANY($1::int[])', [ids]);
    }
  });
});