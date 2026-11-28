# Spotted Frontend

React 19 + TypeScript web app built with Vite, styled with Tailwind CSS v4, with interactive maps rendered via Leaflet (`react-leaflet`).

## Features

- **Bilingual (English & Arabic RTL):** Complete translations for UI, categories, amenities, and Alexandria districts with dynamic `<html dir="rtl">` switching.
- **Dark Mode & Light Mode:** Accessible contrast with semantic slate tokens, dark-mode map tiles, and persistent storage.
- **Interactive Leaflet Map:** Panoramic coastal view of Alexandria with smooth pan-to-pin, GPS detection, and district quick-jumping.
- **Head-to-Head Venue Comparison:** Compare up to 3 venues side-by-side with goal filters (Study, Coffee, Late Night), value/study/vibe scorecards, and differences-only amenities matrix.
- **Pocket Binder (Saved Places):** Split-screen layout (cards feed + sticky map), private sticky notes, and one-click directions.
- **Transparent Data-Trust Badges:** Every data point clearly shows its provenance (`verified`, `estimated`, `user_reported`, `simulated`, or `unavailable`).

## Commands

Run from this folder (`frontend/`).

| Command | What it does |
|---|---|
| `npm install` | Installs dependencies |
| `npm run dev` | Starts the dev server at http://localhost:5173 |
| `npm run build` | Type-checks (`tsc -b`) and builds for production (`vite build`) |
| `npm run lint` | Runs ESLint |

## Setup

Copy `.env.example` to `.env`. Vite reads `.env` variables prefixed with `VITE_`.

| Variable | Purpose | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:4000/api` |
| `VITE_USE_MOCKS` | `false` connects to real backend, `true` uses built-in mock data | `false` |
| `VITE_MAP_TILE_URL` | Map tile source | OpenStreetMap / CARTO Voyager |
| `VITE_MAP_ATTRIBUTION` | Attribution text displayed on the map | OpenStreetMap & CARTO |
| `VITE_MAP_DEFAULT_LAT` | Initial latitude (Alexandria center) | `31.2001` |
| `VITE_MAP_DEFAULT_LNG` | Initial longitude (Alexandria center) | `29.9187` |
| `VITE_MAP_DEFAULT_ZOOM` | Initial zoom level | `13` |

## Source Layout

```
src/
├── api/          # Typed API client (auth, venues, crowd reports, saved places)
├── auth/         # AuthProvider, useAuth, RequireAuth (session restoration & route guard)
├── components/   # MapView, VenueCard, DataQualityBadge, CrowdReportModal, AppHeader
├── context/      # ThemeLanguageContext, themeLanguageState, translations (Dark/Light + EN/AR RTL)
├── hooks/        # useUserLocation (GPS detection and Alexandria districts)
├── mocks/        # Fictional venues and mock API router (used when VITE_USE_MOCKS=true)
├── pages/        # ExplorePage, PlaceProfilePage, ComparePage, SavedPage, LoginPage
├── types/        # TypeScript models (match docs/api-contract.md)
├── utils/        # venuePhoto, format, time, compareStorage, savedStorage
└── config.ts     # Global configuration loader
```

## Conventions

- **Never show a value without its data-quality label.** Use `DataQualityBadge`.
- **No "live" or "now" wording** next to data that is not verified or user-reported within the staleness limit.
- **Map attribution must stay visible** and never be covered by other UI.
- **Directional styles:** Use logical Tailwind CSS utilities (`start-`, `end-`, `ps-`, `pe-`, `ms-`, `me-`) so RTL automatically inverts without custom hacks.
