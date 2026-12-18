# Spotted API Contract

**Owner:** Mai (documents). Shahd owns the frontend types, Nada builds the backend to match this file.
**Status:** Updated for Milestone 2 (20 Nov 2026). Matches section 5 of the Milestone 2 plan.
**Source:** section 5 of the Milestone 2 plan (first written from section 4 of `Spotted_Frontend_Decisions_and_Team_Handoff.md`). The frontend types in `frontend/src/types/venue.ts` are the code version of section 4 below.

**Changing the contract:** do not change a field name or shape alone. Open a pull request on this file and tell Shahd and Nada, because the frontend types and the backend depend on it.

**Shared conventions** (label spellings, crowd levels, time formats, weekday numbers, categories, amenities) are in section 2 of the handoff document and apply here.

---

## API contract

### 1 General rules

- **Base URL (development):** `http://localhost:4000/api`. **Production:** `https://spotted-api.vercel.app/api`. Every endpoint below is relative to it. For example, `GET /venues` means `GET /api/venues`.
- **Content type:** JSON only.
- **Auth:** JWT sent as `Authorization: Bearer <token>`. Token lifetime 7 days (`JWT_EXPIRES_IN=7d`). No refresh tokens. Logging out means the frontend deletes the token.
- **CORS:** allow the origin in `CORS_ORIGIN` (default `http://localhost:5173`), including the `Authorization` header.
- **Error shape (all errors):**
  ```json
  { "error": { "code": "VALIDATION_ERROR", "message": "Human readable message", "details": [] } }
  ```
  Codes: `VALIDATION_ERROR` (400, 413, 415 or 422), `UNAUTHORIZED` (401), `NOT_FOUND` (404), `CONFLICT` (409), `RATE_LIMITED` (429), `DATABASE_UNAVAILABLE` (503), `INTERNAL_ERROR` (500). The frontend shows `message` to the user, so write it for a user.
- **Lists** use this envelope: `{ "data": [...], "total": 12, "limit": 50, "offset": 0, "meta": {} }`.
- **Single objects** are returned directly, without an envelope.

### 2 Endpoints

| Method and path | Auth | Success | Notes |
|---|---|---|---|
| `GET /health` | no | 200 `{ "status": "ok" }` | Also checks the database connection |
| `GET /categories` | no | 200 `{ "data": [{ "id", "name" }] }` | **New.** Filter options come from the server, not hard-coded |
| `GET /amenities` | no | 200 `{ "data": [{ "id", "name" }] }` | **New.** Same reason |
| `GET /venues` | no | 200 list of `VenueSummary` | Filters in 4.3 |
| `GET /venues/:id` | no | 200 `VenueDetail` | 404 `NOT_FOUND` if missing |
| `POST /auth/register` | no | 201 `{ "token", "user" }` | Body `{ name, email, password }`. Password 8 to 72 bytes. 409 if the email exists. 429 `RATE_LIMITED` after too many accounts from one network address. The user is logged in straight away |
| `POST /auth/login` | no | 200 `{ "token", "user" }` | Body `{ email, password }`. 401 for wrong credentials, with the same message for "unknown email" and "wrong password". 429 `RATE_LIMITED` after too many failed attempts from one address |
| `GET /me` | yes | 200 `User` | Lets the frontend restore the session on page load |
| `PATCH /me` | yes | 200 `User` | Body `{ name?, currentPassword?, newPassword? }`. Updates display name and/or password (verifies `currentPassword` with `bcryptjs`) |
| `GET /me/crowd-reports` | yes | 200 list of user's reports | Newest first, includes `venueId`, `venueName`, `venueCategory`, `level`, `reportedAt`, `quality`, `isStale` |
| `GET /auth/verification-status` | yes | 200 `{ emailVerified }` | Returns whether the signed-in user's email is verified |
| `POST /auth/verify-email` | no | 200 `{ verified: true }` | Body `{ token }`. Marks `email_verified = true` when token matches and is not expired (24 h) |
| `POST /auth/resend-verification` | no | 200 `{ sent: true }` | Body `{ email }`. Resends verification link if account is unverified |
| `POST /auth/forgot-password` | no | 200 `{ message }` | Body `{ email }`. Sends 1 h reset link **only** if email is registered and verified |
| `POST /auth/reset-password` | no | 200 `{ reset: true }` | Body `{ token, newPassword }`. Resets password when token matches and is not expired |
| `GET /me/saved-places` | yes | 200 list of `VenueSummary` plus `savedAt` | |
| `POST /me/saved-places` | yes | 201 (200 if already saved) | Body `{ venueId }`. Idempotent. 404 if the venue does not exist |
| `DELETE /me/saved-places/:venueId` | yes | 204 | Also 204 if it was not saved |
| `GET /me/comparisons` | yes | 200 list of `SavedComparison` | Newest first |
| `POST /me/comparisons` | yes | 201 `SavedComparison` | Body `{ venueIds: number[], name?: string }`. 422 unless there are 2 or 3 **distinct, existing** IDs |
| `DELETE /me/comparisons/:id` | yes | 204 | **New.** 404 if it is not the user's |
| `GET /venues/:id/crowd-reports` | no | 200 list of `CrowdReport` | Newest first, latest 20 |
| `POST /venues/:id/crowd-reports` | yes | 201 `CrowdReport` | Body `{ level }`. The **server** sets the time and the `user_reported` label. Anything the client sends for time or label is ignored. **429 `RATE_LIMITED`** if the same user reported the same place in the last 10 minutes (the `message` says how many minutes to wait) |

Anything under `/me`, and the crowd-report `POST`, returns **401 `UNAUTHORIZED`** without a valid token.

**Rate limiting (Milestone 3).** Any endpoint except `/health` can answer **429 `RATE_LIMITED`** with the standard error shape, a `Retry-After` header (seconds) and `error.details[0].retryAfterSeconds`. The `message` is written for the user, so the frontend shows it as it is. A 429 does **not** mean the session ended: only 401 clears the token. `PATCH /me` with a wrong `currentPassword` returns **400** (field `currentPassword`), not 401, for the same reason.

### 3 `GET /venues` query parameters

| Parameter | Meaning |
|---|---|
| `q` | Case-insensitive text match on name, category and description |
| `category` | Category names, comma separated, match **any** (`Cafe,Dessert`) |
| `priceMin`, `priceMax` | Price level bounds, 1 to 4 |
| `amenities` | Amenity names, comma separated, a venue must have **all** of them |
| `openNow` | `true` returns only venues open now in Cairo time. Venues whose opening hours are `unavailable` are **excluded**, and the response says how many in `meta.excludedForUnavailableHours` |
| `lat`, `lng`, `maxDistanceKm` | Distance filter. When `lat` and `lng` are present, each result includes `distanceKm`. `maxDistanceKm` needs both |
| `sort` | `distance` (needs `lat` and `lng`), `name`, `price`. Default `name` |
| `limit`, `offset` | Pagination. Default limit 50, maximum 100 |

Unknown or invalid values return 400 `VALIDATION_ERROR`. They are never silently ignored.

### 4 Response types (TypeScript, the single source of truth)

The frontend keeps these in `frontend/src/types/venue.ts`. Nada's JSON must match them exactly.

```ts
export type DataQualityLabel =
  | 'verified' | 'estimated' | 'user_reported' | 'simulated' | 'unavailable';
export type CrowdLevel = 'quiet' | 'moderate' | 'busy';
export type PriceLevel = 1 | 2 | 3 | 4;

/** Every labelled information group uses this wrapper. */
export interface Provenanced<T> {
  value: T | null;                 // null when quality is 'unavailable'
  quality: DataQualityLabel;
  updatedAt: string | null;        // ISO UTC, null when unavailable
  sourceNote: string | null;       // short text, e.g. "Visited by team on 2 Nov 2026"
}

export interface Coordinates { latitude: number; longitude: number }

export interface OpeningHoursEntry {
  weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6;   // 0 = Sunday
  opensAt: string | null;                // "HH:mm"
  closesAt: string | null;               // "HH:mm"; earlier than opensAt = next day
  isClosed: boolean;
}

export interface Prices { level: PriceLevel; minEgp: number | null; maxEgp: number | null }
export interface Contact { phone: string | null; website: string | null }
export interface Photo { url: string; caption: string | null }
export interface CrowdInfo { level: CrowdLevel; reportedAt: string; isStale: boolean }

/** Used in lists, saved places and comparisons. */
export interface VenueSummary {
  id: number;
  name: string;
  category: string;
  location: Coordinates;
  distanceKm?: number;               // only when lat and lng were sent
  openNow: boolean | null;           // null = cannot tell (hours unavailable)
  openNowQuality: DataQualityLabel;  // quality of the opening hours behind openNow
  priceLevel: PriceLevel | null;
  priceQuality: DataQualityLabel;
  primaryPhotoUrl: string | null;
  crowd: Provenanced<CrowdInfo>;
}

/** Used on the place profile and the compare page. */
export interface VenueDetail {
  id: number;
  name: string;
  category: string;
  description: string | null;
  location: Coordinates;
  address: Provenanced<string>;
  openingHours: Provenanced<OpeningHoursEntry[]>;
  openNow: boolean | null;
  prices: Provenanced<Prices>;
  amenities: Provenanced<string[]>;
  contact: Provenanced<Contact>;
  photos: Provenanced<Photo[]>;
  crowd: Provenanced<CrowdInfo>;
}

export interface User { id: number; name: string; email: string }
export interface AuthResponse { token: string; user: User }
export interface CrowdReport {
  id: number; level: CrowdLevel; reportedAt: string;
  quality: 'user_reported' | 'simulated'; isStale: boolean;
}
export interface SavedPlace extends VenueSummary { savedAt: string }
export interface SavedComparison {
  id: number; name: string | null; createdAt: string; venues: VenueSummary[];
}
export interface ListResponse<T> {
  data: T[]; total: number; limit: number; offset: number;
  meta?: { excludedForUnavailableHours?: number };
}
export interface ApiError { error: { code: string; message: string; details?: unknown[] } }
```

This **replaces** the example JSON in the brief: prices, contact and crowd now use the same `Provenanced<T>` wrapper as every other group.

### 5 Rules the frontend relies on

1. When a group has no data: `value: null`, `quality: 'unavailable'`, `updatedAt: null`. The UI shows "Not available".
2. `crowd` is derived from the **latest** crowd report. With no reports: `value: null`, `quality: 'unavailable'`. `isStale` is computed by the server from `CROWD_STALE_MINUTES`.
3. `openNow` is `null` (not `false`) when opening hours are unavailable. The UI must not say "Closed" in that case.
4. The compare page loads each venue with `GET /venues/:id` (one call per venue, at most 3). There is no batch endpoint.
5. Saved-place and comparison responses always include current data, not a snapshot.
6. Photos: `url` may be an absolute URL or a path the backend serves. If `photos.value` is empty, the frontend shows a local placeholder image.

### 6 Example `GET /venues/3` response

```json
{
  "id": 3,
  "name": "Example Cafe Three (fictional)",
  "category": "Cafe",
  "description": "Fictional venue used for development.",
  "location": { "latitude": 31.2012, "longitude": 29.9158 },
  "address": {
    "value": "12 Example Street, Alexandria",
    "quality": "simulated",
    "updatedAt": "2026-11-01T10:00:00Z",
    "sourceNote": "Placeholder"
  },
  "openingHours": {
    "value": [{ "weekday": 0, "opensAt": "08:00", "closesAt": "23:00", "isClosed": false }],
    "quality": "estimated",
    "updatedAt": "2026-11-01T10:00:00Z",
    "sourceNote": "Estimated from public information"
  },
  "openNow": true,
  "prices": {
    "value": { "level": 2, "minEgp": 60, "maxEgp": 150 },
    "quality": "estimated",
    "updatedAt": "2026-11-01T10:00:00Z",
    "sourceNote": null
  },
  "amenities": {
    "value": ["Wi-Fi", "Power outlets"],
    "quality": "verified",
    "updatedAt": "2026-11-02T09:30:00Z",
    "sourceNote": "Visited by team on 2 Nov 2026"
  },
  "contact": { "value": null, "quality": "unavailable", "updatedAt": null, "sourceNote": null },
  "photos": { "value": [], "quality": "unavailable", "updatedAt": null, "sourceNote": null },
  "crowd": {
    "value": { "level": "moderate", "reportedAt": "2026-11-13T17:40:00Z", "isStale": false },
    "quality": "user_reported",
    "updatedAt": "2026-11-13T17:40:00Z",
    "sourceNote": null
  }
}
```

(The example shows only Sunday's opening hours for brevity. The real response has one entry per weekday.)

---

## Open point for Nada

The tables above say "list of ..." for `GET /me/saved-places`, `GET /me/comparisons` and `GET /venues/:id/crowd-reports`. The frontend assumes these use the same list envelope as every other list (`{ data, total, limit, offset }`, rule in section 1). If your implementation differs, open a pull request on this file.