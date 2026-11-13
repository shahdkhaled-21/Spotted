# Spotted frontend

React 19 + TypeScript app built with Vite, styled with Tailwind CSS, with the map done in Leaflet (react-leaflet).

## Commands

Run from this folder (`frontend/`).

| Command | What it does |
|---|---|
| `npm install` | Installs dependencies |
| `npm run dev` | Starts the dev server at http://localhost:5173 |
| `npm run build` | Type-checks and builds for production |
| `npm run lint` | Runs ESLint |
| `npm run format` | Formats `src/` with Prettier |

## Setup

Copy `.env.example` to `.env`. Vite only reads `.env` when it starts, so restart `npm run dev` after changing it.

| Variable | Purpose |
|---|---|
| `VITE_API_URL` | Base URL of the backend API |
| `VITE_USE_MOCKS` | `true` uses built-in fictional data and needs no backend |
| `VITE_MAP_TILE_URL`, `VITE_MAP_ATTRIBUTION`, `VITE_MAP_MAX_ZOOM` | Map tile source and its required attribution |
| `VITE_MAP_DEFAULT_LAT`, `VITE_MAP_DEFAULT_LNG`, `VITE_MAP_DEFAULT_ZOOM` | Where the map opens |

## Source layout

```
src/
├── api/          typed API client (every call goes through client.ts)
├── components/   MapView, DataQualityBadge, InfoGroup, AppHeader, ...
├── mocks/        fictional venues and a mock API (used when VITE_USE_MOCKS=true)
├── pages/        one file per route
├── types/        venue.ts: the API types (match docs/api-contract.md)
├── utils/        time and display formatting
└── config.ts     reads the VITE_ settings in one place
```

## Rules to keep

- **Never show a value without its data-quality label.** Use `InfoGroup` or `DataQualityBadge`.
- **No "live" or "now" wording** next to data that is not verified or user-reported within the staleness limit.
- **Map attribution must stay visible** and must never be covered by other UI.
- **Do not strip the Referer header** (no `referrerpolicy="no-referrer"`). OpenStreetMap blocks requests without it.
- Types in `src/types/venue.ts` must match `docs/api-contract.md`. Change the contract first, by pull request.
