# Spotted

**Everything you need to know to choose where to go, in one place.**

Spotted is a web app that helps people decide where to go (cafés, study spots, restaurants and similar places) by combining a map, useful information about places, filters and side-by-side comparison. Every piece of venue information is labelled with how far it can be trusted: **Verified, Estimated, User-reported, Simulated, or Not available**. Nothing is shown as live when it is not.

Course project for Human Computer Interaction, Alexandria University, Faculty of Engineering.

**Team:** Shahd Khaled, Nesma Ashraf, Nada Mohamed, Shams Alaa, Mai Khalifa

## Folder layout

```
spotted/
├── README.md
├── CONTRIBUTING.md        how we work (branches, pull requests, commits)
├── .gitignore
├── docs/                  requirements, tech decisions, API contract, ER diagram
├── design/                wireframes
├── frontend/              React + TypeScript app (Vite)
└── backend/               API and database
```

## Prerequisites

- **Node.js 22 or newer** (check with `node -v`) and npm
- **PostgreSQL 14 or newer**, running locally (the team uses PostgreSQL 18)
- On Windows PowerShell, if `npm` is blocked, run once: `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`

## Run the frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

**Without the backend:** in `frontend/.env`, set `VITE_USE_MOCKS=true` and restart `npm run dev`. The app then uses 7 fictional venues built into the frontend, so you can work on screens before the API exists. Set it back to `false` to use the real backend (start it first).

## Run the backend

Full instructions, the endpoint list and the troubleshooting table are in [`backend/README.md`](backend/README.md). In short:

1. Create an empty PostgreSQL database named `spotted` (in pgAdmin, or `psql -U postgres -c "CREATE DATABASE spotted;"`).
2. Install and create the settings file:

```bash
cd backend
npm install
cp .env.example .env
```

3. Open `backend/.env` and set your PostgreSQL password inside `DATABASE_URL` and a long random `JWT_SECRET`. Generate one with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

4. Create the tables, load the seed data and start the API:

```bash
npm run db:setup     # drops and recreates all tables, then seeds them (development databases only)
npm run dev          # http://localhost:4000
```

5. Check it works: open http://localhost:4000/health, which should show `{"status":"ok"}`. Run `npm test` for the automated tests (they need `db:setup` first).

Endpoints are described in [`backend/README.md`](backend/README.md) and [`docs/api-contract.md`](docs/api-contract.md).

## Data and attribution

- All venue data in the repository is **fictional development data**. It must be replaced by the real, team-collected dataset before user testing.
- Do not copy venue details, photos or reviews from Google Maps or similar services.
- Map tiles and data: © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the ODbL. The attribution must always stay visible on the map.

## Documents

| Document | What it is |
|---|---|
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | Branches, pull requests, commit messages |
| [`docs/api-contract.md`](docs/api-contract.md) | The API every part builds to |
| `docs/requirements.md` | Personas, user tasks, requirements, evaluation plan (Mai) |
| `docs/tech-decisions.md` | Technology choices with reasons (Mai) |
| `docs/er-diagram.md` | Database schema diagram (Nada) |
| `design/README.md` | Wireframes and design notes (Shams and Nesma) |
