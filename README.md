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
- **Database:** TODO (Nada): PostgreSQL by default, version and install notes to be added

## Run the frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

**Without the backend:** in `frontend/.env`, set `VITE_USE_MOCKS=true` and restart `npm run dev`. The app then uses 7 fictional venues built into the frontend, so you can work on screens before the API exists. Set it back to `false` to use the real API.

## Run the backend

TODO (Nada): replace this section with the exact commands. Expected shape:

```bash
cd backend
npm install
cp .env.example .env
npm run db:setup     # creates the schema and loads the seed data
npm run dev
```

The API runs at http://localhost:4000/api. Its endpoints are described in [`docs/api-contract.md`](docs/api-contract.md).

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
