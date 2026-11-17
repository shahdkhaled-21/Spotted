# Spotted: data-collection-template.md

**Status:** Final version for Milestone 1 submission (14 Nov 2026).
**Author:** Mai Khalifa Ibrahim Mohamed Draz (24010760)

This template describes how the team collects the later dataset of about 20 to 40 venues in one defined area of Alexandria. It is not the dataset itself. Field names, lists and formats follow the team's shared conventions and the shared API contract.

**Rule 1.** Every value is collected with a source, a date and a data-quality label.
**Rule 2.** If a value cannot be confirmed, it stays empty and its label is `unavailable`. Nothing is guessed or invented.
**Rule 3.** Nothing is copied from Google Maps or from other services whose terms forbid it (Section 7).

---

## 1. Fields to collect

Database names use `snake_case`. The API and the frontend use the same names in `camelCase`, grouped by information group (for example `opens_at` becomes `opensAt`, and `price_level` appears as `prices.level`).

| Group | Field (database) | Allowed values and format |
|---|---|---|
| Identity | `name` | Text, the venue's real name in English transliteration. |
| Identity | `category` | One of: Cafe, Restaurant, Study space, Fast food, Dessert. |
| Identity | `description` | Short neutral text, 1 to 2 sentences, written by the team. It makes **no factual claims** beyond the labelled groups (no "quiet", "cheap", "open late", "great Wi-Fi"). |
| Identity | `latitude`, `longitude` | Decimal numbers. Latitude about 31.15 to 31.30, longitude about 29.85 to 30.05. Map location is an identity field and has no label of its own. |
| `address` | `address` | Text, street address as visited or confirmed. |
| `opening_hours` | `weekday` | Integer 0 to 6 (0 = Sunday, 6 = Saturday). One row per weekday. |
| `opening_hours` | `opens_at`, `closes_at` | 24-hour time `HH:MM`, timezone Africa/Cairo. |
| `opening_hours` | `is_closed` | `true` or `false`. If `true`, the times stay empty. |
| `prices` | `price_level` | Integer 1 to 4 (1 = budget, under 100 EGP per person; 2 = moderate, 100 to 250; 3 = pricey, 250 to 500; 4 = expensive, over 500). |
| `prices` | `price_min_egp`, `price_max_egp` | Optional integers in EGP, with `price_min_egp` not above `price_max_egp`. |
| `amenities` | amenities | Zero or more from the fixed list: Wi-Fi, Power outlets, Outdoor seating, Air conditioning, Parking, Wheelchair accessible, Group seating. A new item is added only after agreeing with Nada and Shahd. |
| `contact` | `phone` | Text with country code (+20). |
| `contact` | `website` | Full URL starting with `https://`. |
| `photos` | `url`, `caption` | File path or URL, plus a short caption. Maximum 3 photos per venue. |
| `crowd` | `level` | `quiet`, `moderate` or `busy` (shown as Quiet, Moderate, Busy). |
| `crowd` | `reported_at` | Date and time (ISO 8601, UTC), only if a level is given. |

**Quality labels (exact spelling in code):** `verified`, `estimated`, `user_reported`, `simulated`, `unavailable`.
**Display text:** "Verified", "Estimated", "User-reported", "Simulated", "Not available".

**"Group seating" means** seating that can take a group of four or more. Record it only when the team saw it or an authoritative source says so.

**Opening hours after midnight.** A venue open from 22:00 to 01:00 is written as `opens_at = 22:00`, `closes_at = 01:00`, `is_closed = false` on the day it opens. A closing time earlier than the opening time means it closes the next day. Midnight is written `00:00`, never `24:00`.

**Dates and times.** In the spreadsheet write dates as `YYYY-MM-DD`. The API returns timestamps in UTC (for example `2026-11-13T17:40:00Z`); opening hours stay in local Cairo time.

---

## 2. How to assign a quality label

Each information group gets exactly one label per venue. The identity fields (name, category, description, map location) get no label.

| Label | Use when | What to record |
|---|---|---|
| `verified` | Confirmed from an authoritative source (the venue's official page, a menu or sign at the venue) or by visiting. | The source and the date of confirmation. |
| `estimated` | Approximated, for example a price level worked out from a menu photo. | That it is an estimate, how it was worked out, and the date. |
| `simulated` | Placeholder data for demonstration, mainly `crowd` in the seed data. | "Simulated, demo data". |
| `user_reported` | Submitted by a user through Spotted. Mainly `crowd`. | Added by the system, with the report time. Never typed in by the team. |
| `unavailable` | Could not be confirmed. The value stays empty. | What was tried (for example "phone not found on the site or by visit"). |

**Allowed labels by group**
- `address`, `opening_hours`, `prices`, `amenities`, `contact`, `photos`: `verified`, `estimated` or `unavailable`.
- `crowd`: `simulated`, `user_reported` or `unavailable`.

**Important:** scripted or invented crowd data is always `simulated`. It is never labelled `user_reported`, because that label promises that a real user submitted it.

**Development fixtures.** The fictional fixtures used while the apps are built may use any label (for example a `simulated` address) so that every screen state can be shown. The testing dataset and the final dataset follow the rules in this section.

---

## 3. Source and collector

For every information group record:

- `source_note`: for example "visited on 2026-11-02" or "official website, checked 2026-11-05".
- `updated_at`: the date the value was confirmed or created.
- `collected_by`: the team member's name. This column exists **only in the team spreadsheet** and is not imported into the database (the provenance table keeps `venue_id`, `field_group`, `quality_label`, `source_note`, `updated_at`).

---

## 4. Conflicts between sources

Use the same rule as Section 1.4 of `requirements.md`:

- Within a group, `verified` wins over `estimated`, which wins over `simulated`.
- If two values have the same label, the newest one wins.
- For `crowd`, a `user_reported` report wins over `simulated` data, and among user reports the newest wins.
- The losing value and the reason are written in `source_note`.

---

## 5. Sample filled row (fictional)

Venue: **Example Cafe 1 (fictional)**. All values below are invented to show the format. They are not facts about any real venue.

| Field | Value | Label | Source note | Collected by | Date |
|---|---|---|---|---|---|
| name | Example Cafe 1 (fictional) | none (identity) | n/a | Team member A | 2026-11-02 |
| category | Cafe | none (identity) | n/a | Team member A | 2026-11-02 |
| description | A fictional cafe used to show the data format. | none (identity) | n/a | Team member A | 2026-11-02 |
| latitude, longitude | 31.2000, 29.9200 | none (identity) | n/a | Team member A | 2026-11-02 |
| address | 1 Example Street, Alexandria | verified | visited on 2026-11-02 | Team member A | 2026-11-02 |
| opening_hours | Sun to Thu 09:00 to 23:00; Fri 14:00 to 01:00; Sat closed (weekdays 0 to 4, 5, 6) | verified | official website, checked 2026-11-05 | Team member A | 2026-11-05 |
| prices | price_level 2; 60 to 120 EGP | estimated | range estimated from a menu photo taken on the visit | Team member A | 2026-11-02 |
| amenities | Wi-Fi; Power outlets; Group seating | verified | visited on 2026-11-02 | Team member A | 2026-11-02 |
| contact | phone: empty; website: https://example.com/cafe1 | verified | website confirmed on the official site, checked 2026-11-05; phone not found on the site or by visit | Team member A | 2026-11-05 |
| photos | photos/example-cafe-1-front.jpg, "Front of the cafe" | verified | taken by the team on 2026-11-02 | Team member A | 2026-11-02 |
| crowd | moderate, reported 2026-11-10T16:00:00Z | simulated | demo data | Team member B | 2026-11-10 |

Note on partly missing groups: one label covers a whole group. When some values of a group are confirmed and others are not (here the website is confirmed but the phone is not), the group label describes the values that are present, the missing value stays empty and is shown as "Not available", and `source_note` says which value is missing. The label `unavailable` is used for a group only when none of its values could be confirmed.

---

## 6. Dataset requirements for the user tasks

The six user tasks in `requirements.md` (Section 1.2) only work if the dataset has the right shape. Check these before testing. They apply to the testing dataset (6 to 8 venues first) and to the final dataset later. The 7 development fixtures in the frontend do not have to satisfy the tasks.

| Needed for | What the data must contain |
|---|---|
| T-1 | Exactly one venue with Wi-Fi, Power outlets, open until 10 PM or later, and price level 1 or 2. |
| T-2 | Three venues where exactly one has Group seating, Wi-Fi and the lowest price level; one of the three has a value shown as "Not available". |
| T-3 | Exactly two cafés with Outdoor seating that are open on Friday afternoon. |
| T-4 | Exactly one venue within 1 km of the start point, open at the test time, price level 2 or 3, with a recent Quiet report; distractors with older Busy or out-of-date reports. |
| T-5 | A venue ("Venue D") with simulated or old crowd data, and exactly one nearby venue with a recent user-reported Quiet or Moderate level. |
| T-6 | Exactly one Restaurant, price level 1 or 2, within 3 km of the start point, with Outdoor seating. |

Recent crowd data cannot be stored in advance, because it is out of date after 120 minutes. Before each test session, the facilitator submits fresh crowd reports through the app's crowd form (so they are truly `user_reported`).

---

## 7. Licence rule

**Map or place data sources are used only after checking their licence and terms.** The terms below were checked by Mai on 14 Nov 2026. Terms can change, so they are checked again before the data is finalised.

- **Google Maps data must not be scraped or copied** (names, addresses, hours, menus, photos, reviews, coordinates). The Google Maps Platform terms forbid exporting, extracting, scraping or caching Google Maps content for use outside the service, and creating datasets from it.
- **OpenStreetMap data requires attribution.** The accepted credit is "© OpenStreetMap contributors", linked to openstreetmap.org/copyright so users can see the data is under the Open Database Licence (ODbL).
- **The OpenStreetMap tile server has its own usage policy.** It requires visible attribution and a valid Referer header, forbids bulk downloading and offline copies of tiles, and is for light use only (Sections 4 and 6 of `tech-decisions.md`).
- **Photos** are taken by the team, or used only if the licence allows it. No photos are copied from Google Maps, Facebook or Instagram. No photos of people.
- **Venue websites and social pages** are read to confirm facts such as opening hours and price level. Record the fact and the source. Do not copy text, menus or photos.

**Source check table.** Mai checked the licence and terms of the OpenStreetMap and Google Maps sources on 14 Nov 2026. Venue websites and social pages differ from site to site, so the collector checks each one and writes the date in `source_note`.

| Source | What is taken | Licence or terms | Allowed to use | Checked by, date |
|---|---|---|---|---|
| Team visits and the team's own photos | All fields, photos | Own observation | Yes | Not applicable (own work) |
| OpenStreetMap data | Map data, venue locations | ODbL 1.0, credit "© OpenStreetMap contributors" | Yes, with attribution | Mai, 14 Nov 2026 |
| OpenStreetMap tile server | Map tiles | OSM Tile Usage Policy: attribution, Referer, no bulk download | Yes, light use only | Mai, 14 Nov 2026 |
| Google Maps and Google Places | Names, hours, menus, photos, reviews | Google Maps Platform Terms: no scraping, export or caching outside the service | **No** | Mai, 14 Nov 2026 |
| Venue official websites | Opening hours, price level, contact | Differs per site | Unknown, check each site; record facts only | Collector, per site |
| Facebook and Instagram pages | Reading and cross-checking only | Platform terms | Unknown; reading only, no copying of posts or photos | Collector, per site |
| Spotted user crowd reports | Crowd level and time | Submitted through our own app | Yes | Not applicable (own app) |

---

## 8. Collection process

- **Who visits:** the five team members share the venues in the one chosen study area (OQ-8 in `requirements.md`), about 4 to 8 venues each. Visits are in person.
- **Photos:** ask before photographing inside a venue. No photos of people.
- **Data entry:** in a shared spreadsheet with three tabs: `venues` (one row per venue, with `<group>_label`, `<group>_source` and `<group>_updated_at` columns for each group, plus `collected_by`), `opening_hours` (one row per venue per weekday) and `photos`.
- **Review:** every row is checked by a team member who did not collect it. Mai checks labels and source notes against Section 2. Nada checks field names and ranges before the import into the database.
- **Re-check:** values older than a date set by the team are re-checked before the final testing.
