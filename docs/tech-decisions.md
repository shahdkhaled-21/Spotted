# Spotted: Technology Decisions

Milestone 1. Sections 1 to 4 were written by **Person 5 (Nada)**: database, backend framework, query layer, password hashing and authentication. Section 5 (map library) is left for **Person 4 (Shahd)**, and Person 1 (Mai) owns the final write-up of this file.

How to read the scores: each option is scored 1 (poor) to 5 (excellent) per criterion, equal weights. Scores are judgements made by the team for a student project, not benchmarks.

---

## 1. Database

**Chosen: PostgreSQL 18** (any version from 14 works with our `schema.sql`).

**Alternatives considered:** SQLite, MySQL / MariaDB.

| Criterion | PostgreSQL | SQLite | MySQL / MariaDB |
|---|---|---|---|
| Ease of learning | 4 | 5 | 4 |
| Fit with React and TypeScript | 4 | 4 | 4 |
| Setup effort | 3 | 5 | 3 |
| Licensing and cost | 5 | 5 | 3 |
| Suitability for location queries | 5 | 3 | 4 |
| **Total (max 25)** | **21** | **22** | **18** |

SQLite scores one point higher on the raw total. We still chose PostgreSQL because three needs in this project are not captured by equal weights:

1. **Data-trust rules must be impossible to break.** The plan requires that no label other than the five allowed can ever be stored. PostgreSQL `ENUM` types, `CHECK` constraints and deferred constraint triggers (used for the "2 to 3 venues per comparison" rule) enforce this inside the database. SQLite has no enum type and only limited trigger support, so more of the rule would live only in application code.
2. **Location queries.** PostgreSQL can later use PostGIS if the dataset or the distance features grow. SQLite has no built-in spatial support; distance would have to be done with math functions or in application code.
3. **It is the project default** in the plan, and it works in the same way on every team member's laptop and on a hosting service for the final demo.

**Reasons in short:** strong constraints, good TypeScript driver (`pg`), free licence, and enough room to grow for Milestones 2 and 3 (several users writing at the same time).

**How location queries are handled now:** the `venues` table stores `latitude` and `longitude` as `DOUBLE PRECISION` with range checks and a two-column index. The distance filter uses the **Haversine formula** in SQL and runs against the real database. PostGIS is **not** needed for 20 to 40 venues, and skipping it keeps setup simple.

**Licence:** PostgreSQL Licence (permissive, free for any use, attribution kept in the licence text). pgAdmin 4 is under the same family of licence. No cost.

**Risks and mitigations**

| Risk | Mitigation |
|---|---|
| Installation is harder than SQLite (service, password, port) | Step-by-step commands in `backend/README.md`; optional `docker-compose.yml` can be added by Person 4 |
| Everyone needs a local database with the same schema | One command (`npm run db:setup`) creates and seeds it from scratch |
| Password for the `postgres` user is lost | Keep it in your own `.env`; never commit it |
| Windows, `psql` not on PATH | The setup script uses the Node driver, so `psql` is not required |

---

## 2. Backend framework

**Chosen: Node.js (LTS) with TypeScript and Express 5.**

**Alternatives considered:** Fastify, NestJS.

| Criterion | Express | Fastify | NestJS |
|---|---|---|---|
| Ease of learning | 5 | 4 | 2 |
| Fit with React and TypeScript | 5 | 5 | 5 |
| Setup effort | 5 | 4 | 3 |
| Licensing and cost | 5 | 5 | 5 |
| Suitability for location queries | 3 | 3 | 3 |
| **Total (max 25)** | **23** | **21** | **18** |

The location-query row is the same for all three because location work happens in the database, not in the framework.

**Reasons:** same language (TypeScript) as the frontend, the largest amount of learning material, very little ceremony, and the plan asks for simple, widely used tools. Express 5 handles errors from `async` route handlers automatically, which keeps the code short.

**Licence:** Express, `cors`, `pg`, `zod` and `jsonwebtoken` are MIT. `dotenv` is BSD-2-Clause and `bcryptjs` is BSD-3-Clause. All are permissive; the only obligation is to keep the licence files that npm installs.

**Risks:** Express has no built-in structure, so the team must keep to the folder layout (`routes/`, `middleware/`). Request validation is not built in, so we use `zod` on every route that takes input.

---

## 3. Query layer, validation and tests

| Topic | Choice | Alternatives considered | Reason |
|---|---|---|---|
| Query layer | Plain SQL with the `pg` driver (parameterised queries) | Prisma, Knex | The filters (amenities "must have all", open now past midnight, Haversine distance) are clearer in SQL than in an ORM; no generated client or extra build step; SQL injection is avoided by passing every value as a parameter |
| Validation | `zod` 4 | Joi, hand-written checks | Typed, readable, one error format |
| Tests | Vitest and Supertest | Jest | Fast, TypeScript works without extra setup |

Risk: with plain SQL, a typo in a column name shows up at run time, not compile time. The automated tests exercise every query to catch this.

---

## 4. Password hashing and authentication

| Topic | Choice | Alternatives considered |
|---|---|---|
| Password hashing | **bcrypt**, using the `bcryptjs` package, cost factor 10 | `bcrypt` (native), `argon2` |
| Auth approach | **JWT** (signed token) sent as `Authorization: Bearer <token>` | Server-side sessions with cookies |

**Why `bcryptjs`:** it implements the same bcrypt algorithm as the native `bcrypt` package (the plan allows "bcrypt or argon2"), but it is pure JavaScript. The native packages compile code on install, which often fails on Windows laptops without build tools. For a login page with a few users, the speed difference does not matter. Hashes it creates (`$2b$...`) are compatible with the native package, so switching later needs no data change.

**Why JWT:** the frontend and backend run on different ports in development, and a token in a header avoids cookie and CORS-credential problems. The backend stays stateless, and Person 3's `/me` endpoints only need the `requireAuth` middleware.

**Security basics in place**

- Passwords are hashed with bcrypt; the hash is never returned by any endpoint.
- `JWT_SECRET` comes from the environment, must be at least 16 characters, and is never committed (`.env` is git-ignored; `.env.example` has a placeholder).
- Tokens expire (default 7 days, `JWT_EXPIRES_IN`).
- Login errors say "Incorrect email or password" for both a wrong password and an unknown email, and take similar time for both.
- Emails are stored lower-cased; passwords must be 8 to 72 bytes (bcrypt ignores anything after 72 bytes).

**Known limits (documented, not hidden):** no rate limiting on `/auth/login` yet, no refresh tokens, no email verification, and a token cannot be revoked before it expires. These are acceptable for a course prototype and are candidates for a later milestone.

---

## 5. Map library

**To be completed by Person 4 (Shahd).** The plan's default is Leaflet with OpenStreetMap tiles. Please include: the chosen option, two alternatives, the scoring table with the same five criteria, the reasons and risks, and the tile-source licence and attribution requirement (OpenStreetMap data is under the ODbL and the attribution "© OpenStreetMap contributors" must stay visible on the map; check the tile usage policy of the tile server you use before heavy use).

---

## Licence and attribution summary (backend side)

| Component | Licence | What we must do |
|---|---|---|
| PostgreSQL, pgAdmin | PostgreSQL Licence | Nothing beyond keeping the licence text |
| Node.js | MIT | Nothing beyond keeping licence files |
| Express, cors, pg, zod, jsonwebtoken, Vitest, Supertest, tsx | MIT | Keep licence files that npm installs |
| dotenv | BSD-2-Clause | Keep licence file |
| bcryptjs | BSD-3-Clause | Keep licence file |
| TypeScript | Apache-2.0 | Keep licence file |
| Seed data | Fictional, created by the team | Must stay clearly labelled as placeholder |

Backend dependency licences were read from the installed packages' `package.json` files.
