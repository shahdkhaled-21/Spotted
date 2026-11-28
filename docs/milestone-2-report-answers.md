# Spotted: Milestone 2 Report — Filled Answers & Evidence

**Generated:** 28 Nov 2026  
**Repository State:** `main` at `dca6fcc` (clean working tree, synced with `origin/main`)  
**Note:** Everything below is verified from the codebase, `docs/`, and live command outputs. Items marked **[Fill manually]** require human/TA input or interactive browser actions.

---

## 1. Report rules
> **ANSWER:** Follow the Milestone 1 layout (`docs/milestone-2-report.md` lists the university header and team table). *[Fill manually if your TA gave extra template/page instructions.]*

---

## 2. Basic facts

| # | I need | ANSWER |
|---|---|---|
| 2.1 | Milestone 2 discussion & deadline | **[Fill manually]** |
| 2.2 | TA feedback on Milestone 1 | **[Fill manually — not in repo]** |
| 2.3 | Required template / section list | **[Fill manually]** (`docs/milestone-2-report.md` has the 5-section draft skeleton) |
| 2.4 | Final study area in Alexandria & why | `OQ-8` in `docs/requirements.md` is still **Open** (default map center: `31.2001, 29.9187`). Seed venues + district picker cover Alexandria Corniche & commercial hubs: Sidi Gaber, Stanley Bay, Downtown Fouad, Glim Beach, Smouha, Mansheya, Bahary, Montaza, and Roushdy. |
| 2.5 | Deployed or local only? | Runs locally (`http://localhost:5173` frontend, `http://localhost:4000/api` backend) connected to a **cloud PostgreSQL database on Neon** (`ep-raspy-truth-bem0wl0h-pooler.c-9.us-east-2.aws.neon.tech`). |

---

## 3. Planned versus delivered

*(Based on current `main` code + `docs/test-plan-m2.md` recorded 28 Nov 2026)*

| Requirement | Status | Evidence | Note |
|---|---|---|---|
| FR-1 Interactive map with pins, pan and zoom | **Done** | `frontend/src/components/MapView.tsx`, `T-01` (Pass), `S01-explore-desktop.png` | Renders 8 Alexandria pins on Leaflet |
| FR-2a Clicking a pin highlights the list card | **Done** | `frontend/src/pages/ExplorePage.tsx`, `T-02` (Pass) | Smooth-scrolls to `#venue-card-{id}` and highlights card |
| FR-2b Clicking a card highlights the pin | **Done** | `frontend/src/pages/ExplorePage.tsx`, `T-03` (Pass) | Expands map, scrolls to `#alexandria-map-banner`, flies to pin (`zoom 16`) |
| FR-2c Filters & search update map and list together | **Done** | `ExplorePage.tsx`, `T-04` (Pass) | Both `MapView` and `VenueCard` grid use `filteredVenues` |
| FR-3 Text search | **Partly** | `ExplorePage.tsx`, `T-06` (Fail) | Frontend searches `name` and `category` only (not `description`). Backend `GET /api/venues?q=` searches name, category, and description. |
| FR-4 Category filter | **Partly** | `ExplorePage.tsx`, `T-08` (Fail) | Single category pill at a time on Explore (FR-4 asked for multi-select "match any"; backend supports comma-separated categories). |
| FR-5 Price filter | **Partly** | `ExplorePage.tsx`, `T-09` (Fail) | Cycles `maxPrice` (`null -> 1 -> 2 -> 3 -> null`), i.e., "up to level", not exact level. |
| FR-6 Distance filter | **Not done** | `T-10` (Fail) | Not wired on `ExplorePage` UI (backend supports `lat`, `lng`, `maxDistanceKm`). |
| FR-7 "Open now" filter and left-out notice | **Partly** | `T-11` (Fail), `T-12` (Pass) | "Open now" toggle works and excludes `unavailable` hours, but Explore does not display the left-out count notice (`meta.excludedForUnavailableHours` is returned by backend). |
| FR-8 Amenities filter (all selected) | **Not done** | `T-13` (Fail) | Not present on `ExplorePage` UI (backend supports `amenities=...`). |
| FR-9 Filter chips, removable one by one and all at once | **Not done** | `T-14` (Fail) | No filter chips on Explore (only a `Reset All Filters` button in empty state). |
| FR-10 Place profile page | **Done** | `PlaceProfilePage.tsx`, `T-18` (Pass), `S09-profile-full.png` | 2-column Civic Dossier + sticky trust rail |
| FR-11 Data-quality label and update time on every group | **Done** | `DataQualityBadge.tsx`, `T-19` (Pass), `S09-profile-full.png` | Clickable popover shows explanation, `sourceNote`, `updatedAt` |
| FR-12 "Not available" for missing data | **Done** | `T-20` (Pass), `S10-profile-unavailable.png` | Missing groups show `Not available` badge and never guess |
| FR-15 Register, log in, log out | **Done** | `LoginPage.tsx`, `AuthProvider.tsx`, `T-29`–`T-33`, `S12-login.png`, `S13-signup.png` | Verified against live `POST /api/auth/login` & `GET /api/me` |
| FR-20 "Simulated" label always shown | **Done** | `dataQualityConfig.ts`, `T-21` (Pass) | Amber `Simulated` pill + dot |
| FR-21 Sort by distance, price, name | **Not done** | `T-16` (Fail) | No sort dropdown on `ExplorePage` (backend supports `sort=distance|name|price`). |

- **Extra features built (not in M2 plan):** Full English & Arabic **RTL** bilingual system (`ThemeLanguageContext.tsx`, `translations.ts`), **Dark Mode / Light Mode** (`FloatingAmbientDock.tsx`), Alexandria **8-district quick picker + GPS** (`useUserLocation.ts`), `DesignPlayground` (`/design-preview`).
- **Milestone 3 features started early:**
  - **Compare page (`ComparePage.tsx`):** Built (up to 3 venues, goal filters, Value/Work/Atmosphere scorecard, differences-only amenities matrix), using `localStorage` (`compareStorage.ts`) and `MOCK_VENUES` — not yet synced with `/me/comparisons`.
  - **Saved places (`SavedPage.tsx`):** Built (split-screen Pocket Binder with map + private notes), using `localStorage` (`savedStorage.ts`) — not yet synced with `/me/saved-places`.
  - **Crowd report modal (`CrowdReportModal.tsx`):** Built and mounted on `PlaceProfilePage.tsx`, calls `POST /api/venues/:id/crowd-reports`.
  - **Backend `/me/saved-places`, `/me/comparisons`, `/venues/:id/crowd-reports`:** All mounted and working in `backend/src/app.ts`.

---

## 4. Frontend details

| # | I need | ANSWER |
|---|---|---|
| 4.1 | Explore controls & backend sync | `ExplorePage.tsx` fetches `getVenues()` once from `GET /api/venues` and filters client-side by: text search (`name`, `category`), single category pill, `Open Now` toggle, and `maxPrice` toggle (`<= 1/2/3`). Distance, amenities, sort, and chips are not in the Explore UI yet. |
| 4.2 | Map & list sync | Pin click -> `setSelectedId(id)` + smooth scroll to `#venue-card-{id}`. Card click -> expands map if collapsed, scrolls to `#alexandria-map-banner`, `MapPanController` calls `map.flyTo([lat, lng], 16)`. Card hover dims photo & shows overlay (`VenueCard.tsx`). No "Search this area" button on map move. |
| 4.3 | Filter state persistence | Kept in local React `useState` on `ExplorePage.tsx` (not in the URL query string); lost on reload. `PlaceProfilePage` reads `location.state.from` for "Back to directory". |
| 4.4 | Mobile layout | `ExplorePage` stacks collapsible map above filter bar + 1-col grid; `SavedPage` has a `List \| Map` mobile tab toggle. No bottom sheet or full-screen filter sheet. |
| 4.5 | Login & sign-up | One page (`LoginPage.tsx`) for `/login`, `/signup`, `/register`. Fields: `name` (register, 1–100 chars), `email` (regex check), `password` (min 8 chars on register). Shows inline field errors, 409 email-taken switch prompt, and banner errors; redirects to `?next=` or `/` on `signedIn`. |
| 4.6 | Session handling | JWT stored in `localStorage` (`spotted_token` in `client.ts`). `AuthProvider.tsx` calls `GET /api/me` on mount and on `auth-changed` window events. A `401` response clears the token automatically (`setToken(null)`). |
| 4.7 | Header behaviour | Logged out: `Sign in` (`/login`) and `Create account` (`/register`) buttons. Logged in: user avatar initial + `currentUser.name` pill opening a dropdown with `name`, `email`, and `Sign out`. |
| 4.8 | Place profile updates | 2-column Civic Dossier + sticky trust rail (`PlaceProfilePage.tsx`), `resolveVenuePhotoUrl` (`utils/venuePhoto.ts`) with `onError` fallback to `/placeholder-venue.svg`, `Out of date` tag on stale crowd reports, `CrowdReportModal`, Cairo-timezone weekly hours, Save & Share buttons. |
| 4.9 | Shared states | `LoadingSkeleton` (profile/list), `EmptyState`, `ErrorState` (with retry), and `NotFoundPage` (`*` route) all exist and are wired. |
| 4.10 | New components / hooks | Context/Auth: `AuthProvider`, `useAuth`, `RequireAuth`, `ThemeLanguageProvider`, `useThemeLanguage`. Hooks: `useUserLocation`. Components: `VenueCard`, `CrowdReportModal`, `FloatingAmbientDock`, `EmptyState`, `ErrorState`, `LoadingSkeleton`, `StateIllustration`, `InfoGroup`. |
| 4.11 | Mock mode | Kept (`VITE_USE_MOCKS=true` dynamically imports `src/mocks/router.ts`); supports venues and auth/me mocks, currently set to `false` in `frontend/.env`. |

---

## 5. Backend and database details

| # | I need | ANSWER |
|---|---|---|
| 5.1 | Working endpoints (base `/api`) | `GET /api/health`, `GET /api/categories`, `GET /api/amenities`, `GET /api/venues`, `GET /api/venues/:id`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/me`, `GET/POST/DELETE /api/me/saved-places(/:venueId)`, `GET/POST/DELETE /api/me/comparisons(/:id)`, `GET/POST /api/venues/:id/crowd-reports`. |
| 5.2 | 12 known mismatches | See Section 11 below — **all 12 fixed** on `main`. |
| 5.3 | Schema changes | `backend/db/schema.sql` uses Milestone 2 schema (`users`, `categories`, `venues`, `amenities`, `venue_amenities`, `opening_hours`, `photos`, `crowd_reports`, `data_provenance`, `saved_places`, `saved_comparisons`, `saved_comparison_items` with ENUMs `data_quality_label`, `crowd_level`, `field_group`). |
| 5.4 | `/categories`, `/amenities`, `/me` | **Confirmed** — `catalogRouter` serves `/api/categories` and `/api/amenities`; `createMeRouter` serves `GET /api/me` (`{ id, name, email }`). |
| 5.5 | Saved places, comparisons, crowd reports mounted? | **Yes** — all mounted in `backend/src/app.ts` under `/api`. |
| 5.6 | Crowd report age limit | `DEFAULT_CROWD_STALE_MINUTES = 120` in `backend/src/config.ts` (configurable via `CROWD_STALE_MINUTES`). |
| 5.7 | Password hashing | `bcryptjs` with `BCRYPT_COST = 10` (`backend/src/routes/auth.ts`). |
| 5.8 | Error handling | Unified `AppError` in `backend/src/errors.ts`: `{ error: { code, message, details } }` across `400`, `401`, `404`, `409`, `500`. |
| 5.9 | Test totals | **115 of 115 tests pass** across 5 test files (`api.test.ts`: 38/38, `contract.test.ts`: 39/39, `me.test.ts`: 11/11, `importer.test.ts`: 23/23, `me.db.test.ts`: 4/4) after running `npm run db:setup` on Neon DB. |
| 5.10 | Anything still not working in backend | Server, Neon DB connection, and all 11 endpoint groups run cleanly (`npm run typecheck` & `npm run build` pass). |

---

## 6. Data (real venues)

| # | I need | ANSWER |
|---|---|---|
| 6.1 | Real venues collected & loaded | **0 real venues** in Neon DB (`SELECT COUNT(*) FROM venues WHERE name NOT ILIKE '%(fictional)%'` -> `0`; `data/` only has `data/venues.template.csv`). Database holds **8 fictional seed venues** (`backend/db/seed.sql`) with real on-land Alexandria coordinates. |
| 6.2 | Categories & counts (seed) | Real venues by category: `[]` (0). Seed venues (8 total): **4** `Cafe` (IDs 1, 4, 7, 8), **2** `Study space` (IDs 2, 5), **2** `Restaurant` (IDs 3, 6). |
| 6.3 | Verification & labels | `SELECT quality_label, COUNT(*) FROM data_provenance GROUP BY quality_label` on Neon DB (48 rows across 8 seed venues × 6 groups): **`verified`: 3**, **`estimated`: 16**, **`user_reported`: 3**, **`simulated`: 22**, **`unavailable`: 4**. Real collection not imported yet. |
| 6.4 | Import script | `backend/scripts/import-venues.ts` (`npm run data:check` / `npm run data:import`) reads CSV matching `data/venues.template.csv`. |
| 6.5 | Fictional seed venues still used for tests? | **Yes** (8 fictional venues in `backend/db/seed.sql` and `frontend/src/mocks/venues.ts`). |
| 6.6 | Photo & map data licence | Map tiles: OpenStreetMap (`ODbL 1.0`) / CARTO. Photos: local `/placeholder-venue.svg` + curated Unsplash URLs in `frontend/src/utils/venuePhoto.ts` (for dev preview). |
| 6.7 | Data collection problems | **[Fill manually once real collection starts]** |

---

## 7. Integration and problems found

- **7.1 First end-to-end run:** Originally failed because backend routes lacked `/api` prefix, `GET /api/me` was missing (causing logged-in dev user to stay as Guest), `backend/package.json` lacked dependencies, and `seed.sql` had offshore coordinates in the sea.
- **7.2 Most important integration bugs fixed:**
  1. **Blank page on startup (`App.tsx`):** `AppHeader` & `LoginPage` called `useAuth()` without `<AuthProvider>` wrapping `App.tsx`. Fixed by wrapping `<AuthProvider>` in `App.tsx`; verified via headless Edge render.
  2. **Backend crash on startup (`auth.ts`):** `z.email()` failed under installed Zod. Fixed to `.email(...).max(254)`; verified `GET /api/health` 200 OK.
  3. **Broken venue images (`VenueCard.tsx`, `PlaceProfilePage.tsx`):** Backend `/placeholders/placeholder.svg` hit Vite's SPA fallback (`index.html`). Fixed with shared `resolveVenuePhotoUrl` in `utils/venuePhoto.ts` + `/placeholder-venue.svg` fallback; verified all 8 cards in headless Edge.
  4. **`/saved` crash on `<1024px` viewports (`MapView.tsx`):** `SavedPage` hid `MapView` (`hidden lg:block`), making container `0x0` so `map.flyTo` threw `Invalid LatLng object: (NaN, NaN)`. Fixed with `map.getSize()` and `Number.isFinite` guards; verified all 9 routes in headless Edge.
  5. **Pins in the sea & `/api/me` 404:** Updated `seed.sql` & `mocks/venues.ts` to on-land Alexandria coordinates and added `GET /api/me` + cloud Neon auto-SSL.
- **7.3 Open bugs at submission:** From `docs/test-plan-m2.md` (before latest fixes): `D-01` (single category only on Explore), `D-02` (Explore search skips description), `D-03` (Explore missing distance, amenities, chips, open-now notice, sort), `D-04` (Back to results drops filters), `D-09`–`D-13` (contrast on `text-slate-400`, search aria/label, reduced-motion spinners, `<44px` touch targets, `360px` header overflow `516px`). *(Note: `D-05` AuthProvider, `D-07` ESLint, and `D-08` `/saved` crash are now **Fixed** on `main`.)*
- **7.5 Tech decision changes:** `bcryptjs` (BSD-3-Clause, cost 10) replaced Argon2id; `react-leaflet` 5.x (Hippocratic-2.1) kept (`docs/tech-decisions.md`).

---

## 8. Testing and quality

- **8.1 Manual tests (`docs/test-plan-m2.md`):** 37 of 38 run (`T-38` fresh clone not run; `T-05` needs confirmation with `VITE_USE_MOCKS=false`). Recorded: **24 Pass** (incl. `T-05`), **13 Fail**, **0 Blocked**. *(Retest recommended now that `D-05`, `D-07`, `D-08` are fixed.)*
- **8.2 Accessibility & Responsiveness (`docs/test-plan-m2.md`):**
  - Lighthouse scores (28 Nov): dev mode Explore **91** (Perf 55), Place **95**, Login **100**; **production preview (`vite preview`) Explore: Accessibility 96, Performance 78**.
  - Contrast (`A-02`): Login **Pass**; Explore & Place **Fail** (`text-slate-400` labels).
  - Touch targets (`A-03`): **Fail** (`<44px` on header links, filter pills, card buttons, map pins).
  - Keyboard (`A-04`, `A-05`): **Pass** on Explore, Place, Login.
  - Labels (`A-06`): Place & Login **Pass**; Explore search **Fail** (placeholder only).
  - Screen reader (`A-08`): **Not tested**. Reduced motion (`A-09`): **Fail** on Login spinner.
  - Widths: `768`, `1280`, `1920 px` **Pass**; `360 px` **Fail** (`516 px` width overflow in header). OSM credit seen at `360 px` Explore (other widths not checked).
- **8.3 Performance (measured on `vite preview` + live Neon backend):**
  - `GET /api/venues` warm response time: **321.7 ms** (`200 OK`) — meets the `< 1 second` target (client-side filtering is instant).
  - Lighthouse on `vite preview` (`http://localhost:4173`): Performance **78**, First Contentful Paint **2.4 s**, Largest Contentful Paint (LCP) **4.0 s**, Time to Interactive (TTI) **4.0 s** (under Lighthouse's simulated throttling).
- **8.4 Code quality checks:**
  - `frontend`: `npm run lint` -> **0 errors, 0 warnings**; `npm run build` (`tsc -b && vite build`) -> **0 errors, built in 3.20s (2,175 modules)**.
  - `backend`: `npm run typecheck` (`tsc --noEmit`) -> **0 errors**; `npm run build` -> **0 errors**; `npm test` (`vitest run`) -> **5 passed (5) test files, 115 passed (115) tests** in `55.93s`.

---

## 9. Screenshots Status

Screenshots & test outputs generated in `docs/screenshots-m2/`:
- `S01-explore-desktop.png` (1440×900 — Explore default view)
- `S02-explore-filters-applied.png` (1440×900 — Explore with `Cafe` + `Open Now` active, 2 matching venues)
- `S05-sync-selected.png` (1440×900 — Clicked map pin with highlighted list card)
- `S07-explore-mobile.png` (390×844 — Mobile Explore view)
- `S09-profile-full.png` (1440×900 — `/place/1`)
- `S10-profile-unavailable.png` (1440×900 — `/place/4` with `Not available` contact)
- `S11-profile-hours-crowd.png` (1440×900 — `/place/8` with hours & crowd)
- `S12-login.png` (1440×900 — `/login`)
- `S13-signup.png` (1440×900 — `/register`)
- `S14-header-states.png` (1440×900 — Logged-in header showing `Dev User`)
- `backend-tests-output.txt` (Vitest summary: 5 passed, 115/115 tests passed)
- `lint-output.txt` (ESLint: 0 errors, 0 warnings)

Remaining manual/DevTools screenshots (optional or for unimplemented controls):
- `S03-filter-panel.png`, `S04-open-now-notice.png`, `S06-search-this-area.png` (controls not connected on Explore), `S08-filters-mobile.png`, `S15-network-api.png` (Chrome DevTools Network tab), `S16-db-tables.png` (Neon console), `S17-tests-backend.png` / `S18-lint-build.png` (terminal screenshots of the captured `.txt` outputs if needed), `S19-accessibility.png` (Lighthouse panel), `S20-dataset-map.png`.

---

## 10. Evidence from the repository

```text
git log --oneline -n 10:
dca6fcc fix: guard MapPanController flyTo when map container is hidden (0x0)
eeb4dee fix: wrap app in AuthProvider, unify venue photos, and resolve all lint/hook issues
4bc549c Merge pull request #16 from shahdkhaled-21/docs/qa-results-m2
55068ae docs: record Milestone 2 test results and defect log
a126ca0 Merge pull request #15 from shahdkhaled-21/backend
0c83952 feat: add contract tests (BE-6) and CSV venue importer (DATA-4)
85697cb Merge pull request #12 from shahdkhaled-21/frontend
adb4d69 Merge pull request #11 from shahdkhaled-21/backend
838df39 Merge pull request #14 from shahdkhaled-21/features/filter-panel
5bc7dd2 feat: add filter panel with all filter controls

git status:
On branch main
Your branch is up to date with 'origin/main'.
nothing to commit, working tree clean

git ls-files | Select-String "\.env$":
(prints nothing — no .env tracked)

backend/src/routes: auth.ts, catalog.ts, crowdReports.ts, health.ts, me.ts, venues.ts
backend/src/types: express.d.ts, me.ts
```

---

## 11. Defect checklist (Milestone 1 audit mismatches)

| # | Defect | Status | Verified by |
|---|---|---|---|
| 1 | Routes now under `/api` | **Fixed** | `backend/src/app.ts` + live `GET /api/health`, `/api/venues` |
| 2 | `GET /categories` and `GET /amenities` exist | **Fixed** | `backend/src/routes/catalog.ts` |
| 3 | `GET /me` exists | **Fixed** | `backend/src/routes/me.ts` + live `GET /api/me` |
| 4 | Protected routes accept valid token | **Fixed** | `backend/src/middleware/auth.ts` + `req.user` |
| 5 | Register returns a token and logs user in | **Fixed** | `backend/src/routes/auth.ts` + `AuthProvider.tsx` |
| 6 | Place profile no longer crashes (every group has `value`) | **Fixed** | `venues.ts` + headless Edge `/place/1`, `/place/5` |
| 7 | Crowd reports use right database column | **Fixed** | `backend/src/routes/crowdReports.ts` |
| 8 | One error class for the whole backend | **Fixed** | `AppError` in `backend/src/errors.ts` |
| 9 | `getVenueSummaries` implemented | **Fixed** | `backend/src/routes/venues.ts` |
| 10 | Venue list returns agreed fields | **Fixed** | `venues.ts` + live `GET /api/venues` |
| 11 | List response has `total`, `limit`, `offset` at top level | **Fixed** | `venues.ts` |
| 12 | Crowd age limit 120, password hashing doc updated, `.env` not tracked | **Fixed** | `config.ts` (`120`), `tech-decisions.md`, `git ls-files` |

---

## 12. Decisions to record

| Decision | Final choice |
|---|---|
| Study area | Still open (`OQ-8` in `requirements.md`; map defaults to Alexandria center `31.2001, 29.9187`) |
| Crowd report age limit | `120` minutes (`DEFAULT_CROWD_STALE_MINUTES = 120` in `backend/src/config.ts`) |
| `react-leaflet` (Hippocratic License 2.1) | **Kept** for Milestone 2 (`docs/tech-decisions.md`) |
| Wording `"Out of date"` | Used in `PlaceProfilePage.tsx` (`Out of date`) |
| Category `"Study space"` | Used (`Study space` in `seed.sql` and `translations.ts`) |
| Filter state in web address | **Not yet** on `ExplorePage.tsx` (uses React `useState`) |
| Token storage & lifetime | `localStorage` (`spotted_token`), `JWT_EXPIRES_IN=7d` |
| Other M1 changes | `bcryptjs` (cost 10, BSD-3-Clause) replaced Argon2id; added bilingual EN/AR RTL & dark mode (`ThemeLanguageContext`). |

---

## 13. Next steps (Milestone 3) & risks

- **Compare, Saved, Crowd Report:** UI pages and backend endpoints are built, but `ComparePage` still reads `MOCK_VENUES` and `SavedPage`/`ComparePage` still persist to `localStorage` rather than syncing with `/api/me/saved-places` and `/api/me/comparisons`.
- **User test:** Materials drafted in `docs/user-test-materials.md`; participants/execution **[Fill manually]**.
- **Real dataset:** **0 of 20–40** real venues imported into `data/` so far (importer script `backend/scripts/import-venues.ts` is ready).
- **Remaining M2 polish / risks:** Integrating full filter panel (`D-01`–`D-04`), mobile `360px` header overflow (`D-13`), accessibility contrast/touch-target fixes (`D-09`–`D-12`), and collecting/verifying 20–40 real venues before user testing.
