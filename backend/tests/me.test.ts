// Tests for /me (saved places, comparisons) and crowd reports.
// Run: npm run test:me
// Uses pg-mem (an in-memory PostgreSQL emulator) with tables copied from db/schema.sql,
// plus a fake login and a fake venue service, so it needs no database setup.
import { test, beforeAll } from "vitest";
import assert from "node:assert/strict";
import express from "express";
import request from "supertest";
import { DataType, newDb } from "pg-mem";
import { errorHandler } from "../src/errors";
import { createMeRouter } from "../src/routes/me";
import { createCrowdReportsRouter } from "../src/routes/crowdReports";
import type { VenueSummary } from "../src/types/me";

// Same columns and constraints as db/schema.sql (ENUM types become TEXT + CHECK, identity becomes SERIAL).
const TABLES = `
CREATE TABLE users (id SERIAL PRIMARY KEY, name TEXT, email TEXT, password_hash TEXT);
CREATE TABLE venues (id SERIAL PRIMARY KEY, name TEXT);
CREATE TABLE saved_places (
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  venue_id INTEGER NOT NULL REFERENCES venues (id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, venue_id));
CREATE TABLE saved_comparisons (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  name TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now());
CREATE TABLE saved_comparison_items (
  comparison_id INTEGER NOT NULL REFERENCES saved_comparisons (id) ON DELETE CASCADE,
  venue_id INTEGER NOT NULL REFERENCES venues (id) ON DELETE CASCADE,
  position SMALLINT NOT NULL CHECK (position BETWEEN 1 AND 3),
  PRIMARY KEY (comparison_id, position),
  UNIQUE (comparison_id, venue_id));
CREATE TABLE crowd_reports (
  id SERIAL PRIMARY KEY,
  venue_id INTEGER NOT NULL REFERENCES venues (id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users (id) ON DELETE SET NULL,
  level TEXT NOT NULL CHECK (level IN ('quiet', 'moderate', 'busy')),
  reported_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  quality_label TEXT NOT NULL CHECK (quality_label IN ('user_reported', 'simulated')));
`;

const summary = (id: number): VenueSummary => ({
  id, name: `Example Venue ${id} (fictional)`, category: "Cafe", location: { latitude: 31.2, longitude: 29.92 },
  openNow: null, openNowQuality: "unavailable", priceLevel: 2, priceQuality: "estimated", primaryPhotoUrl: null,
  crowd: { value: null, quality: "unavailable", updatedAt: null, sourceNote: null },
});

let app: express.Express;
let pool: import("pg").Pool;
const A = { "x-test-user": "1" }, B = { "x-test-user": "2" };

beforeAll(async () => {
  const db = newDb();
  // real PostgreSQL has char_length; the emulator does not
  db.public.registerFunction({ name: "char_length", args: [DataType.text], returns: DataType.integer, implementation: (s: string) => s.length });
  db.public.none(TABLES);
  db.public.none(`INSERT INTO users (name, email) VALUES ('A', 'a@example.com'), ('B', 'b@example.com'); INSERT INTO venues (name) VALUES ('v1'), ('v2'), ('v3'), ('v4');`);
  const { Pool } = db.adapters.createPg();
  pool = new Pool();
  // fake auth: the header x-test-user stands in for a valid JWT
  const requireAuth: express.RequestHandler = (req, res, next) => {
    const id = Number(req.header("x-test-user"));
    if (!id) { res.status(401).json({ error: { code: "UNAUTHORIZED", message: "Please log in to continue.", details: [] } }); return; }
    req.user = { id }; next();
  };
  app = express();
  app.use(express.json());
  app.use("/api/me", createMeRouter({ pool, requireAuth, getVenueSummaries: async (ids) => ids.map(summary) }));
  app.use("/api/venues", createCrowdReportsRouter({ pool, requireAuth, staleMinutes: 120 }));
  app.use(errorHandler);
});

test("saved places: 401 without a token", async () => {
  const r = await request(app).get("/api/me/saved-places");
  assert.equal(r.status, 401); assert.equal(r.body.error.code, "UNAUTHORIZED");
});

test("saved places: POST is 201 then 200 (idempotent), GET lists it, DELETE is 204 twice", async () => {
  const first = await request(app).post("/api/me/saved-places").set(A).send({ venueId: 1 });
  assert.equal(first.status, 201); assert.equal(first.body.id, 1); assert.match(first.body.savedAt, /^\d{4}-\d\d-\d\dT[\d:]+Z$/);
  const again = await request(app).post("/api/me/saved-places").set(A).send({ venueId: 1 });
  assert.equal(again.status, 200);
  await request(app).post("/api/me/saved-places").set(A).send({ venueId: 2 });
  const list = await request(app).get("/api/me/saved-places").set(A);
  assert.equal(list.status, 200); assert.equal(list.body.total, 2); assert.equal(list.body.data.length, 2);
  assert.ok(list.body.data[0].savedAt >= list.body.data[1].savedAt, "newest first");
  assert.equal((await request(app).delete("/api/me/saved-places/1").set(A)).status, 204);
  assert.equal((await request(app).delete("/api/me/saved-places/1").set(A)).status, 204);
  assert.equal((await request(app).get("/api/me/saved-places").set(B)).body.total, 0, "other user sees nothing");
});

test("saved places: validation and 404", async () => {
  const bad = await request(app).post("/api/me/saved-places").set(A).send({ venueId: "abc" });
  assert.equal(bad.status, 400); assert.equal(bad.body.error.code, "VALIDATION_ERROR");
  const missing = await request(app).post("/api/me/saved-places").set(A).send({ venueId: 999 });
  assert.equal(missing.status, 404); assert.equal(missing.body.error.code, "NOT_FOUND");
});

test("comparisons: rejects 1, 4, duplicate and unknown IDs with 422, wrong type with 400", async () => {
  for (const venueIds of [[1], [1, 2, 3, 4], [1, 1], [1, 999]]) {
    const r = await request(app).post("/api/me/comparisons").set(A).send({ venueIds });
    assert.equal(r.status, 422, JSON.stringify(venueIds)); assert.equal(r.body.error.code, "VALIDATION_ERROR");
    assert.equal(typeof r.body.error.message, "string");
  }
  assert.equal((await request(app).post("/api/me/comparisons").set(A).send({ venueIds: "1,2" })).status, 400);
  assert.equal((await request(app).post("/api/me/comparisons").set(A).send({ venueIds: [1, 2], name: "x".repeat(101) })).status, 422);
});

test("comparisons: create keeps order, list is newest first, delete only own", async () => {
  const c1 = await request(app).post("/api/me/comparisons").set(A).send({ venueIds: [3, 1, 2], name: " Saturday " });
  assert.equal(c1.status, 201); assert.equal(c1.body.name, "Saturday");
  assert.deepEqual(c1.body.venues.map((v: VenueSummary) => v.id), [3, 1, 2]);
  const c2 = await request(app).post("/api/me/comparisons").set(A).send({ venueIds: [1, 4] });
  assert.equal(c2.body.name, null);
  const list = await request(app).get("/api/me/comparisons").set(A);
  assert.equal(list.body.total, 2); assert.equal(list.body.data[0].id, c2.body.id);
  assert.equal((await request(app).delete(`/api/me/comparisons/${c1.body.id}`).set(B)).status, 404, "not B's comparison");
  assert.equal((await request(app).delete(`/api/me/comparisons/${c1.body.id}`).set(A)).status, 204);
  assert.equal((await request(app).delete(`/api/me/comparisons/${c1.body.id}`).set(A)).status, 404);
});

test("crowd reports: POST needs login, validates level, server sets time and label", async () => {
  assert.equal((await request(app).post("/api/venues/1/crowd-reports").send({ level: "quiet" })).status, 401);
  assert.equal((await request(app).post("/api/venues/1/crowd-reports").set(A).send({ level: "packed" })).status, 400);
  assert.equal((await request(app).post("/api/venues/999/crowd-reports").set(A).send({ level: "quiet" })).status, 404);
  const before = Date.now();
  const r = await request(app).post("/api/venues/1/crowd-reports").set(A)
    .send({ level: "moderate", reportedAt: "2020-01-01T00:00:00Z", quality: "verified", sourceType: "simulated" });
  assert.equal(r.status, 201); assert.equal(r.body.level, "moderate");
  assert.equal(r.body.quality, "user_reported", "client label ignored");
  assert.ok(Math.abs(new Date(r.body.reportedAt).getTime() - before) < 5000, "client time ignored");
  assert.equal(r.body.isStale, false);
});

test("crowd reports: GET is public, newest first, flags stale and simulated", async () => {
  await pool.query("INSERT INTO crowd_reports (venue_id, level, reported_at, quality_label) VALUES (2, 'busy', now() - interval '3 hours', 'simulated')");
  await request(app).post("/api/venues/2/crowd-reports").set(B).send({ level: "quiet" });
  const r = await request(app).get("/api/venues/2/crowd-reports");
  assert.equal(r.status, 200); assert.equal(r.body.total, 2);
  assert.equal(r.body.data[0].level, "quiet"); assert.equal(r.body.data[0].isStale, false);
  assert.equal(r.body.data[1].quality, "simulated"); assert.equal(r.body.data[1].isStale, true);
  assert.equal((await request(app).get("/api/venues/999/crowd-reports")).status, 404);
});

test("comparisons: 401 without a token on all three methods", async () => {
  assert.equal((await request(app).get("/api/me/comparisons")).status, 401);
  assert.equal((await request(app).post("/api/me/comparisons").send({ venueIds: [1, 2] })).status, 401);
  assert.equal((await request(app).delete("/api/me/comparisons/1")).status, 401);
});

test("paging: bad limit or offset is 400, limit and offset are applied", async () => {
  for (const q of ["limit=0", "limit=101", "limit=abc", "offset=-1"]) {
    const r = await request(app).get(`/api/me/saved-places?${q}`).set(A);
    assert.equal(r.status, 400, q); assert.equal(r.body.error.code, "VALIDATION_ERROR");
  }
  await request(app).post("/api/me/saved-places").set(B).send({ venueId: 1 });
  await request(app).post("/api/me/saved-places").set(B).send({ venueId: 2 });
  const r = await request(app).get("/api/me/saved-places?limit=1&offset=1").set(B);
  assert.equal(r.status, 200); assert.equal(r.body.total, 2); assert.equal(r.body.data.length, 1);
  assert.equal(r.body.limit, 1); assert.equal(r.body.offset, 1);
});

test("delete with a bad id is 400", async () => {
  assert.equal((await request(app).delete("/api/me/saved-places/abc").set(A)).status, 400);
  assert.equal((await request(app).delete("/api/me/comparisons/0").set(A)).status, 400);
});

test("GET /me returns the logged-in user, 401 without a token", async () => {
  assert.equal((await request(app).get("/api/me")).status, 401);
  const r = await request(app).get("/api/me").set(A);
  assert.equal(r.status, 200);
  assert.deepEqual(r.body, { id: 1, name: "A", email: "a@example.com" });
  assert.equal((await request(app).get("/api/me").set({ "x-test-user": "99" })).status, 404);
});

// ---- N-2: one report per user per venue per 10 minutes (served from the database, so it survives a restart)

test("crowd reports: the same user cannot report the same venue again within 10 minutes (429), others can", async () => {
  const first = await request(app).post("/api/venues/3/crowd-reports").set(A).send({ level: "quiet" });
  assert.equal(first.status, 201);

  const again = await request(app).post("/api/venues/3/crowd-reports").set(A).send({ level: "busy" });
  assert.equal(again.status, 429);
  assert.equal(again.body.error.code, "RATE_LIMITED");
  assert.match(again.body.error.message, /again in \d+ minutes?/);
  assert.ok(Number(again.headers["retry-after"]) > 0 && Number(again.headers["retry-after"]) <= 600);
  assert.ok(again.body.error.details[0].retryAfterSeconds > 0);

  // nothing was stored for the refused report, and the stored one is unchanged
  const list = await request(app).get("/api/venues/3/crowd-reports");
  assert.equal(list.body.total, 1);
  assert.equal(list.body.data[0].level, "quiet");

  // another venue, and another user on the same venue, are not affected
  assert.equal((await request(app).post("/api/venues/4/crowd-reports").set(A).send({ level: "busy" })).status, 201);
  assert.equal((await request(app).post("/api/venues/3/crowd-reports").set(B).send({ level: "busy" })).status, 201);

  // a report older than the cooldown no longer blocks
  await pool.query("UPDATE crowd_reports SET reported_at = now() - interval '11 minutes' WHERE venue_id = 3 AND user_id = 1");
  assert.equal((await request(app).post("/api/venues/3/crowd-reports").set(A).send({ level: "moderate" })).status, 201);
});

test("crowd reports: a refused report is checked before saving, and a bad level is still a 400 (not a 429)", async () => {
  assert.equal((await request(app).post("/api/venues/4/crowd-reports").set(A).send({ level: "packed" })).status, 400);
});

test("crowd reports: two requests at the same moment save only one report", async () => {
  const [x, y] = await Promise.all([
    request(app).post("/api/venues/1/crowd-reports").set(B).send({ level: "busy" }),
    request(app).post("/api/venues/1/crowd-reports").set(B).send({ level: "quiet" }),
  ]);
  assert.deepEqual([x.status, y.status].sort(), [201, 429]);
  const { rows } = await pool.query("SELECT count(*)::int AS n FROM crowd_reports WHERE venue_id = 1 AND user_id = 2");
  assert.equal(rows[0].n, 1);
});

test("PATCH /me: a wrong current password is a 400, never a 401 (the frontend logs out on 401)", async () => {
  const bcrypt = (await import("bcryptjs")).default;
  await pool.query("UPDATE users SET password_hash = $1 WHERE id = 1", [await bcrypt.hash("longenough1", 4)]);
  const bad = await request(app).patch("/api/me").set(A).send({ currentPassword: "not-my-password", newPassword: "another-long-one" });
  assert.equal(bad.status, 400);
  assert.equal(bad.body.error.code, "VALIDATION_ERROR");
  assert.equal(bad.body.error.details[0].field, "currentPassword");
});