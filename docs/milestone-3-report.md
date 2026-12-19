# Spotted: Milestone 3 Report

**Status:** Draft prepared before final real-data import, deployment, and user testing.  
**How to read the markers:** Items marked **[MISSING]** depend on the remaining 20+ real venues, public deployment, final quality run, final screenshots, or user-test sessions scheduled before the presentation. Remove all **[MISSING]** markers before final submission.

---

Alexandria University  
Faculty of Engineering  
Computer and Systems Engineering Department  
Human Computer Interaction  
Milestone 3 Report  

**Project Title:** Spotted

**Team members:**

| Name | Identification (ID) |
|---|---|
| Shahd Khaled Abdel-Mohsen Mansour | 24010333 |
| Nesma Ashraf Saied Mohamed | 24010773 |
| Nada Mohamed Mohamed Mamdouh | 24010771 |
| Shams Alaa Ali Ghobashy | 24010328 |
| Mai Khalifa Ibrahim Mohamed Draz | 24010760 |

---

## 1. Introduction, Requirements and Status
- **Goal:** Spotted helps people in Alexandria choose cafés, restaurants, study spaces, fast-food spots, and dessert venues by combining an interactive map, multi-criteria filtering, side-by-side comparison, and explicit data-trust labels on every fact.
- **Core honesty rule:** Every venue information group carries one of five labels (`Verified`, `Estimated`, `User-reported`, `Simulated`, `Not available`) and an update timestamp. Crowd reports older than **120 minutes** are flagged `"Out of date"`, and missing facts are never guessed.
- **Milestone 3 delivery summary:**
  - **Explore & filtering (FR-1 to FR-9, FR-21):** Interactive Leaflet map synchronized with the list, server-side filtering (`q`, multiple categories, price range, all selected amenities, `"Open now"` with left-out count notice, distance, sort), removable filter chips, `"Search this area"`, and URL-persisted filter state preserved when returning from a profile.
  - **Place profile & trust badges (FR-10 to FR-12, FR-20):** Two-column venue dossier with clickable `DataQualityBadge` explanations, `"Not available"` handling, and Cairo-timezone opening hours (including after-midnight hours and closed days).
  - **Comparison & saved places (FR-13, FR-14, FR-16, FR-17):** Compare 2–3 venues side by side with per-cell badges, shareable URLs, difference highlighting, and saved places/comparisons synced with `/api/me/saved-places` and `/api/me/comparisons`.
  - **Accounts & crowd reporting (FR-15, FR-18, FR-19):** Registration, login, profile & settings (`/profile` for name, password, and submitted crowd-report history), rate-limited crowd reporting (`POST /api/venues/:id/crowd-reports`), plus email verification and verified-email password reset.
- **Requirement status:** **[MISSING: final Done / Partly / Not done count across all 25 Functional Requirements and 12 Non-Functional Requirements after the second full test run in `docs/requirements.md` Section 1.3b]**

---

## 2. Design and Frontend
- **Architecture:** Single-page application built with React 19, TypeScript, Vite 8, Tailwind CSS v4, and Leaflet 1.9 (`react-leaflet` 5).
- **Explore and mobile layout:** Desktop uses a sticky filter sidebar alongside the responsive card grid and collapsible map; mobile (`< 768 px`) provides a collapsible bottom sheet / map-list switch, full-screen filter sheet with focus trap, and zero horizontal scrolling from `360 px`.
- **Accessibility improvements:**
  - Contrast updated to meet `4.5:1` in light and dark themes (verified with `design/accessibility/contrast-table.py`).
  - Minimum `44 × 44 px` touch targets on header controls, filter buttons, cards, and chips.
  - Visible/screen-reader labels on all inputs, `"Skip to main content"` link, keyboard focus outlines, Escape-to-close dialogs, and `prefers-reduced-motion` support.
  - Lighthouse accessibility score on local production preview (`vite preview`): **100** on Explore (up from **96** in Milestone 2).
- **Performance optimization:**
  - Route-level code splitting (`React.lazy` and `Suspense`) reduced the initial `index` JavaScript bundle from **624.10 kB** (`181.89 kB` gzip) to **301.97 kB** (`96.48 kB` gzip).
  - Added `preconnect` hints for map tile hosts and explicit dimensions + lazy loading (`loading="lazy"`) on venue card images.
  - Local `vite preview` First Contentful Paint improved from **2.4 s** to **1.5 s** (`CLS: 0`). **[MISSING: final Lighthouse performance, Largest Contentful Paint, and Time to Interactive table measured on the deployed HTTPS site]**
- **Data-honesty wording:** Removed unearned `"Verified"` and `"Live"` labels from headings and removed the placeholder testimonial; all copy matches actual data provenance.
- **Final screenshots:** **[MISSING: final desktop (`1440 × 900`) and mobile (`390 × 844`) screenshots `F01...` captured from the deployed site after code freeze]**

---

## 3. Backend, Database and Deployment
- **Backend stack:** Node.js, TypeScript, Express 5, PostgreSQL 16 (`pg` with parameterized SQL queries), `bcryptjs` (cost 10), and JSON Web Tokens (`Authorization: Bearer`, 7-day expiry).
- **Security hardening:**
  - `helmet` security headers, `100 kB` JSON request body limit, strict CORS origin validation, and production startup checks (`JWT_SECRET >= 32` characters, non-wildcard `CORS_ORIGIN`).
  - Rate limiting via `express-rate-limit` (`429 RATE_LIMITED`): general API, login attempts, account registrations, and per-user-per-venue crowd report cooldown (10 minutes).
  - Database safety guard (`backend/src/lib/dbSafety.ts`) prevents test suites and destructive resets from running against non-local or production databases.
- **Automated quality checks:**
  - GitHub Actions workflow (`.github/workflows/ci.yml`) runs backend type checking + tests and frontend lint + production build on every push and pull request to `main`.
  - Frontend ESLint (`0` errors, `0` warnings) and TypeScript + Vite production build (`3.93 s`) pass on `main`.
  - Backend typecheck (`tsc --noEmit`) passes; automated test suite (**115/115** tests + new security tests) requires `TEST_DATABASE_URL` in environment/secrets. **[MISSING: final CI green run screenshot and test count once `TEST_DATABASE_URL` is configured]**
- **Deployment:**
  - Static-host SPA fallbacks (`frontend/public/_redirects`, `frontend/vercel.json`) and React `ErrorBoundary` added.
  - Map tile attribution (`© OpenStreetMap contributors`, and `© CARTO` where configured) kept visible; CARTO non-commercial free-tier terms (up to 5 million tile requests/month) recorded in `docs/tech-decisions.md`.
  - **Live URLs:** **[MISSING: public HTTPS frontend URL, public HTTPS API URL, hosting providers, and smoke-test confirmation]**

---

## 4. Data Collection and Data Quality
- **Study area:** **[MISSING: finalized study area boundaries in Alexandria (open question OQ-8)]**
- **Collection and validation:**
  - Venues are collected through direct visits and official venue pages (no copying from Google Maps), with every information group carrying a quality label, source note, and verification date.
  - `12` real Alexandria venues have been converted to `data/venues.csv` with `22` team-captured PNG photos and validated with `npm run data:check` (`0` errors: `Cafe: 5`, `Study space: 3`, `Restaurant: 2`, `Fast food: 2`, `Dessert: 0`; `address`, `contact`, `amenities`, `photos` all `verified`; `hours`: `11 verified, 1 unavailable`; `prices`: `3 verified, 9 estimated`).
- **Remaining target before presentation:** Collect at least **8 more real venues** (reaching `20+`, including at least `3 Dessert`, `+1 Restaurant`, and `+1 Fast food`), import into the production database without any fictional seed venues, and attach the importer summary from `docs/data-report.md`. **[MISSING: final 20+ venue counts and `docs/data-report.md`]**

---

## 5. User-Test Method
- **Design:** Single-condition usability evaluation in which each participant completes a 2-minute practice task followed by six core tasks (`T1`–`T6`, ~30 minutes per session).
- **Participants:** University students who use map applications (target `10–12`, minimum `8` valid sessions, plus `2` pilot sessions before main testing; no team members).
- **Measures:**
  - Decision time (seconds) and interaction count (clicks, filter changes, page changes), captured via the built-in `StudyLogger` (`?study=P01`, `Ctrl + Shift + L`, CSV export) or paper observer sheet.
  - Decision quality score (`0`–`3` against stated task constraints in the real dataset).
  - Post-task confidence (`1`–`7` scale), National Aeronautics and Space Administration Task Load Index (NASA-TLX) workload score, and three open-ended feedback questions.
- **Ethics:** Voluntary participation, anonymous participant codes (`P01`–`P12`), no personal data retained, and results reported in aggregate only.

---

## 6. User-Test Results and Analysis
- **Pilot sessions (2 participants):** **[MISSING: date, wording/blocker fixes made before main sessions]**
- **Main sessions (`N = [MISSING]` valid participants):**
  - Task completion rate: **[MISSING]**
  - Decision time per task (median and range): **[MISSING]**
  - Interaction count per task (median and range): **[MISSING]**
  - Decision quality score (median and range): **[MISSING]**
  - Confidence (`1`–`7` mean) and NASA-TLX workload (mean and range): **[MISSING]**
- **Top five usability problems (frequency and severity `0`–`4`):** **[MISSING: fill from `docs/user-test-results.md`]**
- **Fixes made before code freeze:** **[MISSING: list severity 3–4 fixes applied before `v1.0`]**

---

## 7. Discussion, Limits and Future Work
- **Key strengths:** Explicit data-trust badges on every attribute prevent false confidence; synchronized map/list filtering and side-by-side comparison support multi-constraint decisions without leaving the app.
- **Limitations & threats to validity:**
  - Small student sample from a single Alexandria study area.
  - Free-tier hosting cold starts can affect initial response latency.
  - Single-condition evaluation without a direct baseline comparison against existing map apps.
- **Future work:** Expand verified coverage across all Alexandria districts, support user-submitted photo moderation, and add optional localized Arabic UI review across all Milestone 3 screens.
