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