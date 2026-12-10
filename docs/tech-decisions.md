# Spotted: tech-decisions.md

**Status:** Updated for Milestone 2 (20 Nov 2026). First version: Milestone 1 submission (14 Nov 2026).
**Milestone 3 (10 Dec 2026):** Section 7 added with planned deployment and security decisions.
**Changes in Milestone 2:** password hashing changed from Argon2id to `bcryptjs` with cost 10 (Section 3); react-leaflet licence decision recorded (Section 5); licence table updated (Section 6).
**Author:** Mai Khalifa Ibrahim Mohamed Draz (24010760)
**Decision owners:** Nada (backend, database and everything behind the API), Shahd (map library, tiles, frontend and repository setup).

Scoring scale: 1 (poor) to 5 (excellent), total out of 25. The scores are the team's judgement and are shown honestly, even where the chosen option does not have the highest total.

| Decision | Choice | Owner |
|---|---|---|
| Backend framework | Node.js + TypeScript + Express | Nada |
| Database | PostgreSQL | Nada |
| Query layer | `pg` (node-postgres) with plain SQL files | Nada |
| Distance filtering | Haversine formula in the API code | Nada |
| Password hashing | `bcryptjs`, cost 10 | Nada |
| Authentication | JWT sent as a bearer token (7-day expiry) | Nada |
| Map library | Leaflet 1.9.x | Shahd |
| Map wrapper | react-leaflet 5.x (see licence note) | Shahd |
| Tile source | OpenStreetMap standard tiles | Shahd |
| Frontend | Vite + React 19 + TypeScript | Shahd |

---

## 1. Backend framework

**Chosen option:** Node.js with TypeScript and Express. (Confirmed by Nada.)
**Alternatives considered:** Fastify, NestJS.

| Criterion | Express | Fastify | NestJS |
|---|---|---|---|
| Ease of learning | 5 | 4 | 2 |
| Fit with React and TypeScript | 5 | 5 | 5 |
| Setup effort | 5 | 4 | 2 |
| Licensing and cost | 5 | 5 | 5 |
| Suitability for location queries | 3 | 3 | 3 |
| **Total** | **23** | **21** | **17** |

The location score is equal because no backend framework does location queries by itself. Distance filtering is done in the API code (Section 3).

**Reasons.** One language (TypeScript) for the frontend and the backend, so the team shares types and tooling. The shared API contract (the `/api` prefix, port 4000, CORS for the frontend and one JSON error shape) is simple to follow with Express middleware. The project needs only a small number of endpoints (16 in the shared contract), so a minimal framework is enough. Express has a very large community and many examples, which suits a team with a short schedule. Fastify has built-in validation but a smaller base of examples for the team; NestJS adds modules, decorators and dependency injection that the project does not need.
**Risks.** Express gives little structure by default, so the team needs a clear folder convention; error handling and input validation must be added by hand.

**API contract that any backend choice must follow** (from the frontend's shared contract): the `/api` prefix, port 4000, CORS allowed for `http://localhost:5173`, the agreed JSON shapes (each information group as `{ value, quality, updatedAt }`) and the agreed error format.

---

## 2. Database

**Chosen option:** PostgreSQL. (Confirmed by Nada.)
**Alternatives considered:** SQLite, MySQL.

| Criterion | PostgreSQL | SQLite | MySQL |
|---|---|---|---|
| Ease of learning | 3 | 5 | 3 |
| Fit with React and TypeScript | 4 | 4 | 4 |
| Setup effort | 3 | 5 | 3 |
| Licensing and cost | 5 | 5 | 4 |
| Suitability for location queries | 5 | 3 | 3 |
| **Total** | **20** | **22** | **17** |

**Honest note.** SQLite scores higher in total, because setup is one file and the dataset is small (about 20 to 40 venues). PostgreSQL was chosen anyway, so the reasons are written here instead of changing the scores.

**Reasons for choosing PostgreSQL.** Safer for several writes at once (saved places, saved comparisons and crowd reports from different users); proper timestamps with time zone, which the staleness rule and the Africa/Cairo opening hours rely on; closer to a real deployment; the PostGIS extension is available if distance queries ever need it; and foreign keys and constraints help enforce rules such as existing and distinct venues in a saved comparison.
**Risks.** PostgreSQL must be installed on every team machine (or run with Docker); schema or data can differ between machines, so the schema and the seed data are kept as SQL files in the repository and every machine rebuilds from them; the README must explain the setup (NFR-6).

---

## 3. Query layer, distance filtering, password hashing and authentication

| Choice | Chosen option | Alternatives | Reason | Risk |
|---|---|---|---|---|
| Query layer | `pg` (node-postgres) with plain SQL files for the schema, the seed data and the queries, and small typed functions in TypeScript | Prisma, Kysely | The database has few tables, the team already knows SQL, and there is no code generation step. Prisma needs a schema file and a generate step, which is extra setup on every machine for a short project, and its setup can change between major versions. | Types are written by hand; every query uses parameters (`$1`, `$2`), never string joining, to avoid SQL injection. |
| Distance filtering | Haversine formula in the API code, after reading the venues from the database | PostGIS | The dataset is 20 to 40 venues, so computing distance in TypeScript is fast enough for NFR-3a and needs no extension. | If the dataset grows a lot, move the calculation into SQL or PostGIS. |
| Password hashing | `bcryptjs` (pure JavaScript implementation of bcrypt) with cost 10 | Argon2id (OWASP's first choice); native `bcrypt` | OWASP's Password Storage Cheat Sheet accepts bcrypt with cost 10 or more, and NFR-5a asks for hashes only. `bcryptjs` has no native part, so it installs on every team machine, including Windows, without a build step. Argon2id was the first choice in Milestone 1, but its native library can fail to install (the risk noted at that time), so the team switched. | bcrypt only uses the first 72 bytes of a password, and `bcryptjs` is slower than the native library (acceptable for a small user base). Cost 10 is the minimum OWASP accepts; raise it if login stays fast enough. Passwords and hashes are never logged. |
| Authentication | JWT sent in the `Authorization: Bearer` header, expiry of 7 days (`JWT_EXPIRES_IN=7d`, as in the shared API contract), no refresh tokens (logging out means the frontend deletes the token) | Server sessions with a cookie | Simple for a separate frontend on another port, and the frontend can call the API with plain `fetch`. | A token kept in browser storage can be stolen if the site has an XSS bug, and the 7-day lifetime lengthens that window (acceptable for a coursework prototype). React escapes text by default and the code avoids `dangerouslySetInnerHTML`. The secret (`JWT_SECRET`) lives only in `.env`, which is git-ignored (NFR-5b). |

The shared API contract (`docs/api-contract.md`) already specifies the bearer header, so the frontend and the backend agree on how login is used.

---

## 4. Map library

**Chosen option:** Leaflet 1.9.x. (Confirmed by Shahd.)
**Alternatives considered:** MapLibre GL JS, Google Maps JavaScript API.

| Criterion | Leaflet | MapLibre GL JS | Google Maps JavaScript API |
|---|---|---|---|
| Ease of learning for the team | 5 | 3 | 4 |
| Fit with React and TypeScript | 4 (react-leaflet) | 3 | 3 |
| Setup effort | 5 (no key, no account) | 3 (needs a vector style and tile source) | 2 (API key, billing account) |
| Licensing and cost | 5 | 5 (library); tile source separate | 2 (usage terms and billing) |
| Suitability for location features (pins, bounds, distance) | 4 | 5 | 5 |
| **Total** | **23** | **19** | **16** |

MapLibre and Google score higher on location features, but 20 to 40 pins need no WebGL or advanced geometry, so the difference does not change the choice.

**Why Leaflet.** It needs no account or API key, and raster tiles work with a single URL. It has a lot of documentation for a team learning it for the first time. 20 to 40 pins need no WebGL performance. Leaflet's own licence is BSD-2-Clause.

**Why not the alternatives.**
- *MapLibre GL JS:* better-looking vector maps, but it needs a vector tile source and a style, which means another provider, a key, or self-hosting. That is extra setup for no benefit at this dataset size.
- *Google Maps JavaScript API:* needs an API key and a billing account, and its terms restrict how its data can be used and stored. This clashes with the data-honesty approach (the team collects its own labelled data and does not copy from Google).

**Risks.** Leaflet's default marker icons break under Vite unless handled (the project uses custom `divIcon` pins). Leaflet needs its CSS imported and a map container with an explicit height. Raster tiles look plain compared with vector maps (acceptable).

### Tile source

| Option | Verdict |
|---|---|
| **OpenStreetMap standard raster tiles** (`tile.openstreetmap.org`) | **Chosen** for development, demos and the small user test |
| A hosted provider with a free tier (for example MapTiler or Stadia Maps) | **Fallback.** Needs an account and key, and has its own free-tier limits and attribution rules, which must be read before use |
| Our own tile server | Rejected: too much setup for this project |

**Rules the project follows** (checked against OpenStreetMap's Tile Usage Policy and its "Blocked tiles" page on 14 Nov 2026):
1. **Attribution is always visible** on the map (NFR-7).
2. **The browser's Referer header is never removed.** Do not set `referrerpolicy="no-referrer"` and do not add meta tags or server headers that remove it. Tiles are blocked with a "Referer is required" message otherwise. Some privacy extensions also remove the header, so disable them on our site while testing.
3. **No bulk downloading, prefetching, offline copies or scraping of tiles.** Only the tiles the user is viewing are loaded.
4. **No `no-cache` headers** on tile requests; the default browser caching is kept.
5. **Use the official HTTPS URL** `https://tile.openstreetmap.org/{z}/{x}/{y}.png`, and keep the tile URL and the attribution text configurable through environment variables (`VITE_MAP_TILE_URL`, `VITE_MAP_ATTRIBUTION`), because the policy recommends being able to switch provider without a software update.
6. **CARTO basemap terms (checked 11 Dec 2026 for Milestone 3 deployment):** CARTO allows free non-commercial use (personal projects, research, teaching) up to 5 million tile requests per month, provided both `© OpenStreetMap contributors` and `© CARTO` attributions remain visible directly on the map. `frontend/src/config.ts` defaults to OpenStreetMap (`tile.openstreetmap.org`), and if CARTO tiles are configured in `.env`, both credits are displayed in the map footer and Leaflet attribution control.
6. **Light use only.** Heavy use needs prior permission, and the servers are funded by donations with no service guarantee.

**Risks.** No uptime guarantee and possible restriction of heavy use. The traffic here (a handful of testers) is small. If tiles fail during the final demo, change the two environment variables to the fallback provider.

### Attribution (how it is shown)

- Leaflet's built-in attribution control stays in its default place at the **bottom-right** of the map.
- Text: **© OpenStreetMap contributors**, where "OpenStreetMap contributors" links to `https://www.openstreetmap.org/copyright`. OpenStreetMap's guideline accepts this wording and asks that the credit make clear the data is available under the Open Database Licence, which the copyright page does.
- It must be readable and never covered by other interface elements (the mobile bottom sheet, the comparison tray, buttons). The wireframes reserve space for it.
- The text comes from `VITE_MAP_ATTRIBUTION`. A footer or "About" line also says: "Map data © OpenStreetMap contributors, available under the ODbL."
- **Data collection rule:** the venue dataset is collected by the team. Nothing is copied from Google Maps or similar services. If a value is ever taken from OpenStreetMap data, it is credited under the ODbL.

---

## 5. Frontend setup (Shahd)

| Decision | Choice | Alternatives considered | Reason |
|---|---|---|---|
| Build tool | Vite (React + TypeScript template) | Next.js; Create React App | There is a separate backend and no need for server-side rendering. Next.js adds complexity. Create React App is deprecated. |
| UI library | React 19 | React 18 | react-leaflet 5 requires React 19, so this avoids version conflicts. |
| Map wrapper | react-leaflet 5.x | Plain Leaflet with our own hook; react-map-gl (MapLibre) | Components fit React, so the team can use `<Marker>` and `<TileLayer>` directly. |
| Styling | Tailwind CSS (official Vite install guide) | CSS Modules; a component library such as MUI | Fast, consistent screens without a heavy component library to learn. |
| Icons | lucide-react | Heroicons | Small, consistent set. |
| Routing | react-router-dom | TanStack Router | Most documentation and examples. |
| Data fetching | Plain `fetch` in a small typed client plus hooks | TanStack Query | Fewer concepts for Milestone 1; TanStack Query can be adopted in Milestone 2 if caching becomes painful. |
| Package manager and Node | npm; Node 22 LTS or newer | pnpm, yarn | One version for everyone. |

**Pin Leaflet to the 1.9.x line.** react-leaflet 5 declares `leaflet ^1.9.0` as its peer, so Leaflet is not upgraded to a new major version unless react-leaflet declares support for it.

**Decision (OQ-9):** keep react-leaflet 5.x for Milestone 2. This is the default in `requirements.md`; Shahd owns the choice and confirms it. The licence is recorded in Section 6.

**Risks.**
- **Licence:** react-leaflet 5 is published under the **Hippocratic License 2.1**, not MIT (the npm registry metadata lists `Hippocratic-2.1` for version 5.0.0, and its repository README says the same). This licence is not a standard permissive licence. It is acceptable for a coursework project, but it must be recorded, and the choice is open (OQ-9 in `requirements.md`). If the team prefers a permissive licence, it uses plain Leaflet (BSD-2-Clause) with a small `useLeafletMap` hook. This is a one-component change, because the map is isolated in `MapView`.
- **Learning curve:** react-leaflet handles Leaflet objects outside React's normal rendering, so map state (selected pin, zoom) is controlled through the map instance. This is isolated in the single `MapView` component.
- **Setup:** the common problems are missing Leaflet CSS, a zero-height map container and broken default marker icons. All three are handled in the repository skeleton.

---

## 6. Licences and attribution

Mai checked every row below on 14 Nov 2026. The column "Where the licence is stated" says where each licence or policy can be read again. Licences and policies can change, so the versions actually installed are checked again at install time.

| Component | Licence | Requirement | Allowed for our use | Where the licence is stated | Checked by, date |
|---|---|---|---|---|---|
| OpenStreetMap data | ODbL 1.0 | Visible credit "© OpenStreetMap contributors", linked to openstreetmap.org/copyright so users can see the ODbL. | Yes, with attribution | openstreetmap.org/copyright; OSMF Attribution Guideline | Mai, 14 Nov 2026 |
| OpenStreetMap tile server | OSM Tile Usage Policy | Attribution; valid Referer; no bulk downloading or offline use; no `no-cache` headers; light use only. | Yes, light use for development, demo and testing | operations.osmfoundation.org/policies/tiles; OSM wiki "Blocked tiles" | Mai, 14 Nov 2026 |
| Leaflet | BSD-2-Clause | Keep the copyright notice and licence text. | Yes | github.com/Leaflet/Leaflet (LICENSE) | Mai, 14 Nov 2026 |
| react-leaflet and @react-leaflet/core | Hippocratic License 2.1 | Follow the licence terms; it adds ethical-use conditions beyond a permissive licence. | Yes for coursework; record the choice (OQ-9) | npm registry data for version 5.0.0; the repository LICENSE file | Mai, 14 Nov 2026 |
| MapLibre GL JS (not chosen) | BSD-3-Clause | Keep the notice. | Not used | github.com/maplibre/maplibre-gl-js | Mai, 14 Nov 2026 |
| Google Maps JavaScript API (not chosen) | Google Maps Platform Terms | Needs an API key and billing; the terms forbid scraping, exporting or caching content for use outside the service. | Not used | cloud.google.com/maps-platform/terms | Mai, 14 Nov 2026 |
| Express | MIT | Keep the licence notice. | Yes | github.com/expressjs/express (LICENSE) | Mai, 14 Nov 2026 |
| PostgreSQL | PostgreSQL Licence | Keep the copyright notice. | Yes | postgresql.org/about/licence | Mai, 14 Nov 2026 |
| `pg` (node-postgres) | MIT | Keep the licence notice. | Yes | npmjs.com/package/pg | Mai, 14 Nov 2026 |
| `bcryptjs` (password hashing; replaces the `argon2` package) | BSD-3-Clause (version 3.0.3, from its `package.json` and LICENSE file) | Keep the copyright notice and licence text in copies of the source or in documentation. | Yes | `node_modules/bcryptjs/package.json` and `LICENSE`, version 3.0.3 | Checked 20 Nov 2026 in a fresh install; re-check if the version in `package-lock.json` changes |
| JWT library (for example the `jsonwebtoken` package) | MIT | Keep the licence notice. | Yes | the package page on npmjs.com | Mai, 14 Nov 2026 |
| Vite, React, Tailwind CSS, react-router-dom | MIT | Keep the licence notices. | Yes | each project's repository or npm page | Mai, 14 Nov 2026 |
| lucide-react | ISC | Keep the licence notice. | Yes | lucide.dev and the npm page | Mai, 14 Nov 2026 |
| Other installed dependencies (transitive) | Mostly MIT, ISC, BSD or Apache-2.0. Exceptions: `lightningcss` (MPL-2.0, installed with Tailwind), `caniuse-lite` (CC-BY-4.0, development only) and `tslib` (0BSD) | Keep the notices that each package requires. | Yes | `package-lock.json` (the `license` field of each package) | Mai, 14 Nov 2026 |
| Prisma (not chosen) | Apache-2.0 | Keep the notice. | Not used | github.com/prisma/prisma | Mai, 14 Nov 2026 |
| Venue data | Own collection | See `data-collection-template.md`, Section 7. | Yes | n/a | n/a |

No library or data source is used if its terms forbid the intended use. Google Maps content is not scraped or copied.

---

## 7. Milestone 3: deployment and security

Planned choices from the Milestone 3 plan. Change "Planned" to "Done" only after testing.

| Decision | Choice | Owner | Status | Risk or note |
|---|---|---|---|---|
| Frontend hosting | Static host, free tier: [name] | Shahd | To decide | Check terms. All paths rewrite to `/index.html`. |
| Backend hosting | Node host, free tier: [name] | Nada | To decide | A sleeping server makes the first request slow. Wake it before sessions. |
| Databases | Separate development, test and production databases: [provider] | Nada | Planned | Tests must refuse to run against production. |
| Database connection | `sslmode=verify-full` | Nada | Planned | |
| Password hashing | `bcryptjs`, cost 10; password length 8 to 72 characters | Nada | Hashing done, length rule planned | See Section 3. |
| Login token storage | Bearer token in browser storage, 7 days | Nada and Shahd | Kept | An XSS bug could expose it. An httpOnly cookie is awkward across two free domains. |
| Rate limits | Login 10 per 15 min; register 5 per hour; crowd report 1 per user per venue per 10 min; general API limit | Nada | Planned | Testers may share one network, so adjust if blocked. |
| Security headers and body limit | `helmet`; request body about 100 kB | Nada | Planned | Check both licences at install and add them to Section 6. |
| Secrets | Set only in hosting settings; rotate if found in git history | Nada | Planned | NFR-5b. |
| Map tiles on the public site | [OpenStreetMap or CARTO] | Shahd | To confirm | Section 4 says OpenStreetMap tiles, but the Milestone 3 plan mentions CARTO. Check the code, the terms and the credit. |
| Language | English; hide the Arabic switch unless complete by 14 Dec | Shams | Default | |
