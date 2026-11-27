/**
 * Contract tests (BE-6): every response is checked against the strict schemas in
 * tests/contract/schemas.ts, so a renamed field, a missing wrapper or an extra
 * property fails the build. They need the seeded database:  npm run db:setup
 */
import jwt from 'jsonwebtoken';
import { Pool } from 'pg';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { loadConfig } from '../src/config';
import {
  AuthResponseSchema,
  CatalogSchema,
  ErrorBodySchema,
  ListResponseSchema,
  UserSchema,
  VenueDetailSchema,
  VenueSummarySchema,
} from './contract/schemas';

process.env.JWT_SECRET ??= 'test-secret-used-only-by-the-test-suite';
const config = loadConfig();
const pool = new Pool({ connectionString: config.databaseUrl });

// Sunday 12:00 in Cairo. Every seeded venue except 7 (unavailable hours) has hours at this time.
const SUNDAY_NOON = '2026-11-15T10:00:00Z';
// 00:30 in Cairo: venues that close after midnight are still open.
const AFTER_MIDNIGHT = '2026-11-14T22:30:00Z';
const appAt = (iso: string) => createApp({ pool, config, now: () => new Date(iso) });
const app = appAt(SUNDAY_NOON);
// The seed's crowd reports are relative to the moment you ran db:setup, so crowd
// staleness is checked with the real clock (the fixed clocks above are for opening hours).
const appNow = createApp({ pool, config });

const EMAIL = `contract-test-${Date.now()}@example.test`;
const SEEDED_IDS = [1, 2, 3, 4, 5, 6, 7, 8];

afterAll(async () => {
  await pool.query("DELETE FROM users WHERE email LIKE 'contract-test-%@example.test'");
  await pool.end();
});

const body = <T>(res: request.Response) => res.body as T;
type Json = Record<string, unknown>;

describe('contract: GET /api/venues', () => {
  it('matches ListResponse<VenueSummary> with total, limit and offset at the top level', async () => {
    const res = await request(app).get('/api/venues');
    expect(res.status).toBe(200);
    const parsed = ListResponseSchema.parse(res.body);
    expect(parsed.data).toHaveLength(8);
    expect(parsed).toMatchObject({ total: 8, limit: 50, offset: 0 });
    expect(parsed.meta).toBeUndefined(); // meta only appears with openNow=true
  });

  it('includes distanceKm for every venue when lat and lng are given', async () => {
    const res = await request(app).get('/api/venues?lat=31.2153&lng=29.9553');
    const parsed = ListResponseSchema.parse(res.body);
    expect(parsed.data.every((v) => typeof v.distanceKm === 'number')).toBe(true);
  });

  it('openNow=true leaves out venue 7 and counts it in meta.excludedForUnavailableHours', async () => {
    const res = await request(app).get('/api/venues?openNow=true');
    const parsed = ListResponseSchema.parse(res.body);
    expect(parsed.data.map((v) => v.id)).not.toContain(7);
    expect(parsed.meta).toEqual({ excludedForUnavailableHours: 1 });
  });

  it('seeded special cases: unavailable price, hours and photos, stale and missing crowd', async () => {
    const list = ListResponseSchema.parse((await request(appNow).get('/api/venues')).body).data;
    const v = (id: number) => list.find((x) => x.id === id)!;
    expect(v(6)).toMatchObject({ priceLevel: null, priceQuality: 'unavailable' });
    expect(v(7)).toMatchObject({ openNow: null, openNowQuality: 'unavailable' });
    expect(v(5)).toMatchObject({ primaryPhotoUrl: null });
    expect(v(2).crowd.value?.isStale).toBe(true);
    for (const id of [5, 6, 7]) expect(v(id).crowd).toEqual({ value: null, quality: 'unavailable', updatedAt: null, sourceNote: null });
  });
});

describe('contract: GET /api/venues/:id for every seeded venue', () => {
  it.each(SEEDED_IDS)('venue %i matches VenueDetail', async (id) => {
    const res = await request(app).get(`/api/venues/${id}`);
    expect(res.status).toBe(200);
    expect(VenueDetailSchema.parse(res.body).id).toBe(id);
  });

  it('shows "unavailable" groups with no value: contact (4), photos (5), prices (6), hours (7)', async () => {
    const none = { value: null, quality: 'unavailable', updatedAt: null, sourceNote: null };
    expect((await request(app).get('/api/venues/4')).body.contact).toEqual(none);
    expect((await request(app).get('/api/venues/5')).body.photos).toEqual(none);
    expect((await request(app).get('/api/venues/6')).body.prices).toEqual(none);
    const seven = (await request(app).get('/api/venues/7')).body;
    expect(seven.openingHours).toEqual(none);
    expect(seven.openNow).toBeNull(); // null, never false
  });

  it('keeps the closed day (venue 2, Friday) and the after-midnight hours (venues 3 and 8)', async () => {
    const two = VenueDetailSchema.parse((await request(app).get('/api/venues/2')).body);
    expect(two.openingHours.value?.find((h) => h.weekday === 5)).toMatchObject({ isClosed: true, opensAt: null, closesAt: null });
    for (const id of [3, 8]) {
      const d = VenueDetailSchema.parse((await request(app).get(`/api/venues/${id}`)).body);
      const day = d.openingHours.value![0];
      expect(day.closesAt! < day.opensAt!).toBe(true); // closes the next day
    }
  });

  it('is open after midnight for venues 3 and 8 at 00:30 Cairo time', async () => {
    const late = appAt(AFTER_MIDNIGHT);
    for (const id of [3, 8]) expect((await request(late).get(`/api/venues/${id}`)).body.openNow).toBe(true);
  });

  it('list and detail agree on the same venue (they cannot drift apart)', async () => {
    const list = ListResponseSchema.parse((await request(app).get('/api/venues')).body).data;
    for (const s of list) {
      const d = VenueDetailSchema.parse((await request(app).get(`/api/venues/${s.id}`)).body);
      expect(s).toMatchObject({ name: d.name, category: d.category, location: d.location, openNow: d.openNow });
      expect(s.priceLevel).toBe(d.prices.value?.level ?? null);
      expect(s.priceQuality).toBe(d.prices.quality);
      expect(s.openNowQuality).toBe(d.openingHours.quality);
      expect(s.primaryPhotoUrl).toBe(d.photos.value?.[0]?.url ?? null);
      expect(s.crowd).toEqual(d.crowd);
    }
  });
});

describe('contract: categories and amenities', () => {
  it('GET /api/categories matches { data: [{ id, name }] }', async () => {
    const res = await request(app).get('/api/categories');
    expect(res.status).toBe(200);
    const names = CatalogSchema.parse(res.body).data.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['Cafe', 'Restaurant', 'Study space']));
  });

  it('GET /api/amenities matches { data: [{ id, name }] }', async () => {
    const res = await request(app).get('/api/amenities');
    expect(res.status).toBe(200);
    const names = CatalogSchema.parse(res.body).data.map((a) => a.name);
    expect(names).toEqual(expect.arrayContaining(['Wi-Fi', 'Power outlets']));
  });
});

describe('contract: register, login and /me', () => {
  it('register returns 201 { token, user } and the token belongs to the new user', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'Contract Test', email: EMAIL, password: 'longenough1' });
    expect(res.status).toBe(201);
    const parsed = AuthResponseSchema.parse(res.body);
    expect(parsed.user.email).toBe(EMAIL);
    expect(Number((jwt.verify(parsed.token, config.jwtSecret) as jwt.JwtPayload).sub)).toBe(parsed.user.id);
  });

  it('login returns 200 { token, user }', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: EMAIL, password: 'longenough1' });
    expect(res.status).toBe(200);
    AuthResponseSchema.parse(res.body);
  });

  it('GET /api/me returns { id, name, email } for a valid token', async () => {
    const login = await request(app).post('/api/auth/login').send({ email: EMAIL, password: 'longenough1' });
    const res = await request(app).get('/api/me').set('Authorization', `Bearer ${login.body.token}`);
    expect(res.status).toBe(200);
    expect(UserSchema.parse(res.body).email).toBe(EMAIL);
  });
});

describe('contract: error shape', () => {
  const cases: [string, () => Promise<request.Response>, number, string][] = [
    ['unknown venue', () => request(app).get('/api/venues/9999'), 404, 'NOT_FOUND'],
    ['bad venue id', () => request(app).get('/api/venues/abc'), 400, 'VALIDATION_ERROR'],
    ['bad filter value', () => request(app).get('/api/venues?priceMin=9'), 400, 'VALIDATION_ERROR'],
    ['unknown route', () => request(app).get('/api/nothing-here'), 404, 'NOT_FOUND'],
    ['old path without /api', () => request(app).get('/venues'), 404, 'NOT_FOUND'],
    ['/me without a token', () => request(app).get('/api/me'), 401, 'UNAUTHORIZED'],
    ['/me with a forged token', () => request(app).get('/api/me').set('Authorization', 'Bearer not.a.token'), 401, 'UNAUTHORIZED'],
    ['wrong password', () => request(app).post('/api/auth/login').send({ email: 'dev@spotted.example', password: 'wrong-password' }), 401, 'UNAUTHORIZED'],
    ['duplicate email', () => request(app).post('/api/auth/register').send({ name: 'Again', email: EMAIL, password: 'longenough1' }), 409, 'CONFLICT'],
    ['short password', () => request(app).post('/api/auth/register').send({ name: 'Short', email: 'contract-test-short@example.test', password: 'short' }), 400, 'VALIDATION_ERROR'],
  ];
  it.each(cases)('%s returns the standard error body', async (_name, call, status, code) => {
    const res = await call();
    expect(res.status).toBe(status);
    expect(ErrorBodySchema.parse(res.body).error.code).toBe(code);
  });
});

/**
 * "Fails if a field name or wrapper is changed": prove that the schemas above really
 * reject the mismatches that caused the Milestone 1 defects. If one of these starts
 * to pass, the contract tests have gone blind.
 */
describe('the contract schemas reject known mismatches', () => {
  const load = async () => {
    const detail = (await request(app).get('/api/venues/1')).body as Json;
    const list = (await request(app).get('/api/venues')).body as Json;
    return { detail, list, summary: (list.data as Json[])[0] };
  };
  const fails = (schema: { safeParse: (v: unknown) => { success: boolean } }, value: unknown) =>
    expect(schema.safeParse(value).success).toBe(false);

  it('accepts the untouched responses', async () => {
    const { detail, list, summary } = await load();
    expect(VenueDetailSchema.safeParse(detail).success).toBe(true);
    expect(ListResponseSchema.safeParse(list).success).toBe(true);
    expect(VenueSummarySchema.safeParse(summary).success).toBe(true);
  });

  it('rejects a flat "prices" without the value wrapper (defect 6)', async () => {
    const { detail } = await load();
    const bad = structuredClone(detail);
    bad.prices = (detail.prices as Json).value;
    fails(VenueDetailSchema, bad);
  });

  it('rejects a flat "crowd" (defect 6)', async () => {
    const { detail } = await load();
    const bad = structuredClone(detail);
    bad.crowd = { level: 'moderate', reportedAt: '2026-11-13T23:58:40.595Z', quality: 'user_reported', isStale: false };
    fails(VenueDetailSchema, bad);
  });

  it('rejects a group with a missing or renamed field', async () => {
    const { detail } = await load();
    const noNote = structuredClone(detail);
    delete (noNote.address as Json).sourceNote;
    fails(VenueDetailSchema, noNote);
    const renamed = structuredClone(detail);
    const hours = renamed.openingHours as Json;
    hours.updated_at = hours.updatedAt;
    delete hours.updatedAt;
    fails(VenueDetailSchema, renamed);
  });

  it('rejects an "unavailable" group that still carries a value', async () => {
    const { detail } = await load();
    const bad = structuredClone(detail);
    bad.photos = { value: [], quality: 'unavailable', updatedAt: null, sourceNote: null };
    fails(VenueDetailSchema, bad);
  });

  it('rejects the old list envelope with a nested meta.total (defect 11)', async () => {
    const { list } = await load();
    const bad: Json = { data: list.data, meta: { total: list.total, limit: list.limit, offset: list.offset } };
    fails(ListResponseSchema, bad);
  });

  it('rejects a summary with the old extra fields or a missing field (defect 10)', async () => {
    const { summary } = await load();
    const extra = structuredClone(summary);
    extra.amenities = ['Wi-Fi'];
    extra.quality = { prices: 'estimated' };
    fails(VenueSummarySchema, extra);
    const missing = structuredClone(summary);
    delete missing.crowd;
    fails(VenueSummarySchema, missing);
  });

  it('rejects an error body without details', () => {
    fails(ErrorBodySchema, { error: { code: 'NOT_FOUND', message: 'x' } });
  });
});