# Spotted Frontend

React 19 + TypeScript web app built with Vite, styled with Tailwind CSS v4, with interactive maps rendered via Leaflet (`react-leaflet`).

**Live URL:** https://spotted-alex.vercel.app

## Features

- **Server-Side Explore & Filtering:** `FilterPanel`, `FilterChips`, URL-synced filter state (`useVenueFilters`), 300 ms search debounce, `AbortSignal` cancellation, `"Open now"` left-out notice, and manual `"Search this area"`.
- **Interactive Leaflet Map:** Bidirectional pin ↔ card sync, fit-all-pins, GPS detection, district quick-jumping, and mobile bottom-sheet / full-screen filter sheet.
- **Side-by-Side Comparison (`/compare`):** Compare 2–3 venues with shareable URLs, per-cell badges, difference highlighting, and save-to-account support.
- **Saved Places & Comparisons (`/saved`):** Backed by `/api/me/saved-places` and `/api/me/comparisons`, split-screen layout on desktop and `List | Map` switch on mobile.
- **Accounts, Profile & Email Flows:** `/login`, `/signup`, `/profile` (edit name, change password, view submitted crowd reports), `/verify-email`, and `/reset-password`.
- **Bilingual (English & Arabic RTL) & Dark/Light Mode:** Logical Tailwind utilities and dynamic `<html dir="rtl">` switching.
- **Transparent Data-Trust Badges:** Every fact displays `DataQualityBadge` (`verified`, `estimated`, `user_reported`, `simulated`, or `unavailable`).
- **Performance & Resilience:** Route-level `React.lazy` splitting, map-tile `preconnect` hints, `ErrorBoundary`, and SPA fallback routing (`vercel.json`, `public/_redirects`).
- **Study-Mode Logger:** Hidden by default; activate with `?study=P01` and toggle with `Ctrl + Shift + L` to record task durations and export CSV.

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
├── pages/        # ExplorePage, PlaceProfilePage, ComparePage, SavedPage, LoginPage, ProfilePage, VerifyEmailPage, ResetPasswordPage
├── types/        # TypeScript models (match docs/api-contract.md)
├── utils/        # venuePhoto, format, time, compareStorage, savedStorage
└── config.ts     # Global configuration loader
```

## Conventions

- **Never show a value without its data-quality label.** Use `DataQualityBadge`.
- **No "live" or "now" wording** next to data that is not verified or user-reported within the staleness limit.
- **Map attribution must stay visible** and never be covered by other UI.
- **Directional styles:** Use logical Tailwind CSS utilities (`start-`, `end-`, `ps-`, `pe-`, `ms-`, `me-`) so RTL automatically inverts without custom hacks.
