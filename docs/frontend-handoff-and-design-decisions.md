# Spotted — Frontend Handoff & Design Decisions Guide

**Target Audience:** Teammates & AI Coding Agents continuing frontend development  
**Last Verified Commit:** `cf55580` (`main`, clean working tree, synced with `origin/main`)  
**Tech Stack:** React 19.3 + TypeScript 6 + Vite 8.3 + Tailwind CSS v4.3 + Leaflet 1.9 (`react-leaflet` 5.0) + `lucide-react`

---

## 1. Quick Start & Environment

### Run Locally
```bash
# 1. Backend (Terminal 1) — runs on http://localhost:4000
cd backend
npm install
npm run dev

# 2. Frontend (Terminal 2) — runs on http://localhost:5173
cd frontend
npm install
npm run dev
```

### Environment Variables (`frontend/.env`)
Template lives in `frontend/.env.example`. `frontend/src/config.ts` reads `VITE_*` variables:
- `VITE_API_URL` (default: `http://localhost:4000/api`)
- `VITE_USE_MOCKS` (`false` = live Express/Neon backend; `true` = offline mock router in `src/mocks/router.ts`)
- `VITE_MAP_TILE_URL` (default: `https://tile.openstreetmap.org/{z}/{x}/{y}.png`)
- `VITE_MAP_ATTRIBUTION` (default: `&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>`)
- `VITE_MAP_DEFAULT_LAT` / `LNG` / `ZOOM` (default: `31.2001`, `29.9187`, `13`)

### Verification Commands
```bash
cd frontend
npx tsc -b        # TypeScript check
npm run build     # tsc -b && vite build (must exit 0)
npm run lint      # ESLint
```

### Dev Account (Seeded in Neon DB)
- **Email:** `dev@spotted.example`
- **Password:** `SpottedDev#2026`

---

## 2. Current Frontend Architecture (`frontend/src/`)

```text
frontend/src/
├── App.tsx                       # Root router, ThemeLanguageProvider, AuthProvider, AppHeader, FloatingAmbientDock
├── main.tsx                      # React 19 mount
├── config.ts                     # Typed env loader
├── index.css                     # Tailwind v4 @import, @custom-variant dark, @theme font tokens
├── auth/
│   ├── AuthProvider.tsx          # Session owner (restores GET /me on mount & 'auth-changed')
│   ├── authContext.ts            # AuthContext, AuthStatus, AuthValue types
│   ├── useAuth.ts                # Hook for consuming AuthContext (throws outside AuthProvider)
│   └── RequireAuth.tsx           # Route guard component for protected pages
├── api/
│   ├── client.ts                 # fetch wrapper, JWT ('spotted_token'), 401 handler, mock fallback
│   ├── venues.ts                 # getVenues(), getVenue(id)
│   └── account.ts                # register, login, logout, getMe, saved-places & comparisons APIs, crowd reports
├── context/
│   ├── ThemeLanguageContext.tsx  # ThemeLanguageProvider (Dark/Light + EN/AR RTL DOM sync)
│   ├── themeLanguageState.ts     # ThemeLanguageContext & useThemeLanguage() hook
│   └── translations.ts           # TRANSLATIONS dictionary & translateCategory/District/Amenity helpers
├── hooks/
│   └── useUserLocation.ts        # Shared external-store hook (GPS + 8 Alexandria districts + localStorage)
├── components/
│   ├── AppHeader.tsx             # Sticky top nav, district/GPS picker, saved badge, auth dropdown
│   ├── FloatingAmbientDock.tsx   # Floating bottom-end EN/عربي & Light/Dark pill
│   ├── MapView.tsx               # Leaflet MapContainer, TileLayer, MapPanController, user + venue pins
│   ├── venuePin.ts               # Custom Leaflet divIcons (Coastal Disc Tokens + pulsing user beacon)
│   ├── VenueCard.tsx             # Explore directory card (photo, badges, crowd, save/compare actions)
│   ├── DataQualityBadge.tsx      # Option A Pill+Dot provenance badge + click popover (EN/AR)
│   ├── dataQualityConfig.ts      # Canonical styles & explanations for the 5 quality labels
│   ├── CrowdReportModal.tsx      # Modal to submit live crowd level (POST /venues/:id/crowd-reports)
│   ├── InfoGroup.tsx             # Wrapper for provenance-labelled sections
│   ├── EmptyState.tsx            # Shared empty state UI
│   ├── ErrorState.tsx            # Shared error state UI with retry button
│   ├── LoadingSkeleton.tsx       # Shared skeleton loaders (e.g. variant="profile")
│   └── StateIllustration.tsx     # SVG illustrations for shared states
├── pages/
│   ├── ExplorePage.tsx           # Map banner + search/filters + VenueCard grid
│   ├── PlaceProfilePage.tsx      # 2-column Civic Dossier + sticky trust rail + CrowdReportModal
│   ├── ComparePage.tsx           # Up to 3 venues, goal filters, scorecard, amenities matrix
│   ├── SavedPage.tsx             # Split-screen "Pocket Binder" (cards + sticky map + private notes)
│   ├── LoginPage.tsx             # Unified Login / Register (/login, /signup, /register)
│   ├── NotFoundPage.tsx          # 404 fallback
│   └── DesignPlayground.tsx      # Interactive theme/language/component preview at /design-preview
├── utils/
│   ├── venuePhoto.ts             # Shared photo resolver (maps /placeholders/* or null to curated photos + local SVG fallback)
│   ├── savedStorage.ts           # localStorage persistence for saved IDs & private notes
│   ├── compareStorage.ts         # localStorage persistence for compare IDs (max 3)
│   ├── format.ts                 # Price, hours, weekday, Google Maps URL, Haversine distance
│   └── time.ts                   # Relative time & date formatting (EN/AR)
├── types/
│   └── venue.ts                  # TypeScript interfaces matching docs/api-contract.md
└── mocks/                        # Offline mock server & 8 Alexandria fixtures (synced with DB seed)
```

### Routes (`App.tsx`)
| Path | Component | Notes |
|---|---|---|
| `/` | `ExplorePage` | Main map + directory |
| `/place/:id` | `PlaceProfilePage` | Supports `location.state.from` to return with filters |
| `/compare` | `ComparePage` | Side-by-side comparison (max 3 venues) |
| `/saved` | `SavedPage` | Saved places binder + notes |
| `/login`, `/signup`, `/register` | `LoginPage` | Redirects to `/` if already authenticated |
| `/design-preview` | `DesignPlayground` | Internal UI/theme/RTL exploration page |
| `*` | `NotFoundPage` | Catch-all 404 |

---

## 3. Design Decisions Reference

All visual and UX decisions below are implemented in code and **should be kept consistent** across any new screens or refactors.

### 3.1 Typography & Color Palette (`index.html` + `index.css`)
- **Fonts (Decision 3):**
  - `--font-sans`: `'Nunito', 'Alexandria', system-ui, sans-serif` — Nunito for English UI, Alexandria for Arabic UI (loaded via Google Fonts in `index.html`).
  - `--font-mono`: `ui-monospace, Consolas, 'Courier New', monospace` (IBM Plex Mono also linked) — used for logo accent, coordinates, timestamps, and uppercase micro-labels (`text-[11px] font-mono uppercase tracking-wider`).
- **Color Tokens:**
  - **Brand / Primary:** `indigo-600` / `indigo-700` (hover `indigo-800`).
  - **Light Mode Surface:** `bg-slate-50` canvas, `bg-white` cards, `border-slate-200/90`, `text-slate-900`.
  - **Dark Mode Surface:** `html.dark` sets `background-color: #0b0f19` (`bg-slate-950`), `bg-slate-900` cards, `border-slate-800`, `text-slate-100`.
  - **Tailwind v4 Dark Variant:** `@custom-variant dark (&:where(.dark, .dark *));` in `index.css` so dark mode is driven strictly by the `.dark` class on `<html>`.

### 3.2 Theme & Bilingual RTL System (Decision 15)
- **State Owner:** `ThemeLanguageContext.tsx` persists `spotted_theme` (`'light' | 'dark'`) and `spotted_lang` (`'en' | 'ar'`) in `localStorage`.
- **DOM Side Effects:** Toggling updates `document.documentElement.classList` (`dark`), `dir` (`rtl` / `ltr`), and `lang` (`ar` / `en`).
- **Toggle Placement (Option C — Floating Ambient Dock):** `FloatingAmbientDock.tsx` sits fixed at `bottom-5 end-5 z-40` with EN/عربي and Sun/Moon buttons. Keep it above content but below modals (`z-50`).
- **Directional CSS Rule:** Always use **Tailwind logical utilities** (`start-`, `end-`, `ps-`, `pe-`, `ms-`, `me-`, `text-start`, `text-end`, `rtl:rotate-180`) instead of `left-`/`right-`/`pl-`/`pr-`.
- **Domain Translation Helpers:** Always pass raw backend strings through `translateCategory(cat, language)`, `translateDistrict(dist, language)`, and `translateAmenity(amenity, language)` exported from `ThemeLanguageContext.tsx`.

### 3.3 Data Provenance & Honesty System (Core Product Rule)
- **Visual Pattern (Option A — Pill + Dot):** Implemented in `DataQualityBadge.tsx` and `dataQualityConfig.ts`.
  - `verified` → Emerald (`bg-emerald-50 text-emerald-800`)
  - `estimated` → Sky (`bg-sky-50 text-sky-800`)
  - `user_reported` → Violet (`bg-violet-50 text-violet-800`)
  - `simulated` → Amber (`bg-amber-50 text-amber-800`)
  - `unavailable` → Slate (`bg-slate-100 text-slate-600`)
- **Non-negotiable Rules:**
  1. Never display a venue attribute (hours, price, crowd, amenities, contact, address) without its `DataQualityBadge`.
  2. Never use `"live"` or `"now"` wording for `estimated`, `simulated`, or `unavailable` data.
  3. Clicking a badge opens an accessible popover (`role="dialog"`, `Escape` closes) explaining the label in EN/AR plus `sourceNote` and `updatedAt`.
  4. `unavailable` groups always hold `null` (or `[]`) and `updatedAt: null`.

### 3.4 Map & Location Design
- **Library:** Leaflet 1.9.x + `react-leaflet` 5.0 (note: `react-leaflet` v5 uses Hippocratic License 2.1, recorded in `docs/tech-decisions.md`).
- **Custom Pins (Option C — Floating Coastal Disc Tokens in `venuePin.ts`):**
  - Default pin: `30×30px` white circle, `2px solid #4f46e5` border, category-specific inline SVG (coffee cup, book, utensils, cake, or dot).
  - Selected pin: `38×38px` filled `#4338ca`, white `3px` border, `scale(1.08)`.
  - User location pin: `26×26px` pulsing blue radar dot (`zIndexOffset={2000}`).
- **Panning (`MapPanController`):** `map.flyTo(..., 16)` when a venue is selected; `map.flyTo(..., 14)` when user district/GPS changes.
- **Location Store (`useUserLocation.ts`):** Uses `useSyncExternalStore` so `AppHeader`, `ExplorePage`, `ComparePage`, and `SavedPage` share one location state (`spotted_user_location` in `localStorage`) with 8 preset Alexandria districts (Sidi Gaber, Stanley Bay, Downtown Fouad, Glim Beach, Smouha, Mansheya, Bahary, Roushdy) plus browser GPS.
- **Attribution Rule (NFR-7):** Leaflet attribution at `bottomright` must remain visible and unobstructed on all viewports. Never strip the `Referer` header.

### 3.5 Page Layout Decisions
- **Explore (`ExplorePage.tsx`):** Collapsible panoramic coastline map banner (`#alexandria-map-banner`) above filter bar and `VenueCard` grid. Clicking a pin scrolls smoothly to `#venue-card-{id}`; clicking a card expands/scrolls to the map and flies to the pin.
- **Place Profile (`PlaceProfilePage.tsx`):** 2-column Civic Dossier (`lg:grid-cols-12`): left 7 cols for hero photo, narrative description, amenities, contact; right 5 cols sticky (`lg:sticky lg:top-20`) trust rail for live crowd + `CrowdReportModal`, Cairo-timezone weekly schedule, and price guide. Uses `LoadingSkeleton`, `ErrorState` (with retry), and `EmptyState` for 404/invalid IDs.
- **Compare (`ComparePage.tsx`):** Max 3 venues side-by-side. Goal filter pills (`all` | `study` | `coffee` | `late`) dynamically highlight winners (Best Price, Quietest Crowd, Nearest to You) and compute a 3-axis **Venue Scorecard** (Value, Work/Study, Atmosphere). Includes a toggleable `Differences Only` amenities matrix.
- **Saved (`SavedPage.tsx`):** Sub-variant C responsive split-screen ("Pocket Binder") — scrollable saved cards with inline editable personal notes on the left, sticky `MapView` on the right (with `List | Map` tab switcher on mobile).

---

## 4. Known Gaps & Next Steps for Continuing Work

The next teammate or agent picking up frontend work should be aware of these exact items:

1. **Sync Saved Places & Comparisons with Backend API (Currently Local-Only):**
   - `frontend/src/api/account.ts` already defines `getSavedPlaces`, `savePlace`, `unsavePlace`, `getComparisons`, `createComparison`, and `deleteComparison` wired to `/me/saved-places` and `/me/comparisons`.
   - However, `VenueCard.tsx`, `PlaceProfilePage.tsx`, `SavedPage.tsx`, and `ComparePage.tsx` currently read/write via `utils/savedStorage.ts` and `utils/compareStorage.ts` (`localStorage` + `saved-updated` / `compare-updated` window events).
   - **Next step:** When a user is logged in (`getToken()` present), hydrate/sync saved places and comparisons with the backend API, keeping `localStorage` as guest fallback.

2. **`ComparePage.tsx` Still Uses `MOCK_VENUES`:**
   - Line 17 & 85 of `ComparePage.tsx` import `MOCK_VENUES` directly instead of calling `getVenues()` / `getVenue(id)` from `src/api/venues.ts`.
   - **Next step:** Fetch live venue details by ID from `getVenue(id)` (and `getVenues()` for the add-place modal) so newly submitted crowd reports or DB updates reflect in Compare.

3. **Hardcoded District/Detail Fallbacks in `SavedPage.tsx` & `VenueCard.tsx`:**
   - `SavedPage.tsx` uses `VENUE_DISTRICTS` keyed by IDs `1..8`, and `VenueCard.tsx` has `VENUE_EXTRA_DETAILS` / `VENUE_EXTRA_DETAILS_AR` (photos are now unified in `utils/venuePhoto.ts`). If the backend adds venues `9+`, add graceful fallbacks or move district/photo metadata into the API response.

4. **Dynamic Dark Mode Map Tiles:**
   - `MapView.tsx` reads `config.map.tileUrl` from `.env`. Switching to dark mode does not currently swap to a dark tile URL (e.g. CARTO Dark Matter) unless `MapView` checks `useThemeLanguage().isDark` or applies a CSS filter.

5. **Cleanup Candidates Before Final Submission:**
   - `src/pages/DesignPlayground.tsx` (`/design-preview` in `App.tsx`) is a development exploration sandbox; decide with the team whether to keep it for demo walkthroughs or remove the route before final submission.
