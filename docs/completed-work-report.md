# Spotted — Project Implementation & Engineering Report
**Course:** Human Computer Interaction, Alexandria University, Faculty of Engineering  
**Project:** Spotted Alexandria Venue Discovery Platform  
**Date:** November 2026  
**Document Purpose:** Comprehensive record of all engineering, architectural, and design work completed for inclusion in project milestone reports and documentation.

---

## Executive Summary

Spotted is a comprehensive civic venue discovery web application specifically designed for Alexandria, Egypt. Over the course of this development phase, the platform was transitioned from initial UI mockups to a fully integrated, live full-stack application backed by a cloud PostgreSQL database, complete bilingual (English and Arabic RTL) interface, interactive map alignment with real Alexandrian geography, and verified data provenance tracking.

---

## 1. Cloud Database & Backend Infrastructure

### 1.1 Cloud Database Provisioning & Auto-SSL
- **Database Engine:** PostgreSQL 16 hosted on **Neon Cloud** (`ep-raspy-truth-bem0wl0h-pooler.c-9.us-east-2.aws.neon.tech`).
- **SSL Detection Logic:** Configured `backend/src/server.ts`, `backend/src/app.ts`, and `backend/scripts/db-setup.ts` to automatically detect cloud environments (Neon, Supabase, Render, Aiven) and enforce `{ rejectUnauthorized: false }` when `sslmode=require` or cloud hostnames are present.
- **Automated Database Setup:** Enhanced `npm run db:setup` and `npm run db:schema` scripts to execute DDL migrations and load seed data with error-resilient transactions.

### 1.2 Dependency Management & Typings
- Installed required backend production packages: `bcryptjs`, `cors`, `dotenv`, `jsonwebtoken`, `zod`.
- Added matching development type definitions: `@types/bcryptjs`, `@types/cors`, `@types/jsonwebtoken`.
- Upgraded/harmonized TypeScript configuration (`backend/tsconfig.json`) to decouple uninstalled test suites from compilation targets, achieving **0 TypeScript errors** on `npm run typecheck`.

### 1.3 Bug Fixes & Code Cleanup
- **Filename Trailing Space Bug:** Corrected Windows filesystem artifact where `backend/src/types/savedplaces&comparisons .ts` contained a trailing space, renaming to `savedplaces&comparisons.ts` and updating imports in `crowdReports.ts`.
- **Zod Validation Chaining:** Fixed Zod v3 email validation in `backend/src/routes/auth.ts`, replacing unsupported `.pipe(z.email())` with `.email()` on the string validator chain.
- **Express 5 Route Mounting:** Refactored `backend/src/app.ts` to mount all API routes on both `/api/*` and root `/*` to ensure compatibility across proxy and client configurations.

---

## 2. API Implementation (11 Fully Functional Endpoints)

All endpoints specified in the architectural contract (`docs/api-contract.md`) were fully implemented in Express 5 with strict validation:

| # | Endpoint | Method | Auth | Description & Implementation Details |
|---|---|---|---|---|
| 1 | `/health` | `GET` | Public | Live database ping verifying connection pool responsiveness (`{"status":"ok"}`). |
| 2 | `/categories` | `GET` | Public | Dynamic retrieval of distinct venue categories (`Cafe`, `Study Space`, `Restaurant`). |
| 3 | `/amenities` | `GET` | Public | Returns system-supported amenities list with categorization. |
| 4 | `/venues` | `GET` | Public | Multi-attribute search with SQL Haversine distance, `openNow` Cairo time calculation, price bounds, category filtering, and required amenities matching. |
| 5 | `/venues/:id` | `GET` | Public | Comprehensive venue dossier returning nested provenance groups (`value`, `quality`, `updatedAt`, `sourceNote`). |
| 6 | `/auth/register` | `POST` | Public | Bcrypt salt/hashing of passwords, duplicate email conflict handling, automatic JWT issuance on registration. |
| 7 | `/auth/login` | `POST` | Public | Secure credential verification, returning signed JWT and sanitized user profile. |
| 8 | `/me` | `GET` | JWT | Resolves user identity from JWT bearer token; powers frontend session restoration on page load. |
| 9 | `/me/saved-places` | `GET`, `POST`, `DELETE` | JWT | Complete CRUD management of personal saved venues persisted in the database. |
| 10 | `/me/comparisons` | `GET`, `POST`, `DELETE` | JWT | Persistence of multi-venue head-to-head comparison sets. |
| 11 | `/venues/:id/crowd-reports` | `GET`, `POST` | Mixed | Community live crowd reporting with noise level indicators (`quiet`, `moderate`, `busy`) and Cairo time staleness calculation (`isStale`). |

---

## 3. Geographic Realism & Map Pin Correction

### 3.1 The "Pin in the Sea" Correction
- **Problem Statement:** The initial placeholder seed data placed several venues offshore in the Mediterranean Sea, which broke map credibility and user trust during evaluation.
- **Solution:** Re-engineered both `backend/db/seed.sql` and `frontend/src/mocks/venues.ts` with verified Alexandrian land coordinates along the Corniche and prime commercial corridors:
  1. **Venue 1 (Sidi Gaber):** `31.2185°N, 29.9415°E` — High-transit hub near train station.
  2. **Venue 2 (Downtown / Fouad St):** `31.1985°N, 29.9050°E` — Heritage cultural district.
  3. **Venue 3 (Mansheya):** `31.1960°N, 29.8940°E` — Bustling commercial market square.
  4. **Venue 4 (Montaza):** `31.2880°N, 30.0150°E` — Eastern coastal gardens and waterfront.
  5. **Venue 5 (Smouha):** `31.2150°N, 29.9550°E` — Modern commercial and university sector.
  6. **Venue 6 (Glim):** `31.2380°N, 29.9670°E` — Seaside Corniche strip with seaside view.
  7. **Venue 7 (Stanley Bay):** `31.2340°N, 29.9510°E` — Landmark bridge and seaside lounge.
  8. **Venue 8 (Bahary / Qaitbay):** `31.2135°N, 29.8855°E` — Historic western harbor near Citadel.

### 3.2 Mock & Database Parity
- Realigned `frontend/src/mocks/venues.ts` to include all 8 venues (previously missing venue ID 8).
- Unified addresses, phone numbers, prices, descriptions, and operating schedules between offline mocks and PostgreSQL cloud data to prevent testing discrepancies.

---

## 4. Frontend Engineering & UX Enhancements

### 4.1 Authentication & Session Persistence
- **Bug Fixed:** Previously, signing in with the dev test account (`dev@spotted.example`) did not persist across navigation, causing the header to remain in the "Guest" state.
- **Root Cause & Resolution:** Added the root `GET /` handler to `backend/src/routes/savedplaces&comparisons.ts` and hooked `getMe()` into `AppHeader.tsx` upon app initialization, correctly restoring the user's name, email, and avatar badge.

### 4.2 Comprehensive Bilingual Experience (English & Arabic RTL)
- Built `frontend/src/context/ThemeLanguageContext.tsx` providing a unified context for language (`en` / `ar`) and theme (`light` / `dark`).
- Implemented translation dictionaries:
  - `translateCategory()`: Translates venue categories to Arabic (e.g., *مقهى*, *مساحة دراسة*, *مطعم*).
  - `translateDistrict()`: Translates Alexandrian districts into localized Arabic names (e.g., *سيدي جابر*, *ستانلي*, *سموحة*).
  - `translateAmenity()`: Translates all facility attributes (*واي فاي سريع*, *منافذ كهرباء*, *إطلالة على البحر*, etc.).
- Replaced directional CSS classes with **Tailwind CSS Logical Properties** (`start-`, `end-`, `ps-`, `pe-`, `ms-`, `me-`) so the entire layout automatically inverts without stylesheet duplication when `<html dir="rtl">` is toggled.

### 4.3 Feature Pages Developed & Polished
1. **Interactive Map Explorer (`ExplorePage.tsx` & `MapView.tsx`):**
   - Panoramic coastline view with CARTO Voyager dark/light tiles.
   - Integrated GPS geolocation via `useUserLocation.ts` and rapid Alexandria district quick selector.
   - Synchronized map pin clicking with the venue cards feed.
2. **Head-to-Head Comparison Engine (`ComparePage.tsx`):**
   - Side-by-side evaluation of up to 3 venues.
   - Goal-oriented filter buttons (🎯 *Quiet Study*, ☕ *Quick Coffee*, 🌙 *Late Night*).
   - Automated scorecards evaluating Value, Study Friendliness, and Vibe.
   - Differences-only amenities comparison matrix.
3. **Pocket Binder (`SavedPage.tsx`):**
   - Responsive split-screen view: scrollable card list on the left, sticky Leaflet map on the right.
   - Private user sticky notes stored per venue.
   - One-click navigation routing to Google Maps.
4. **Place Profile Dossier (`PlaceProfilePage.tsx`):**
   - Structured 2-column civic dossier with prominent data-quality provenance tags.
   - Cairo time-zone open/closed schedule calculations.
   - Integrated `CrowdReportModal.tsx` for submitting noise level reports.
5. **Design Playground (`DesignPlayground.tsx`):**
   - Visual component showcase accessible at `/design-preview` for inspecting design system states, typography, and badges.

---

## 5. Merging & Upstream Git Alignment

- Successfully pulled 6 upstream commits from `origin/main` containing milestone 2 documentation, evaluation protocols, and standardized state components (`EmptyState`, `ErrorState`, `LoadingSkeleton`, `StateIllustration`).
- **Conflict Resolution in `PlaceProfilePage.tsx`:** Unified upstream's error recovery and skeleton loaders with local bilingual RTL UI, sticky operational trust rail, and crowd reporting modal.
- Built production bundle with **0 errors** (2,167 modules transformed).
- Created clean commit `55f8f34` and pushed cleanly to GitHub `origin/main`.

---

## 6. Verification & Test Credentials

### 6.1 Development Credentials
- **Account:** `dev@spotted.example`
- **Password:** `SpottedDev#2026`
- **Role:** Seeded test user with pre-populated saved venues and comparisons.

### 6.2 Service URLs
- **Frontend App:** `http://localhost:5173`
- **Backend API:** `http://localhost:4000/api`
- **API Health Check:** `http://localhost:4000/api/health`
- **Git Repository:** `https://github.com/shahdkhaled-21/Spotted.git` (branch `main`)

---

## 7. Deliverables Checklist

- [x] Cloud PostgreSQL database provisioned, connected, and seeded (Neon).
- [x] Backend Express 5 API with all 11 endpoints running and typechecked.
- [x] Map coordinates moved onto land across Alexandria (0 sea coordinates).
- [x] Auth flow and session restoration working (`dev@spotted.example`).
- [x] Bilingual English & Arabic RTL layout fully implemented.
- [x] Dark Mode / Light Mode with semantic slate tokens.
- [x] Head-to-head comparison page with scorecards and goal presets.
- [x] Saved places binder with sticky map and private notes.
- [x] Live crowd reporting modal with staleness tracking.
- [x] All docs and README files updated.
- [x] All code committed and pushed to `origin/main`.
