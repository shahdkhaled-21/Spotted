# Spotted backend (Milestone 3)

TypeScript + Express 5 API on PostgreSQL. Owner of this part: **Nada** (database, API contract, backend tests).

> **All data in the database is placeholder data.** The 8 venues are fictional ("Example Cafe 1 (fictional)" and so on). Names, addresses, phone numbers, prices, opening hours and photos are invented. Some data-quality labels (for example `verified`) are in the seed only to exercise the interface and do not mean anything was checked. The coordinates only spread the venues over Alexandria so the map looks useful.

## 1. Prerequisites

- Node.js LTS (20 or newer) and npm
- PostgreSQL 14 or newer, running locally (the team uses PostgreSQL 18)
- On Windows PowerShell, if `npm` is blocked by the execution policy, run once:
  `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## 2. Setup (copy and paste)

```bash
cd backend
npm ci        # installs exactly what package-lock.json lists
```

**Create the empty database once** (pick one way):

- pgAdmin: right-click *Databases*, *Create*, *Database*, name it `spotted`, Save.
- or `psql`: `psql -U postgres -c "CREATE DATABASE spotted;"`

**Create your `.env`:**

```bash
# macOS / Linux / Git Bash
cp .env.example .env
# Windows PowerShell
Copy-Item .env.example .env
```

Open `.env` and set the password inside `DATABASE_URL` (the one you chose when installing PostgreSQL) and a long random `JWT_SECRET`. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

If your password contains characters such as `@`, `#` or `/`, URL-encode them in `DATABASE_URL` (for example `@` becomes `%40`).

**Environment variables** (all are listed in `.env.example`):

| Variable | Required | Default | Meaning |
|---|---|---|---|
| `DATABASE_URL` | yes | none | PostgreSQL connection string |
| `JWT_SECRET` | yes | none | Secret that signs login tokens (at least 16 characters) |
| `JWT_EXPIRES_IN` | no | `7d` | Lifetime of a login token |
| `PORT` | no | `4000` | Port the API listens on |
| `CORS_ORIGIN` | no | `http://localhost:5173` | Origin(s) allowed by CORS, comma separated (`FRONTEND_ORIGIN` is accepted as an older name) |
| `CROWD_STALE_MINUTES` | no | `120` | A crowd report older than this is "Out of date" |
| `NODE_ENV` | production: yes | `development` | Set to `production` on the host. Switches on the start-up safety checks (section 11) |
| `CROWD_REPORT_COOLDOWN_MINUTES` | no | `10` | The same user cannot report the same place again before this time has passed |
| `RATE_LIMIT_GENERAL_MAX` | no | `1000` | Requests per 15 minutes from one network address (all endpoints except `/health`) |
| `RATE_LIMIT_LOGIN_MAX` | no | `10` | **Failed** logins per 15 minutes from one address |
| `RATE_LIMIT_REGISTER_MAX` | no | `5` | New accounts per hour from one address |
| `TRUST_PROXY` | no | `1` in production, `0` otherwise | Number of proxies in front of the API (the host's load balancer is 1) |
| `ALLOW_DB_RESET` | no | `false` | Must be `true` before `npm run db:setup` may recreate tables that already exist. **Never in production** |
| `TEST_DATABASE_URL` | no | none | Database the tests use (section 7). Needed when `DATABASE_URL` is not on your own computer |
| `PRODUCTION_DATABASE_URL` | no | none | Put the production address in your **local** `.env`: scripts and tests then refuse to touch it |
| `STUDY_AREA` | no | none | `latMin,latMax,lngMin,lngMax` of the study area; the importer rejects venues outside it |

**Create the tables and load the placeholder data (one command):**

```bash
npm run db:setup
```

This drops and recreates every Spotted table, then seeds it. **Because that deletes everything, it refuses to run on a database that already has tables unless `ALLOW_DB_RESET=true`** (add it to your local `.env`, or run `ALLOW_DB_RESET=true npm run db:setup`; in PowerShell `$env:ALLOW_DB_RESET="true"; npm run db:setup`). On an empty database it always runs. On a production database (`NODE_ENV=production`, or the address in `PRODUCTION_DATABASE_URL`) it never recreates tables and never loads the placeholder seed. `npm run db:schema` creates the tables only (this is how the production tables are created, once, on the empty production database).

**Run the API:**

```bash
npm run dev        # auto-restarts on changes; the API is at http://localhost:4000/api
# or
npm run build && npm start
```

## 3. Development account (placeholder)

| Field | Value |
|---|---|
| Email | `dev@spotted.example` |
| Password | `SpottedDev#2026` |

This account exists only in the seed data for development and tests. Do not use it anywhere real.

## 4. Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Start the API with auto-reload |
| `npm run build` / `npm start` | Compile to `dist/` and run it |
| `npm run db:setup` | Create tables and load seed data |
| `npm run db:schema` | Create tables only |
| `npm run data:check` | Check `data/venues.csv` and report every problem; writes nothing (section 9) |
| `npm run data:check -- --gate` | Same, and exits with an error if the target numbers are not met (20+ venues, 3+ per category, 70% of groups labelled) |
| `npm run data:import -- --reset` | Import the real venues into a **development** database, recreating its tables (needs `ALLOW_DB_RESET=true`) |
| `npm run data:import` | Add the venues to a database that already has the tables (this is the production load) |
| `npm test` | Run the automated tests (needs `.env` and `db:setup` first; section 7) |
| `npm run typecheck` | TypeScript check without building |

## 5. Conventions

- **Base URL: `http://localhost:4000/api`.** Every endpoint is under `/api`; paths without it return 404. JSON only. Success codes: 200, 201, 204.
- **Error shape (always):**
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "Human readable message", "details": [] } }
  ```
  Codes used: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `NOT_FOUND` (404), `CONFLICT` (409), `RATE_LIMITED` (429), `DATABASE_UNAVAILABLE` (503), `INTERNAL_ERROR` (500). A body over 100 kb is `413` and a body that is not JSON is `415`, both with code `VALIDATION_ERROR`. `details` is a list such as `[{ "field": "password", "message": "..." }]`.
- **Quality labels (exact spelling):** `verified`, `estimated`, `user_reported`, `simulated`, `unavailable`. **Crowd levels:** `quiet`, `moderate`, `busy`.
- **Group pattern:** every information group is `{ value, quality, updatedAt, sourceNote }` (`address`, `openingHours`, `prices`, `amenities`, `contact`, `photos`, `crowd`). A group labelled `unavailable` **never** carries a value: `value`, `updatedAt` and `sourceNote` are all `null`.
- **Timestamps:** ISO 8601 in UTC. **Time zone for opening hours:** `Africa/Cairo`. **Weekdays:** 0 = Sunday ... 6 = Saturday. Times are `"HH:MM"`. An opening row with `closesAt` earlier than `opensAt` runs past midnight.
- **CORS:** only the origin(s) in `CORS_ORIGIN` are allowed, including the `Authorization` header.
- **Photos:** seeded photo URLs look like `/placeholders/placeholder.svg`. They are served by this API, so the frontend must prefix them with the API base URL (`VITE_API_URL`).

## 6. Endpoints

All paths are relative to `http://localhost:4000/api` (live production: `https://spotted-api.vercel.app/api`).

| Method and path | Auth | Owner | Status |
|---|---|---|---|
| `GET /health` | no | Nada | done |
| `GET /categories`, `GET /amenities` | no | Nada | done |
| `GET /venues` | no | Nada | done |
| `GET /venues/:id` | no | Nada | done |
| `POST /auth/register` | no | Nada | done (returns token, sends verification email) |
| `POST /auth/login` | no | Nada | done |
| `GET /auth/verification-status` | yes | Shahd | done |
| `POST /auth/verify-email`, `POST /auth/resend-verification` | no | Shahd | done |
| `POST /auth/forgot-password`, `POST /auth/reset-password` | no | Shahd | done (reset sent only to verified emails) |
| `GET /me`, `PATCH /me` | yes | Nada / Shahd | done (update name and/or password) |
| `GET /me/crowd-reports` | yes | Shahd | done (caller's submitted crowd reports) |
| `GET /me/saved-places`, `POST /me/saved-places`, `DELETE /me/saved-places/:venueId` | yes | Nada | done |
| `GET /me/comparisons`, `POST /me/comparisons`, `DELETE /me/comparisons/:id` | yes | Nada | done |
| `GET /venues/:id/crowd-reports`, `POST /venues/:id/crowd-reports` | POST only | Nada | done |

Crowd reports: a user can report the same place only once per `CROWD_REPORT_COOLDOWN_MINUTES` (default 10). A second report earlier answers `429 RATE_LIMITED` with a message saying how many minutes to wait (also in the `Retry-After` header and in `error.details[0].retryAfterSeconds`). The check uses the database, so it survives a server restart.

`src/app.ts` builds one `api` router mounted at `/api`; add new routers to it. `getVenueSummaries(pool, ids, clock, config.crowdStaleMinutes)` (in `src/routes/venues.ts`) returns summaries in the same order as `ids` and skips ids that do not exist; the `/me` routes use it. `requireAuth(config.jwtSecret)` is in `src/middleware/auth.ts`. The error helpers (`badRequest`, `notFound`, `conflict`, `fromZod`) are in `src/errors.ts`.

### `GET /categories` and `GET /amenities`

`200 { "data": [ { "id": 1, "name": "Cafe" } ] }`, sorted by name. The frontend filter panel loads its options from these.

### `GET /health`

Returns `200 { "status": "ok" }` when the API is up and the database answers. If the database is unreachable: `503` with code `DATABASE_UNAVAILABLE`.

```bash
curl http://localhost:4000/api/health
```

### `GET /venues`

List venues. Every filter runs in SQL against the real database.

| Parameter | Meaning |
|---|---|
| `q` | Case-insensitive text match on name, category and description |
| `category` | One or more category names, comma separated (matches any) |
| `priceMin`, `priceMax` | Price level bounds, 1 to 4. Venues with an unknown price are excluded when either is used |
| `amenities` | Comma separated amenity names; the venue must have **all** of them |
| `openNow` | `true` returns only venues open now in `Africa/Cairo`. Venues whose opening hours are unavailable are excluded, and the response says how many |
| `lat`, `lng`, `maxDistanceKm` | Distance filter from a point (Haversine). `lat` and `lng` must come together; when given, each item has `distanceKm` |
| `sort` | `distance` (needs `lat` and `lng`), `name` (default) or `price` |
| `limit`, `offset` | Pagination. `limit` 1 to 100, default 50; `offset` default 0 |

Response shape (`VenueSummary`; shortened example):

```json
{
  "data": [
    {
      "id": 1,
      "name": "Example Cafe 1 (fictional)",
      "category": "Cafe",
      "location": { "latitude": 31.215, "longitude": 29.944 },
      "distanceKm": 1.08,
      "openNow": false,
      "openNowQuality": "estimated",
      "priceLevel": 2,
      "priceQuality": "estimated",
      "primaryPhotoUrl": "/placeholders/placeholder.svg",
      "crowd": {
        "value": { "level": "moderate", "reportedAt": "2026-11-13T23:58:40.595Z", "isStale": false },
        "quality": "user_reported",
        "updatedAt": "2026-11-13T23:58:40.595Z",
        "sourceNote": null
      }
    }
  ],
  "total": 4,
  "limit": 1,
  "offset": 0
}
```

- `total`, `limit` and `offset` are at the top level. `distanceKm` appears only when `lat` and `lng` are given.
- `openNow` is `true`, `false`, or `null` when the venue's hours are unavailable (never show `null` as "closed"). `openNowQuality` and `priceQuality` are the labels of the hours and price groups.
- `priceLevel` is `null` and `primaryPhotoUrl` is `null` when those groups are `unavailable`. `primaryPhotoUrl` is the first photo by sort order.
- `crowd` comes from the newest crowd report; with no report it is `{ "value": null, "quality": "unavailable", "updatedAt": null, "sourceNote": null }`.
- With `openNow=true`, the response also has `meta: { "excludedForUnavailableHours": N }`, the number of otherwise matching venues left out because their hours are unavailable. Without `openNow=true` there is no `meta`.

Errors: `400 VALIDATION_ERROR` for a bad value or a bad combination, for example `priceMin=9`, `sort=distance` without `lat` and `lng`, or `priceMin` greater than `priceMax`.

Known simplifications: text search is a plain `ILIKE` substring match (no ranking or typo tolerance); "open now" supports one opening interval per day; distance is computed for every candidate row (fine for 20 to 40 venues, would need a bounding-box pre-filter or PostGIS for thousands).

### `GET /venues/:id`

Full profile (`VenueDetail`). Every information group is `{ value, quality, updatedAt, sourceNote }`. Shortened example:

```json
{
  "id": 1,
  "name": "Example Cafe 1 (fictional)",
  "category": "Cafe",
  "description": "Placeholder description. Not a real venue.",
  "location": { "latitude": 31.215, "longitude": 29.944 },
  "address": { "value": "Example Street 1, Smouha, Alexandria (placeholder)", "quality": "simulated", "updatedAt": "2026-11-01T09:00:00.000Z", "sourceNote": "PLACEHOLDER: invented for development" },
  "openingHours": {
    "value": [ { "weekday": 0, "opensAt": "08:00", "closesAt": "23:00", "isClosed": false } ],
    "quality": "estimated", "updatedAt": "2026-11-01T09:00:00.000Z",
    "sourceNote": "PLACEHOLDER: label chosen only to test the UI, not a real check"
  },
  "openNow": false,
  "prices": { "value": { "level": 2, "minEgp": 60, "maxEgp": 150 }, "quality": "estimated", "updatedAt": "2026-11-01T09:00:00.000Z", "sourceNote": "PLACEHOLDER: label chosen only to test the UI, not a real check" },
  "amenities": { "value": ["Air conditioning", "Power outlets", "Wi-Fi"], "quality": "verified", "updatedAt": "2026-11-01T09:00:00.000Z", "sourceNote": "PLACEHOLDER: label chosen only to test the UI, not a real check" },
  "contact": { "value": { "phone": "+20 000 000 0001", "website": "https://example.com/venue-1" }, "quality": "simulated", "updatedAt": "2026-11-01T09:00:00.000Z", "sourceNote": "PLACEHOLDER: invented for development" },
  "photos": { "value": [ { "url": "/placeholders/placeholder.svg", "caption": "Placeholder photo (not a real image)" } ], "quality": "simulated", "updatedAt": "2026-11-01T09:00:00.000Z", "sourceNote": "PLACEHOLDER: invented for development" },
  "crowd": { "value": { "level": "moderate", "reportedAt": "2026-11-13T23:58:40.595Z", "isStale": false }, "quality": "user_reported", "updatedAt": "2026-11-13T23:58:40.595Z", "sourceNote": null }
}
```

(`sourceNote` comes from `data_provenance.source_note`; the seed's notes say the data is placeholder. `openingHours.value` lists one entry per weekday that has a row, shortened here.)

- **Unavailable groups** are always `{ "value": null, "quality": "unavailable", "updatedAt": null, "sourceNote": null }`. For example venue 7 has unavailable `openingHours` and `"openNow": null`; venue 5 has unavailable `photos`; venue 6 has unavailable `prices`.
- **Crowd:** taken from the newest crowd report. `value.isStale` is `true` when the report is older than `CROWD_STALE_MINUTES` (default 120); show it as "Out of date", never as live. A venue with no reports has an unavailable `crowd` group.
- **Contact** is one group (`phone` and `website` share a label).

Errors: `404 NOT_FOUND` for an unknown id; `400 VALIDATION_ERROR` if the id is not a positive integer.

### `POST /auth/register`

Body: `{ "name": "Nada Example", "email": "nada@example.test", "password": "longenough1" }`

- Name 1 to 100 characters, valid email (stored lower-cased), password 8 to 72 bytes.
- `201` returns `{ "token": "<JWT>", "user": { "id", "name", "email" } }`. The token is the same kind as at login, so registering logs the user in at once. The password hash is never returned.
- `409 CONFLICT` if the email is already registered (case-insensitive). `400 VALIDATION_ERROR` for invalid input or invalid JSON. `429 RATE_LIMITED` after too many accounts from one address (default 5 per hour).

```bash
curl -X POST http://localhost:4000/api/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Nada Example","email":"nada@example.test","password":"longenough1"}'
```

### `POST /auth/login`

Body: `{ "email": "nada@example.test", "password": "longenough1" }`

- `200` returns `{ "token": "<JWT>", "user": { "id", "name", "email" } }`. Send the token as `Authorization: Bearer <token>` on protected endpoints. It expires after `JWT_EXPIRES_IN` (default 7 days).
- `401 UNAUTHORIZED` ("Incorrect email or password") for a wrong password **or** an unknown email. `400 VALIDATION_ERROR` for missing fields. `429 RATE_LIMITED` after too many **failed** attempts from one address (default 10 per 15 minutes; correct logins are never counted).

```bash
curl -X POST http://localhost:4000/api/auth/login -H "Content-Type: application/json" \
  -d '{"email":"dev@spotted.example","password":"SpottedDev#2026"}'
```

## 7. Tests and manual verification

**Automated:** `npm test` (Vitest and Supertest) runs six files and needs `.env` and a seeded database (`npm run db:setup`).

**The tests create and delete rows, so they never run on real data.** Before every test file `tests/setup.ts` chooses the database: `TEST_DATABASE_URL` if it is set, otherwise `DATABASE_URL`, which must then be a database on your own computer. It stops with an error if the database is the one in `PRODUCTION_DATABASE_URL`, or if `NODE_ENV=production`. The automatic check on GitHub must therefore give the **test** database address as `TEST_DATABASE_URL`. The default rate limits are switched off during tests (`RATE_LIMIT_DISABLED=true`); `tests/security.test.ts` builds apps with explicit limits instead.

| File | What it checks |
|---|---|
| `tests/contract.test.ts` | **Contract tests.** Every response (venue list and detail for all 8 seeded venues, categories, amenities, register, login, `/me`, every error) against the strict schemas in `tests/contract/schemas.ts`. The seeded special cases are covered: unavailable price, hours, contact and photos, `openNow: null` and the `openNow=true` exclusion count, closed day, after-midnight venues, stale and missing crowd. The tests also prove the schemas reject the Milestone 1 mismatches (flat `prices`, nested `meta.total`, extra summary fields). If you rename a field or drop a wrapper, `npm test` fails. |
| `tests/api.test.ts` | Behaviour: filters, text search, distance, paging, "open now" at fixed Cairo times, register and login rules, `requireAuth`, database rules |
| `tests/me.test.ts` | Saved places, comparisons and crowd reports on an in-memory database, including the 10-minute crowd-report limit and two simultaneous reports |
| `tests/me.db.test.ts` | The same routes on the real database, plus: 401 on every protected route, current (not snapshot) data in saved places and comparisons, the latest-20 crowd list, the crowd group turning stale after 120 minutes |
| `tests/security.test.ts` | Rate limits (429 shape, `Retry-After`, CORS on a 429), security headers, 413 and 415, production start-up checks, and the guards that protect real data. No database needed |
| `tests/importer.test.ts` | The CSV reader and checker used by `data:import` (no database) |

When the API contract changes on purpose, change `docs/api-contract.md`, `frontend/src/types/venue.ts` and `tests/contract/schemas.ts` together.

## 7.5. Run the tests in 10 minutes (no cloud account needed)

The test suite must never run on the development or production database. Before every test file, `tests/setup.ts` chooses the database with `chooseTestDatabase()` (`src/lib/dbSafety.ts`): it uses `TEST_DATABASE_URL` if set, otherwise `DATABASE_URL`, which must then be a database on your own computer. It refuses remote databases and the production database.

If you have Docker (the quickest way):

```bash
# 1. From the repository root, start a local PostgreSQL with a spotted_dev and a spotted_test database:
docker compose up -d

# 2. From backend/, copy .env.example to .env and fill in JWT_SECRET.
#    Set TEST_DATABASE_URL to the local test database:
#      TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/spotted_test
cp .env.example .env
# (edit .env: add JWT_SECRET and TEST_DATABASE_URL)

# 3. Create the schema + seed in the TEST database only:
npm run test:db:setup

# 4. Run the tests:
npm test
```

Total: about 2 minutes after Docker pulls the image once.

Without Docker, install PostgreSQL 14+ locally, create an empty database named `spotted_test`, set `TEST_DATABASE_URL` in `backend/.env` to point at it, then run `npm run test:db:setup` and `npm test`.

**Safety:** `npm run test:db:setup` runs `db-setup.ts` against `TEST_DATABASE_URL` only. The safety guard still refuses to run on a database that already has tables (unless `ALLOW_DB_RESET=true`) and never touches the production database. `spotted_test` is empty and local, so setup always succeeds.

## 7.6. Manual checklist

**Manual checklist** (API running on port 4000; use `curl.exe` on Windows PowerShell, or Postman):

1. `curl http://localhost:4000/api/health` returns `{"status":"ok"}`, and `curl -i http://localhost:4000/health` returns 404.
2. `curl http://localhost:4000/api/categories` and `/api/amenities` return `{ data: [...] }`.
3. `curl "http://localhost:4000/api/venues"` returns 8 venues and `"total": 8`.
4. `curl "http://localhost:4000/api/venues?category=cafe&amenities=wi-fi&priceMax=2"` returns venues 1, 4 and 8.
5. `curl "http://localhost:4000/api/venues?lat=31.2153&lng=29.9553&maxDistanceKm=3&sort=distance"` returns venues with `distanceKm`, nearest first.
6. `curl "http://localhost:4000/api/venues?openNow=true"` returns only open venues and `meta.excludedForUnavailableHours` is 1.
7. `curl http://localhost:4000/api/venues/7` shows `openingHours` as `unavailable` with `value: null`, and `openNow: null`.
8. `curl -i http://localhost:4000/api/venues/999` returns 404 with the error shape.
9. Register (the response has a `token`), then log in; log in as the development account.
10. A wrong password at `/api/auth/login` returns 401.
11. `curl -i -H "Origin: http://localhost:5173" http://localhost:4000/api/health` includes `Access-Control-Allow-Origin: http://localhost:5173`.

## 8. Folder layout

```
backend/
├── db/schema.sql            tables, enums, constraints, indexes (commented)
├── db/seed.sql              fictional placeholder data
├── public/placeholders/     placeholder photo served at /placeholders
├── public/photos/           the team's own venue photos, served at /photos (see section 9)
├── scripts/db-setup.ts      npm run db:setup
├── scripts/import-venues.ts npm run data:check / data:import (real venues from the CSV)
├── scripts/lib/venueCsv.ts  CSV reading and checking (pure functions)
├── src/app.ts               builds the Express app (used by server and tests)
├── src/server.ts            starts listening
├── src/config.ts            reads environment variables; refuses unsafe production settings
├── src/db.ts                creates the database pool (encrypted, verified connection for remote databases)
├── src/lib/dbSafety.ts      rules that protect real data (reset, tests, production detection)
├── src/errors.ts            error shape and handlers
├── src/time.ts              Cairo weekday and time
├── src/middleware/auth.ts   requireAuth (JWT)
├── src/middleware/rateLimit.ts  rate limits and the JSON-only rule
├── src/middleware/requestLog.ts one log line per request (no query string)
├── src/routes/              health, auth, catalog, venues (+ Nesma's /me and crowd routes)
└── tests/                   contract.test.ts (+ contract/schemas.ts), api.test.ts,
                             me.test.ts, me.db.test.ts, importer.test.ts, security.test.ts
├── vitest.config.mts        test settings (runs tests/setup.ts first)
```

The real-venue spreadsheet lives outside this folder, in `data/venues.csv` at the repository root (`data/venues.template.csv` is the empty template).

## 9. Importing real venues from the spreadsheet (DATA-4)

The team collects real venues in one spreadsheet saved as CSV (`data/venues.csv`, started from `data/venues.template.csv`). `npm run data:check` reads it and `npm run data:import` writes it to the database. The fictional seed stays separate so the tests keep working.

**Workflow**

```bash
npm run data:check                                  # validate; prints every problem with its line and column
npm run data:check -- --file path/to/other.csv      # another file
# real data lives in its OWN database, never the one the tests use:
psql -U postgres -c "CREATE DATABASE spotted_real;"
# PowerShell:  $env:DATABASE_URL="postgresql://postgres:PASSWORD@localhost:5432/spotted_real"
ALLOW_DB_RESET=true npm run data:import -- --reset   # development database: schema + categories + amenities + your venues
# add --with-dev-user if you also want the development login (never for a database people can reach)
```

Useful options: `--gate` (fail unless 20+ venues, 3+ per category and 70% of the groups verified or estimated), `--area 31.19,31.23,29.90,29.95` (or `STUDY_AREA` in `.env`: a venue outside the study area is then an **error**, not a warning), `--report ../docs/data-report.md` (writes the counts per category, label and collector, for the final report).

To run the app on the real venues, set `DATABASE_URL` in `.env` to `spotted_real`; switch back to `spotted` (and `npm run db:setup`) to run the tests. `--reset` follows the same rule as `db:setup`: it needs `ALLOW_DB_RESET=true` when tables exist and never runs in production. Without `--reset` the importer adds venues to a database that already has the schema, refuses a database that holds the fictional venues, and refuses a venue whose name already exists. Everything is checked before anything is written, and the import is one transaction (all or nothing).

**Columns** (one row per venue; the header must match exactly, in any order)

| Columns | Rules |
|---|---|
| `name`, `category`, `description` | Name required and unique. Category: Cafe, Restaurant, Study space, Fast food or Dessert |
| `latitude`, `longitude` | Required decimal numbers (a warning appears outside Alexandria) |
| `address`, `address_quality`, `address_source` | One information group: see the label rules below |
| `phone`, `website`, `contact_quality`, `contact_source` | Phone and/or website (`http://` or `https://`) |
| `price_level`, `price_min_egp`, `price_max_egp`, `prices_quality`, `prices_source` | Level 1 to 4; min and max optional whole EGP, min not above max |
| `amenities`, `amenities_quality`, `amenities_source` | Names separated by `;` from: Wi-Fi, Power outlets, Outdoor seating, Air conditioning, Parking, Wheelchair accessible, Group seating |
| `hours_sun` ... `hours_sat`, `hours_quality`, `hours_source` | For each day `HH:MM-HH:MM` (24 hour, Cairo time) or `closed`. A closing time earlier than the opening time means it closes the next day. 24 hours: `00:00-23:59` |
| `photo_url`, `photo_caption`, `photos_quality`, `photos_source` | One photo: `http(s)://` link or a path starting with `/`. Only photos taken by the team or with a licence that allows use |
| `collected_on`, `collected_by` | Date `YYYY-MM-DD` (not in the future) and who collected the row |

**Label rules (data honesty)**

- Every group needs a quality label: `verified` (a team member confirmed it by visit or official source), `estimated` (approximated) or `unavailable` (could not be confirmed). A blank label is an error. `simulated` and `user_reported` are not allowed for collected data.
- `verified` and `estimated` need a value **and** a source note that says how you know (for example "Visited by the team on 20 Nov 2026").
- `unavailable` needs **no value**: leave the value cells empty. Never guess.
- Do not copy details, photos or reviews from Google Maps or similar services (the importer warns when a source note names one).
- Extra checks: a name containing "(fictional)" is an error; a repeated address, or a price range that does not fit the price level (1 under 100 EGP, 2 100-250, 3 250-500, 4 over 500), is a warning.
- **Photos:** only photos taken by the team or with a licence that allows use. Put the file in `backend/public/photos/` (about 800 px wide, under 400 KB) and write `/photos/<file>` in `photo_url`. The API serves it, so the frontend must prefix it with the API address, like the placeholder photos. The importer warns when the file is missing or too big.
- Each imported group gets a `data_provenance` row with the label, the source note and the collection date (noon, Cairo time) as `updatedAt`.

## 10. Decisions and assumptions

- Weekday numbering is 0 = Sunday (matches JavaScript and PostgreSQL).
- Crowd staleness threshold is **120 minutes** (`CROWD_STALE_MINUTES`), as in the requirements.
- `POST /auth/register` returns `{ token, user }`, so the user is logged in right after registering.
- Passwords are hashed with `bcryptjs` (cost 10), the bcrypt algorithm in pure JavaScript, to avoid native build problems on Windows. See `docs/tech-decisions.md`.
- The seed has all five project categories (Cafe, Restaurant, Study space, Fast food, Dessert); only the first three have placeholder venues. Besides the seven agreed amenities it also has Quiet zone, Pet friendly and Sea view, which the team should keep or drop.
- The CSV columns above are defined by the importer. If `docs/data-collection-template.md` differs, change one of them so the two match (Mai owns the template).
- Spend ranges per price level (under 100 / 100-250 / 250-500 / over 500 EGP) are still to be confirmed with Mai.

## 11. Deployment and security (Milestone 3)

### Build and start commands (the host's settings)

| Setting | Value |
|---|---|
| Root directory | `backend` |
| Build command | `npm ci --include=dev && npm run build` (`--include=dev` because TypeScript is a development dependency and many hosts set `NODE_ENV=production` before the build) |
| Start command | `npm start` |
| Health check path | `/api/health` |
| Node version | 20 or newer |

### Environment variables on the host (never in git)

```
NODE_ENV=production
PORT=<set by the host>
DATABASE_URL=<production database address>
JWT_SECRET=<fresh random value, at least 32 characters>
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://<frontend-address>
CROWD_STALE_MINUTES=120
ALLOW_DB_RESET=false
```

`DATABASE_URL` is connected with an encrypted, certificate-checked connection (`sslmode=verify-full` is added automatically for a database that is not on localhost). Generate the secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` and never reuse the one from your `.env`. `APP_TIMEZONE` is not read: opening hours always use `Africa/Cairo`.

**The server refuses to start in production** if: `JWT_SECRET` is shorter than 32 characters or looks like an example; `CORS_ORIGIN` is missing, `*`, `http://` or localhost; `DATABASE_URL` is localhost; `ALLOW_DB_RESET` or `RATE_LIMIT_DISABLED` is `true`; or the development account `dev@spotted.example` exists in the database.

### First production setup (once)

1. Create an empty database at the host; **take a snapshot or backup before every data load**.
2. From your computer, with `DATABASE_URL` and `NODE_ENV=production` set for the command only: `npm run db:schema` (creates the tables; refuses if tables exist).
3. `npm run data:check -- --gate` on the final CSV, then `npm run data:import -- --file ../data/venues.csv` with the same variables (no `--reset`, no dev user).
4. Deploy, then run the smoke test of the Milestone 3 plan (section 8.3) and check `GET /api/venues` shows only real venues (no name containing "(fictional)").
5. Put the production address in your local `.env` as `PRODUCTION_DATABASE_URL` so that no script or test run on your computer can touch it by mistake.

A production database is never reset. To redo a load, restore the snapshot or create a new empty database.

### What protects the API

| Protection | Setting |
|---|---|
| General rate limit per network address | 1000 requests per 15 minutes (`RATE_LIMIT_GENERAL_MAX`); `/api/health` is exempt |
| Failed logins per address | 10 per 15 minutes (`RATE_LIMIT_LOGIN_MAX`); correct logins are not counted |
| New accounts per address | 5 per hour (`RATE_LIMIT_REGISTER_MAX`) |
| Crowd reports | 1 per user per place per 10 minutes (`CROWD_REPORT_COOLDOWN_MINUTES`), stored in the database |
| Security headers | `helmet` (content-type sniffing off, HSTS, and so on); photos stay loadable from the frontend origin |
| Request rules | JSON bodies only (415), at most 100 kb (413), `x-powered-by` removed |
| Errors | The standard shape only; stack traces and database details stay in the server log |
| Logs | One line per request: time, method, path, status, milliseconds. No query string, body, token or IP address |

All limits answer `429 RATE_LIMITED` with a `Retry-After` header. **Many testers on one Wi-Fi network share one address**, so before the user test days raise `RATE_LIMIT_REGISTER_MAX` (for example to 40) on the host, or have the testers use the shared test account instead of registering. The counters are kept in memory (fine for one server; they reset when the server restarts).