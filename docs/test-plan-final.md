# Spotted: Final Test Plan (Milestone 3)

**Project:** Spotted (Human Computer Interaction, Alexandria University)
**Scope:** all requirements, on the deployed site. Builds on `test-plan-m2.md`, which stays as the Milestone 2 record.
**Status:** not run. Run 1 after the feature freeze (14 Dec 2026), run 2 after the code freeze (17 Dec 2026).

---

## 1. Before you start

- Test the deployed staging or production site in Chrome with the console open. Repeat key tests in Firefox and on a phone.
- Tests that need fictional venues or the development user (T-01, T-12, T-20, T-22, T-23, T-32) run on the **development or test** database only. Never add fictional venues to production.
- Do not submit invented crowd reports on the public site. Use the test copy for crowd tests.
- Record each run as **P**, **F** or **B** (blocked), with date, tester and browser. Any console error is a fail.

---

## 2. Map and list

| ID | Requirement | Steps | Expected result | M2 | Run 1 | Run 2 | Notes |
|---|---|---|---|---|---|---|---|
| T-01 | FR-1 | 1. Open Explore.<br>2. Pan and zoom the map. | Map shows one pin for each venue in the database. Pan and zoom work. No console errors. | P |  |  |  |
| T-02 | FR-2a | 1. Click a map pin. | The matching list card is highlighted and scrolled into view. | P |  |  |  |
| T-03 | FR-2b | 1. Click a list card. | The matching pin is highlighted on the map. | P |  |  |  |
| T-04 | FR-2c | 1. Apply any filter or search. | Map pins and list cards change together and show the same venues. | P |  |  |  |
| T-05 | Acceptance 1 | 1. Load Explore with `VITE_USE_MOCKS=false`. | Venues come from PostgreSQL. The Network tab shows requests to `/api/venues`. | P |  |  |  |

## 3. Search and filters

| ID | Requirement | Steps | Expected result | M2 | Run 1 | Run 2 | Notes |
|---|---|---|---|---|---|---|---|
| T-06 | FR-3 | 1. Type part of a venue name.<br>2. Type a category word.<br>3. Type a word from a description. | Results match name, category or description each time. | F |  |  |  |
| T-07 | FR-3 | 1. Search for text that matches nothing. | A clear empty state appears with a way to clear filters. No blank screen. | P |  |  |  |
| T-08 | FR-4 | 1. Select one category.<br>2. Select a second category. | One category shows only that category. Two categories show venues from either (match any). | F |  |  |  |
| T-09 | FR-5 | 1. Select price level 2. | Only venues with price level 2 appear. Venue 6 (price unavailable) is not shown as a price match. | F |  |  |  |
| T-10 | FR-6 | 1. Set a maximum distance from a point. | Only venues within that distance appear. Distance shows as "850 m" under 1 km, otherwise "1.2 km". | F |  |  |  |
| T-11 | FR-7 | 1. Turn on "Open now". | Venue 7 (hours unavailable) is left out. A notice says how many places were left out and why. | F |  |  |  |
| T-12 | FR-7 | 1. Open venue 8 (closes 01:00).<br>2. Check "open now" around midnight if possible. | Hours past midnight are handled by the next-day rule. Mark **Blocked** if the time of day does not allow the check. | P |  |  |  |
| T-13 | FR-8 | 1. Tick Wi-Fi.<br>2. Also tick Power outlets. | Only venues with **all** selected amenities appear. | F |  |  |  |
| T-14 | FR-9 | 1. Apply three filters.<br>2. Remove one chip.<br>3. Use "Clear all". | One chip removes one filter. "Clear all" removes all. Map and list update each time. | F |  |  |  |
| T-15 | Checklist 10.1 | 1. Apply filters.<br>2. Copy the URL, open it in a new tab.<br>3. Reload. | Filters are kept in the URL and survive a reload. | F |  |  |  |
| T-16 | FR-21 | 1. Sort by distance, price, then name. | Order changes correctly each time. | F |  |  |  |
| T-17 | NFR-3 | 1. Change a filter and time the update. | List and map update in under 1 second. Map is usable in under 3 seconds after page load. | P |  |  |  |

## 4. Place profile

Run T-18 once for **each** of the 8 seeded venues and record each result separately (T-18a to T-18h).

| ID | Requirement | Steps | Expected result | M2 | Run 1 | Run 2 | Notes |
|---|---|---|---|---|---|---|---|
| T-18 | FR-10, Acceptance 4 | 1. Open `/place/<id>`. | Page loads with no crash and no console error. | P |  |  |  |
| T-19 | FR-11 | 1. On any venue, check address, opening hours, prices, amenities, contact, photos and crowd. | Every group shows a data-quality label and an update time where relevant. | P |  |  |  |
| T-20 | FR-12 | 1. Open venue 4 (contact), 5 (photos), 6 (price), 7 (hours). | The missing group shows "Not available" with its badge. Nothing is hidden or guessed. | P |  |  |  |
| T-21 | FR-20 | 1. Find any simulated data. | It is labelled "Simulated". | P |  |  |  |
| T-22 | Plan 10.2 | 1. Open venue 7. | Shows "Can't tell if it is open". Never shows "Closed". | P |  |  |  |
| T-23 | Plan 5 | 1. Open venue 8. | Closing time 01:00 is shown with the next-day rule. Today is highlighted in the hours table. | P |  |  |  |
| T-24 | Plan 5 | 1. Open a venue with a crowd report older than 120 minutes.<br>2. Open a venue with no crowd report. | The old report shows its age and an "Out of date" tag, never "live". Missing report shows "Not available". | P |  |  |  |
| T-25 | FE-7 | 1. Open a venue with no photos. | A local placeholder image appears. | P |  |  |  |
| T-26 | FE-7 | 1. Apply filters on Explore.<br>2. Open a place.<br>3. Click "Back to results". | You return to Explore with the same filters. | F |  |  |  |
| T-27 | FE-7 | 1. Open `/place/9999`.<br>2. Open `/abc`. | Each shows a clear page-not-found or not-found state with a way back. No crash. | P |  |  |  |
| T-28 | NFR-4 | 1. Review every venue page. | No factual data appears without a label. | P |  |  |  |

## 5. Account

| ID | Requirement | Steps | Expected result | M2 | Run 1 | Run 2 | Notes |
|---|---|---|---|---|---|---|---|
| T-29 | FR-15 | 1. Register a new account. | You are logged in at once. Your name shows in the header. | P |  |  |  |
| T-30 | FR-15 | 1. Reload the page. | You stay logged in. | P |  |  |  |
| T-31 | FR-15 | 1. Log out. | Header returns to the logged-out state. | P |  |  |  |
| T-32 | FR-15 | 1. Log in with the development user. | Login works. Your name shows in the header. | P |  |  |  |
| T-33 | FR-15 | 1. Log in with a wrong password.<br>2. Register with an email already used.<br>3. Submit empty fields. | Each case shows a clear error message next to the problem. No crash. | P |  |  |  |
| T-34 | Plan 10.1 | 1. Log out.<br>2. Open `/saved`. | You are redirected to Login. | F |  |  |  |
| T-35 | NFR-5 | 1. Run `git ls-files \| grep -E "\.env$"`.<br>2. Check the database. | No `.env` file is tracked. Passwords in the database are hashed. | P |  |  |  |

## 6. Build and fresh install

| ID | Requirement | Steps | Expected result | M2 | Run 1 | Run 2 | Notes |
|---|---|---|---|---|---|---|---|
| T-36 | Acceptance 6 | 1. `cd backend && npm run typecheck && npm test`. | Typecheck passes. All tests pass (115 of 115 at the end of Milestone 2, plus the new ones). | F |  |  |  |
| T-37 | Acceptance 6 | 1. `cd frontend && npm run lint && npm run build`. | Lint and build pass. | F |  |  |  |
| T-38 | NFR-6 | 1. Fresh clone.<br>2. Follow only the README.<br>3. Time it. | The app runs in under 15 minutes. |  |  |  |  |

## 6a. Milestone 3 features and deployment

| ID | Requirement | Steps | Expected result | M2 | Run 1 | Run 2 | Notes |
|---|---|---|---|---|---|---|---|
| T-39 | FR-13a | Add 2, then 3 venues to a comparison and open it. | Comparison opens with those venues. | - | | | |
| T-40 | FR-13b | Try to add a 4th venue. Then try to compare only 1. | Both are blocked with a message that says why. | - | | | |
| T-41 | FR-14 | Compare 3 venues, one with a missing value. | Same rows for all, one venue per column, labels kept, "Not available" shown. | - | | | |
| T-42 | FR-16 | Save a venue, reload, open Saved. Remove it, then press Undo. | It is listed, removed, then restored. | - | | | |
| T-43 | FR-17 | Save a comparison, reopen it from Saved, then delete it. | Same venues with current data. Delete asks for confirmation. | - | | | |
| T-44 | FR-16 | Log out and open Saved. | The user is sent to Login. | - | | | |
| T-45 | FR-18, FR-19a | Send a crowd report while logged in. | Shown as User-reported with its report time. | - | | | |
| T-46 | Rate limit | Send a second report for the same venue within 10 minutes. | Refused with a clear message. | - | | | |
| T-47 | FR-19b | View a report older than 120 minutes. | Marked "Out of date", never "live" or "current". | - | | | |
| T-48 | Rate limit | Make 11 failed logins within 15 minutes. | Status 429 and a clear message. | - | | | |
| T-49 | Deployment | Open the public address and reload a /place/<id> page. | HTTPS, real venues only, page loads. | - | | | |
| T-50 | Deployment | Register, then reload. | Still logged in. | - | | | |
| T-51 | NFR-4, NFR-5 | Look for development shortcuts and invented content. | No development account button, development user, fake testimonial or mock data. | - | | | |
| T-52 | NFR-4 | Search Explore and place pages for "live" and "verified". | Used only where the data really is. | - | | | |

---

## 7. Accessibility checks (NFR-1)

Run on Explore, Place profile, Compare, Saved and Login. Write P or F per page.

| ID | Check | Expected result | Explore | Place | Compare | Saved | Login |
|---|---|---|---|---|---|---|---|
| A-01 | Lighthouse (mobile) | Accessibility 90 or more | | | | | |
| A-02 | Contrast | At least 4.5:1, light and dark mode | | | | | |
| A-03 | Touch targets | At least 44 x 44 px | | | | | |
| A-04 | Keyboard only | Every action works, logical order, no trap | | | | | |
| A-05 | Focus outline | Visible on every control | | | | | |
| A-06 | Labels | Every input has a visible label | | | | | |
| A-07 | Badge meaning | Clear in greyscale | | | | | |
| A-08 | Screen reader | Loading, empty and error messages announced | | | | | |
| A-09 | Reduced motion | Animations stop | | | | | |

## 8. Responsiveness and map credit (NFR-2, NFR-7)

No sideways scrolling, and the map credit visible.

| Width | Explore | Place profile | Compare | Saved | Login | Credit visible |
|---|---|---|---|---|---|---|
| 360 px | | | | | | |
| 390 px | | | | | | |
| 768 px | | | | | | |
| 1280 px | | | | | | |
| 1920 px | | | | | | |

## 9. Performance (production build)

| Measure | Target | Run 1 | Run 2 |
|---|---|---|---|
| Lighthouse performance, Explore (mobile) | 85 or more | | |
| Lighthouse performance, Place profile (mobile) | 85 or more | | |
| Largest contentful paint and time to interactive | Under 3 s | | |
| Venue list response time | Record it | | |
| Filter update (NFR-3a) | Under 1 s | | |

## 10. Defect log

Carried over from Milestone 2. Re-check each one before changing its status.

| # | Test ID | Description | Severity (Must / Should / Could) | Owner | Status | Retest date |
|---|---|---|---|---|---|---|
| D-01 | T-08 | Explore allows only one category at a time. Requirement FR-4 asks for several categories with "match any". | Must | Shahd | Re-check | |
| D-02 | T-06 | Search matches the name and category but not the description. Requirement FR-3 asks for all three. | Should | Shahd | Re-check | |
| D-03 | T-09, T-10, T-11, T-13 to T-16 | The Explore page does not use the new filter components (`FilterPanel`, `useVenueFilters`). Missing: one price level, distance, the open-now notice, amenities, filter chips and Clear all, filters in the address, sorting. Requirements FR-5 to FR-9 and FR-21. | Must | Shahd | Re-check | |
| D-04 | T-26 | Back to results returns to Explore without the filters (Explore does not send the previous address, and the filters are not in the address). | Should | Shahd | Re-check | |
| D-05 | Found when starting the app | `AuthProvider` is not used in `main.tsx`, so the app shows a white screen (`useAuth must be used inside <AuthProvider>`). | Must | Shahd or Nesma | Re-check | |
| D-06 | T-36 | The backend on `main` does not compile (imports a missing `authRouter` and `routes/savedplaces&comparisons`) and has no `test` script. The `backend` branch passes 115 of 115 tests. | Must | Nada | Re-check | |
| D-07 | T-37 | `npm run lint` fails with 13 errors in 5 files. | Must | Shahd | Re-check | |
| D-08 | T-34 | Opening /saved while logged out shows a white screen. The Saved page does not check the login and should send the user to Login. | Must | Shahd | Re-check | |
| D-09 | A-02 | Low contrast on Explore and on the place page. Lighthouse lists the small grey headings and labels (`text-slate-400` on white) and the "No verified photos submitted yet" box. Login passes. Likely fix: use `text-slate-500` or darker. | Should | Shahd | Re-check | |
| D-10 | A-06 | The Explore search field has a placeholder only and no visible label. Fix: add a visible label, or at least `aria-label`. | Should | Shahd | Re-check | |
| D-11 | A-09 | Loading animation still runs when the system "reduce motion" setting is on. Fix: add `motion-reduce:animate-none` to elements that use `animate-spin` or `animate-pulse`. | Should | Shahd | Re-check | |
| D-12 | A-03 | Touch targets smaller than 44 x 44 px on Explore, Place and Login (header links, filter buttons, card buttons and links, badge buttons, contact links, language button; map pins and zoom buttons from Leaflet). Likely fix: `min-h-11 min-w-11` or more padding. | Should | Shahd | Re-check | |
| D-13 | Section 8 (360 px) | At 360 px the page is 516 px wide on Explore, Place and Login, so it does not fit the screen. The header (logo, Explore, Compare, Saved, sign in, create account) does not wrap or collapse, and the Saved link is cut off. Requirement NFR-2 (360 to 1920 px, no sideways scroll). | Should | Shahd | Re-check | |

**Rule:** every Must defect is fixed, or has a named owner, before the user test.
