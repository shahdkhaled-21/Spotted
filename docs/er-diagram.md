# Spotted: Entity-Relationship Diagram

Source of truth: `backend/db/schema.sql` (every table is documented there with SQL comments).
Owner: Person 5.

```mermaid
erDiagram
    users {
        int id PK
        text name
        text email UK "lower-case, unique"
        text password_hash "bcrypt, never returned by the API"
        timestamptz created_at
    }
    categories {
        int id PK
        text name UK
    }
    venues {
        int id PK
        text name
        int category_id FK
        text description
        text address "NULL if unavailable"
        double latitude "-90..90"
        double longitude "-180..180"
        text phone "NULL if unavailable"
        text website "NULL if unavailable"
        smallint price_level "1..4, NULL if unknown"
        int price_min_egp
        int price_max_egp
        timestamptz created_at
        timestamptz updated_at
    }
    amenities {
        int id PK
        text name UK
    }
    venue_amenities {
        int venue_id PK, FK
        int amenity_id PK, FK
    }
    opening_hours {
        int venue_id PK, FK
        smallint weekday PK "0=Sunday .. 6=Saturday"
        time opens_at
        time closes_at "<= opens_at means next day"
        boolean is_closed
    }
    photos {
        int id PK
        int venue_id FK
        text url
        text caption
        smallint sort_order
    }
    data_provenance {
        int venue_id PK, FK
        field_group field_group PK "ENUM"
        data_quality_label quality_label "ENUM, 5 values"
        text source_note
        timestamptz updated_at "NULL only if unavailable"
    }
    crowd_reports {
        int id PK
        int venue_id FK
        int user_id FK "NULL for seeded or simulated"
        crowd_level level "ENUM quiet, moderate, busy"
        timestamptz reported_at
        data_quality_label quality_label "user_reported or simulated"
    }
    saved_places {
        int user_id PK, FK
        int venue_id PK, FK
        timestamptz saved_at
    }
    saved_comparisons {
        int id PK
        int user_id FK
        text name "optional"
        timestamptz created_at
    }
    saved_comparison_items {
        int comparison_id PK, FK
        smallint position PK "1..3"
        int venue_id FK "unique per comparison"
    }

    categories ||--o{ venues : "classifies"
    venues ||--o{ venue_amenities : "offers"
    amenities ||--o{ venue_amenities : "offered by"
    venues ||--o{ opening_hours : "has hours"
    venues ||--o{ photos : "has"
    venues ||--o{ data_provenance : "labelled by"
    venues ||--o{ crowd_reports : "receives"
    users |o--o{ crowd_reports : "submits"
    users ||--o{ saved_places : "saves"
    venues ||--o{ saved_places : "saved as"
    users ||--o{ saved_comparisons : "creates"
    saved_comparisons ||--|{ saved_comparison_items : "contains 2 to 3"
    venues ||--o{ saved_comparison_items : "compared in"
```

## Design notes

### Data-quality modelling (hard requirement)

- **Choice:** one `data_provenance` row per `(venue_id, field_group)`, holding `quality_label`, `source_note` and `updated_at`.
- **Why:** every information group is labelled in the same way, so the API can return the uniform `{ value, quality, updatedAt }` pattern, and adding a new group later only needs a new enum value.
- **Impossible to store another label:** `quality_label` uses a PostgreSQL `ENUM` (`verified`, `estimated`, `user_reported`, `simulated`, `unavailable`). `field_group` is also an `ENUM`. An invalid value is rejected by the database itself (this is covered by an automated test).
- **Rules enforced by the schema:** `updated_at` may be `NULL` only when the label is `unavailable`, and a provenance row for the `crowd` group is not allowed.
- **Rule enforced by the API and the seed:** when a group has no value, its label is `unavailable`. The API never returns a value for a group labelled `unavailable`, and a missing provenance row is treated as `unavailable`.
- **Crowd is the exception:** the crowd label and time are taken from the newest row in `crowd_reports`. There is no second copy that could drift out of step. A venue without reports shows crowd as `unavailable`.

### Opening hours past midnight

- One row per venue per weekday. Weekday numbering is **0 = Sunday ... 6 = Saturday** (same as JavaScript `getDay()` and PostgreSQL `EXTRACT(DOW ...)`).
- A row belongs to the day the venue **opens**. If `closes_at <= opens_at`, the venue closes on the **next** day. Example: weekday 5, opens 22:00, closes 01:00 means open Friday 22:00 until Saturday 01:00.
- "Open now" checks today's row, and also yesterday's row when that row runs past midnight. The check uses the current time in `Africa/Cairo`.
- A closed day is a row with `is_closed = true` and both times `NULL`. `opens_at = closes_at` is rejected.
- Limitation: one opening interval per day (no lunch break split).

### Saved comparisons: 2 to 3 venues

- The primary key `(comparison_id, position)` with `position BETWEEN 1 AND 3` caps a comparison at 3 items. `UNIQUE (comparison_id, venue_id)` blocks duplicates.
- The minimum of 2 is enforced by a **deferred constraint trigger**, checked when the transaction commits, so a comparison and its items can be inserted together. The API validates the same rule first and returns a friendly 400.
- Side effect: deleting a venue that is part of a saved comparison is rejected if it would leave that comparison with fewer than 2 venues. Venues are not deleted in Milestone 1.

### Other choices

- `latitude` and `longitude` are `DOUBLE PRECISION` (not `NUMERIC`) so the driver returns real numbers, and there are range `CHECK`s. The index on `(latitude, longitude)` supports location queries; the distance itself uses the Haversine formula in SQL.
- `price_level` is nullable on purpose: an unknown price is stored as `NULL` with `prices = unavailable`, instead of inventing a number.
- `crowd_reports.user_id` is `NULL` for seeded or simulated reports, and becomes `NULL` if the user is deleted (`ON DELETE SET NULL`), so crowd history survives.
- Deleting a user removes their saved places and comparisons (`ON DELETE CASCADE`).
