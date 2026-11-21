# Spotted backend (Milestone 1)

TypeScript + Express 5 API on PostgreSQL. Owner of this part: **Person 5 (Nada)**.

> **All data in the database is placeholder data.** The 8 venues are fictional ("Example Cafe 1 (fictional)" and so on). Names, addresses, phone numbers, prices, opening hours and photos are invented. Some data-quality labels (for example `verified`) are in the seed only to exercise the interface and do not mean anything was checked. The coordinates only spread the venues over Alexandria so the map looks useful.

## 1. Prerequisites

- Node.js LTS (20 or newer) and npm
- PostgreSQL 14 or newer, running locally (the team uses PostgreSQL 18)
- On Windows PowerShell, if `npm` is blocked by the execution policy, run once:
  `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## 2. Setup (copy and paste)

```bash
cd backend
npm install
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

**Create the tables and load the placeholder data (one command):**

```bash
npm run db:setup
```

This drops and recreates every Spotted table, then seeds it. It is safe to re-run on a development database and **must never be pointed at real data**. `npm run db:schema` creates the tables only.

**Run the API:**

```bash
npm run dev        # auto-restarts on changes, http://localhost:4000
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
| `npm test` | Run the automated tests (needs `db:setup` first) |
| `npm run typecheck` | TypeScript check without building |

## 5. Conventions

- **JSON only.** Success codes: 200, 201, 204.
- **Error shape (always):**
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "Human readable message", "details": [] } }
  ```
  Codes used: `VALIDATION_ERROR` (400), `UNAUTHORIZED` (401), `NOT_FOUND` (404), `CONFLICT` (409), `DATABASE_UNAVAILABLE` (503), `INTERNAL_ERROR` (500). `details` is a list such as `[{ "field": "password", "message": "..." }]`.
- **Quality labels (exact spelling):** `verified`, `estimated`, `user_reported`, `simulated`, `unavailable`. **Crowd levels:** `quiet`, `moderate`, `busy`.
- **Group pattern:** every information group is `{ value, quality, updatedAt }`. A group labelled `unavailable` **never** carries a value (`null`, or `[]` for lists) and has `updatedAt: null`.
- **Time zone:** `Africa/Cairo`. **Weekdays:** 0 = Sunday ... 6 = Saturday. Times are `"HH:MM"`. An opening row with `closesAt` earlier than `opensAt` runs past midnight.
- **CORS:** only the origin(s) in `FRONTEND_ORIGIN` are allowed.
- **Photos:** seeded photo URLs look like `/placeholders/placeholder.svg`. They are served by this API, so the frontend must prefix them with the API base URL (`VITE_API_URL`).

## 6. Endpoints

| Method and path | Auth | Status | Notes |
|---|---|---|---|
| `GET /health` | no | **complete** | Checks database and returns `{ status: "ok" }` |
| `GET /categories` | no | **complete** | List of venue categories from database |
| `GET /amenities` | no | **complete** | List of amenities from database |
| `GET /venues` | no | **complete** | List venues with filtering (distance, openNow, category, price, amenities) |
| `GET /venues/:id` | no | **complete** | Venue detail dossier with data-quality provenance |
| `POST /auth/register` | no | **complete** | Registers user with bcrypt hash, returns JWT + profile |
| `POST /auth/login` | no | **complete** | Verifies credentials, returns JWT + profile |
| `GET /me` | yes | **complete** | Restores authenticated session on page load |
| `GET /me/saved-places`, `POST /me/saved-places`, `DELETE /me/saved-places/:venueId` | yes | **complete** | Manages user saved places |
| `GET /me/comparisons`, `POST /me/comparisons`, `DELETE /me/comparisons/:id` | yes | **complete** | Manages user saved comparisons |
| `GET /venues/:id/crowd-reports`, `POST /venues/:id/crowd-reports` | POST only | **complete** | Community crowd reporting with staleness flag |

### `GET /health`

Returns `200 { "status": "ok" }` when the API is up and the database answers. If the database is unreachable: `503` with code `DATABASE_UNAVAILABLE`.

```bash
curl http://localhost:4000/health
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

Real example (`GET /venues?category=cafe&limit=1&lat=31.2153&lng=29.9553`):

```json
{
  "data": [
    {
      "id": 1,
      "name": "Example Cafe 1 (fictional)",
      "category": "Cafe",
      "location": { "latitude": 31.215, "longitude": 29.944 },
      "priceLevel": 2,
      "amenities": ["Air conditioning", "Power outlets", "Wi-Fi"],
      "openNow": false,
      "quality": {
        "address": "simulated", "openingHours": "estimated", "prices": "estimated",
        "amenities": "verified", "contact": "simulated", "photos": "simulated"
      },
      "distanceKm": 1.08
    }
  ],
  "meta": { "total": 4, "limit": 1, "offset": 0, "notes": [] }
}
```

- `openNow` is `true`, `false`, or `null` when the venue's hours are unavailable (do not show `null` as "closed").
- `quality` gives the label of each group so the list can show a badge without a second request. `priceLevel` and `amenities` follow the "unavailable has no value" rule.
- With `openNow=true`, `meta.openNowExcludedUnavailable` is the number of otherwise matching venues left out because their hours are unavailable, and `meta.notes` says so in words.

Errors: `400 VALIDATION_ERROR` for a bad value or a bad combination, for example `priceMin=9`, `sort=distance` without `lat` and `lng`, or `priceMin` greater than `priceMax`.

Partly implemented: none of the filters is a stub. Known simplifications: text search is a plain `ILIKE` substring match (no ranking or typo tolerance); "open now" supports one opening interval per day; distance is computed for every candidate row (fine for 20 to 40 venues, would need a bounding-box pre-filter or PostGIS for thousands).

### `GET /venues/:id`

Full profile with provenance for each group. Response shape (shortened, real values):

```json
{
  "id": 1,
  "name": "Example Cafe 1 (fictional)",
  "category": "Cafe",
  "description": "Placeholder description. Not a real venue.",
  "location": { "latitude": 31.215, "longitude": 29.944 },
  "address": { "value": "Example Street 1, Smouha, Alexandria (placeholder)", "quality": "simulated", "updatedAt": "2026-11-01T09:00:00.000Z" },
  "openingHours": {
    "value": [ { "weekday": 0, "opensAt": "08:00", "closesAt": "23:00", "isClosed": false } ],
    "quality": "estimated", "updatedAt": "2026-11-01T09:00:00.000Z"
  },
  "openNow": false,
  "prices": { "level": 2, "minEgp": 60, "maxEgp": 150, "quality": "estimated", "updatedAt": "2026-11-01T09:00:00.000Z" },
  "amenities": { "value": ["Air conditioning", "Power outlets", "Wi-Fi"], "quality": "verified", "updatedAt": "2026-11-01T09:00:00.000Z" },
  "contact": { "value": { "phone": "+20 000 000 0001", "website": "https://example.com/venue-1" }, "quality": "simulated", "updatedAt": "2026-11-01T09:00:00.000Z" },
  "photos": { "value": [ { "url": "/placeholders/placeholder.svg", "caption": "Placeholder photo (not a real image)", "sortOrder": 0 } ], "quality": "simulated", "updatedAt": "2026-11-01T09:00:00.000Z" },
  "crowd": { "level": "moderate", "reportedAt": "2026-11-13T23:58:40.595Z", "quality": "user_reported", "isStale": false }
}
```

(`openingHours.value` lists one entry per weekday that has a row; the real response contains all seven for this venue.)

- **Unavailable groups:** for example venue 7 returns `"openingHours": { "value": null, "quality": "unavailable", "updatedAt": null }` and `"openNow": null`; venue 5 returns `"photos": { "value": [], "quality": "unavailable", "updatedAt": null }`; venue 6 returns `prices` with `level`, `minEgp`, `maxEgp` all `null`.
- **Crowd:** taken from the newest crowd report. `isStale` is `true` when the report is older than `CROWD_STALE_MINUTES` (default 90); show it as old, never as live. A venue with no reports returns `{ "level": null, "reportedAt": null, "quality": "unavailable", "isStale": null }`.
- **Contact** is one group (`phone` and `website` share a label).

Errors: `404 NOT_FOUND` for an unknown id; `400 VALIDATION_ERROR` if the id is not a positive integer.

### `POST /auth/register`

Body: `{ "name": "Nada Example", "email": "nada@example.test", "password": "longenough1" }`

- Name 1 to 100 characters, valid email (stored lower-cased), password 8 to 72 bytes.
- `201` returns `{ "user": { "id", "name", "email", "createdAt" } }`. The password hash is never returned. No token is issued; call `/auth/login` next.
- `409 CONFLICT` if the email is already registered (case-insensitive). `400 VALIDATION_ERROR` for invalid input or invalid JSON.

```bash
curl -X POST http://localhost:4000/auth/register -H "Content-Type: application/json" \
  -d '{"name":"Nada Example","email":"nada@example.test","password":"longenough1"}'
```

### `POST /auth/login`

Body: `{ "email": "nada@example.test", "password": "longenough1" }`

- `200` returns `{ "token": "<JWT>", "user": { "id", "name", "email", "createdAt" } }`. Send the token as `Authorization: Bearer <token>` on protected endpoints. It expires after `JWT_EXPIRES_IN` (default 7 days).
- `401 UNAUTHORIZED` ("Incorrect email or password") for a wrong password **or** an unknown email. `400 VALIDATION_ERROR` for missing fields.

```bash
curl -X POST http://localhost:4000/auth/login -H "Content-Type: application/json" \
  -d '{"email":"dev@spotted.example","password":"SpottedDev#2026"}'
```

## 7. Tests and manual verification

**Automated:** `npm test` runs 29 tests (Vitest and Supertest) covering: health check; `GET /venues` with combined category, amenity and price filters, text search, distance, pagination and validation errors; "open now" at fixed Cairo times including past-midnight and closed-day cases; `GET /venues/:id` including unavailable groups, stale crowd and 404; register, duplicate email, validation, login and 401 cases; the `requireAuth` middleware (missing, forged and valid tokens); and database rules (label enum, 2 to 3 comparison items, "unavailable has no value"). The tests need the seeded database and only create and delete their own temporary users.

**Manual checklist** (API running on port 4000; `curl.exe` on Windows PowerShell, or use Postman):

1. `curl http://localhost:4000/health` returns `{"status":"ok"}`.
2. `curl "http://localhost:4000/venues"` returns 8 venues and `meta.total` 8.
3. `curl "http://localhost:4000/venues?category=cafe&amenities=wi-fi&priceMax=2"` returns venues 1, 4 and 8.
4. `curl "http://localhost:4000/venues?lat=31.2153&lng=29.9553&maxDistanceKm=3&sort=distance"` returns venues with `distanceKm`, nearest first.
5. `curl "http://localhost:4000/venues?openNow=true"` returns only open venues and mentions the unavailable-hours exclusion in `meta.notes`.
6. `curl http://localhost:4000/venues/7` shows `openingHours` as `unavailable` with `value: null`.
7. `curl -i http://localhost:4000/venues/999` returns 404 with the error shape.
8. Register and then log in (commands above); log in as the development account.
9. Wrong password at `/auth/login` returns 401.
10. `curl -i -H "Origin: http://localhost:5173" http://localhost:4000/health` includes `Access-Control-Allow-Origin: http://localhost:5173`.

**Verified in development:** the schema creates from scratch and seeds with `npm run db:setup`; the compiled build (`npm run build`, then running `dist/server.js`) responds; all 29 automated tests pass; all examples in this file were taken from the running API. This was run against PostgreSQL 16 on Linux and Node 22. It has not yet been run on Windows with PostgreSQL 18, so please run `npm run db:setup` and `npm test` on your machine and report anything that differs.

## 8. Folder layout

```
backend/
├── db/schema.sql            tables, enums, constraints, indexes (commented)
├── db/seed.sql              fictional placeholder data
├── public/placeholders/     placeholder photo served at /placeholders
├── scripts/db-setup.ts      npm run db:setup
├── src/app.ts               builds the Express app (used by server and tests)
├── src/server.ts            starts listening
├── src/config.ts            reads environment variables
├── src/errors.ts            error shape and handlers
├── src/time.ts              Cairo weekday and time
├── src/middleware/auth.ts   requireAuth (JWT)
├── src/routes/              health, auth, venues
└── tests/api.test.ts
```

## 9. Assumptions to confirm with the team

- Weekday numbering is 0 = Sunday (matches JavaScript and PostgreSQL). Tell Person 2 and Person 4 so the hours display matches.
- Crowd staleness threshold is 90 minutes (`CROWD_STALE_MINUTES`). Person 1's data-trust rules may set a different number; change it in `.env`.
- The plan says seed data should be "simulated or unavailable" but also use all five labels. The seed uses all five and marks the non-simulated labels as placeholders in `source_note`.
- `POST /auth/register` returns the user only (no token), so the flow is register, then login.
- The plan lists "bcrypt or argon2"; we use `bcryptjs` (the bcrypt algorithm in pure JavaScript) to avoid native build problems on Windows. See `docs/tech-decisions.md`.
