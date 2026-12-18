# Spotted

**Everything you need to know to choose where to go, in one place.**

Spotted is a web app that helps people decide where to go in Alexandria (cafés, quiet study spots, restaurants, and seaside venues) by combining an interactive map, source-labelled venue profiles, time-stamped crowd reports, multi-criteria filters, and head-to-head comparison.

Every piece of venue information is explicitly labelled with how far it can be trusted: **Verified, Estimated, User-reported, Simulated, or Not available**. Nothing is shown as live unless freshly reported (within 120 minutes).

Course project for Human Computer Interaction, Alexandria University, Faculty of Engineering.

**Team:** Shahd Khaled, Nesma Ashraf, Nada Mohamed, Shams Alaa, Mai Khalifa

**Live deployment:**
- **Web app:** https://spotted-alex.vercel.app
- **API:** https://spotted-api.vercel.app/api (`GET /api/health` → `{"status":"ok"}`)

---

## Key Features

- **🗺️ Interactive Alexandria Leaflet Map:** Pan/zoom map with custom category pins, bidirectional pin ↔ card sync, GPS detection, quick Alexandria district picker, fit-all-pins control, and a manual **"Search this area"** button.
- **🔎 Server-Side Search, Filtering & Sorting:** Text search (name, category, description), multi-select categories, price range (`1`–`4` in EGP), amenities (must match all), **"Open now"** in Cairo time (with explicit notice of venues left out for unavailable hours), distance filter, sort (`distance`, `price`, `name`), removable filter chips, zero-results helper, and URL-persisted filter state.
- **🏷️ Data-Trust Labels Everywhere:** Every information group carries a clickable `DataQualityBadge` (`Verified`, `Estimated`, `User-reported`, `Simulated`, or `Not available`) showing explanation, source note, and timestamp. Crowd reports older than **120 minutes** are flagged **"Out of date"**.
- **⚖️ Side-by-Side Comparison:** Compare 2–3 venues with shareable URLs (`/compare?ids=...`), per-cell badges, difference highlighting, quick goal filters, and save-to-account support.
- **📑 Saved Places & Comparisons (`/saved`):** Synced with PostgreSQL (`/api/me/saved-places`, `/api/me/comparisons`), always showing current venue data.
- **👥 Community Crowd Reporting:** Signed-in users submit `Quiet`, `Moderate`, or `Busy` reports with automatic server timestamp, `User-reported` label, and a 10-minute per-user-per-venue cooldown (`429 RATE_LIMITED`).
- **👤 Accounts, Profile & Email Flows:** JWT authentication (`bcryptjs` cost 10), `/profile` page to edit display name, change password, and view submitted crowd-report history, plus email verification (`/verify-email`) and verified-email password reset (`/reset-password`).
- **🌐 Bilingual (English & Arabic RTL), Themes & Accessibility:** Logical Tailwind RTL utilities, Dark/Light mode, `4.5:1` contrast, `44 × 44 px` touch targets, skip link, focus traps, reduced motion, and mobile bottom-sheet / full-screen filter layout.
- **📊 Real Alexandria Dataset:** **15 real venues** loaded in production PostgreSQL (Neon) with team-captured photos resized under `400 KB` (`Cafe: 5`, `Restaurant: 3`, `Study space: 3`, `Fast food: 2`, `Dessert: 2`).

---

## Folder Layout

```
spotted/
├── README.md                  # Project overview and quickstart
├── CONTRIBUTING.md            # Git workflows and commit conventions
├── .gitignore                 # Environment, dependency, and build ignores
├── docs/                      # Requirements, tech decisions, API contract, ER diagram
├── design/                    # Wireframes and UI design notes
├── frontend/                  # React 19 + TypeScript app (Vite + Tailwind CSS v4)
└── backend/                   # Express 5 + TypeScript API with PostgreSQL
```

---

## Prerequisites

- **Node.js 20 or newer** (check with `node -v`) and npm
- **PostgreSQL 14 or newer** (or a free cloud database like [Neon](https://neon.tech/), [Supabase](https://supabase.com/), or [Render](https://render.com/))
- On Windows PowerShell, if `npm` is blocked, run once:
  `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

---

## Run the Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

- **Backend connection:** When `VITE_USE_MOCKS=false` in `frontend/.env`, the frontend queries the live backend API at `http://localhost:4000/api`.
- **Standalone mock mode:** Set `VITE_USE_MOCKS=true` to run completely offline using built-in mock fixtures without starting the backend.

---

## Run the Backend

Detailed instructions and endpoint specifications are in [`backend/README.md`](backend/README.md). In short:

1. Setup environment file:
   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```
2. Configure `backend/.env` with your PostgreSQL `DATABASE_URL` (local or cloud like Neon) and a random `JWT_SECRET`.
3. Create tables and load seed data:
   ```bash
   npm run db:setup
   ```
4. Start the backend:
   ```bash
   npm run dev        # Runs on http://localhost:4000
   ```

Check it works: [http://localhost:4000/api/health](http://localhost:4000/api/health) returns `{"status":"ok"}`.

## Run the Tests

The backend test suite must never run on the development or production database. Before every test file, `tests/setup.ts` chooses the database: `TEST_DATABASE_URL` if set, otherwise `DATABASE_URL`, which must then be a database on your own computer. It refuses remote databases and the production database.

If you have Docker (the quickest way, no cloud account needed):

```bash
# 1. From the repository root, start a local PostgreSQL (spot_dev + spot_test databases):
docker compose up -d

# 2. From backend/, copy .env.example to .env and fill in JWT_SECRET and TEST_DATABASE_URL:
cd backend
cp .env.example .env
# edit .env: add JWT_SECRET and set TEST_DATABASE_URL=postgresql://postgres:postgres@localhost:5432/spotted_test

# 3. Create the schema + seed in the TEST database only:
npm run test:db:setup

# 4. Run the tests:
npm test
```

Total: about 2 minutes after Docker pulls the image once.

Without Docker, install PostgreSQL 14+ locally, create an empty `spotted_test` database, set `TEST_DATABASE_URL` in `backend/.env`, then run `npm run test:db:setup` and `npm test` from `backend/`.

**Safety:** `npm run test:db:setup` runs `db-setup.ts` against `TEST_DATABASE_URL` only. The safety guard still refuses to run on a database that already has tables (unless `ALLOW_DB_RESET=true`) and never touches the production database.

### Development Test Account
- **Email:** `dev@spotted.example`
- **Password:** `SpottedDev#2026`

## Environment Variables

- **Frontend (`frontend/.env`):** `VITE_API_URL`, `VITE_USE_MOCKS`, `VITE_MAP_TILE_URL`, `VITE_MAP_ATTRIBUTION`, `VITE_MAP_MAX_ZOOM`, `VITE_MAP_DEFAULT_LAT`, `VITE_MAP_DEFAULT_LNG`, `VITE_MAP_DEFAULT_ZOOM`.
- **Backend (`backend/.env`):** `NODE_ENV`, `PORT`, `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`, `CROWD_STALE_MINUTES`, `CROWD_REPORT_COOLDOWN_MINUTES`, `TRUST_PROXY`, `ALLOW_DB_RESET`, `APP_URL`, `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `EMAIL_FROM`.
- **Live deployment (Vercel + Neon):** Frontend at https://spotted-alex.vercel.app, Backend API at https://spotted-api.vercel.app/api.
- **User-test study logger:** Append `?study=P01` to the URL and press `Ctrl + Shift + L` to time tasks and export interaction counts as CSV.

---

## Attribution & Data Integrity

- Seed venue coordinates are accurately positioned on land along the Alexandria Corniche and key commercial districts.
- Map tiles and data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under ODbL, and © [CARTO](https://carto.com/attributions). Map attribution remains visible across all screen sizes and themes.

---

## Project Documentation

| Document | Description |
|---|---|
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Branching strategy, pull requests, and commit guidelines |
| [`docs/api-contract.md`](docs/api-contract.md) | The REST API specification implemented across frontend and backend |
| [`docs/requirements.md`](docs/requirements.md) | Personas, user journeys, functional requirements, and evaluation plan |
| [`docs/tech-decisions.md`](docs/tech-decisions.md) | Architectural and technology choices with rationale |
| [`docs/er-diagram.md`](docs/er-diagram.md) | Database schema and entity relationship diagrams |
| [`docs/test-plan-final.md`](docs/test-plan-final.md) | Final end-to-end test plan |
| [`docs/user-test-materials.md`](docs/user-test-materials.md) | Printable user-test consent form, task cards, NASA-TLX, and observer sheet |
| [`backend/README.md`](backend/README.md) | Backend endpoints, database scripts, security, and deployment guide |
| [`frontend/README.md`](frontend/README.md) | Frontend component architecture, theme/i18n engine, and routes |
