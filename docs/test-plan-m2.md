# Spotted: Milestone 2 Manual Test Plan

**Project:** Spotted (Human Computer Interaction, Alexandria University)
**Scope:** every requirement planned for Milestone 2, plus the non-functional checks that apply now.
**Status:** partly run. T-05, T-35, T-36 and T-37 were checked on 20 Nov 2026 in a Linux test environment (details in `test-run-2026-11-20.md`). Every other Result cell is empty because it needs a browser on the running app.

---

## 1. Before you start

- Pull the latest `main` and use a **fresh clone** for the final run (follows the README only).
- PostgreSQL running, `npm run db:setup` done, backend on `http://localhost:4000/api`.
- `frontend/.env` has `VITE_USE_MOCKS=false`. Frontend on `http://localhost:5173`.
- Browser: Chrome (latest) with the developer console open. Repeat key tests in one second browser (Firefox or Edge).
- Development login: `dev@spotted.example` / `SpottedDev#2026`.
- Test data: the 8 fictional seed venues (IDs 1 to 8).
- Mark each test **Pass**, **Fail** or **Blocked**. Any console error is a Fail.

**Result key:** P = Pass, F = Fail, B = Blocked. Record every Fail in the defect log (section 9).

---

## 2. Map and list

| ID | Requirement | Steps | Expected result | Result | Date | Tester |
|---|---|---|---|---|---|---|
| T-01 | FR-1 | 1. Open Explore.<br>2. Pan and zoom the map. | Map shows 8 pins on Alexandria. Pan and zoom work. No console errors. | | | |
| T-02 | FR-2a | 1. Click a map pin. | The matching list card is highlighted and scrolled into view. | | | |
| T-03 | FR-2b | 1. Click a list card. | The matching pin is highlighted on the map. | | | |
| T-04 | FR-2c | 1. Apply any filter or search. | Map pins and list cards change together and show the same venues. | | | |
| T-05 | Acceptance 1 | 1. Load Explore with `VITE_USE_MOCKS=false`. | Venues come from PostgreSQL. The Network tab shows requests to `/api/venues`. | F | 20 Nov 2026 | Claude, in a Linux test environment (see `test-run-2026-11-20.md`) |

## 3. Search and filters

| ID | Requirement | Steps | Expected result | Result | Date | Tester |
|---|---|---|---|---|---|---|
| T-06 | FR-3 | 1. Type part of a venue name.<br>2. Type a category word.<br>3. Type a word from a description. | Results match name, category or description each time. | | | |
| T-07 | FR-3 | 1. Search for text that matches nothing. | A clear empty state appears with a way to clear filters. No blank screen. | | | |
| T-08 | FR-4 | 1. Select one category.<br>2. Select a second category. | One category shows only that category. Two categories show venues from either (match any). | | | |
| T-09 | FR-5 | 1. Select price level 2. | Only venues with price level 2 appear. Venue 6 (price unavailable) is not shown as a price match. | | | |
| T-10 | FR-6 | 1. Set a maximum distance from a point. | Only venues within that distance appear. Distance shows as "850 m" under 1 km, otherwise "1.2 km". | | | |
| T-11 | FR-7 | 1. Turn on "Open now". | Venue 7 (hours unavailable) is left out. A notice says how many places were left out and why. | | | |
| T-12 | FR-7 | 1. Open venue 8 (closes 01:00).<br>2. Check "open now" around midnight if possible. | Hours past midnight are handled by the next-day rule. Mark **Blocked** if the time of day does not allow the check. | | | |
| T-13 | FR-8 | 1. Tick Wi-Fi.<br>2. Also tick Power outlets. | Only venues with **all** selected amenities appear. | | | |
| T-14 | FR-9 | 1. Apply three filters.<br>2. Remove one chip.<br>3. Use "Clear all". | One chip removes one filter. "Clear all" removes all. Map and list update each time. | | | |
| T-15 | Checklist 10.1 | 1. Apply filters.<br>2. Copy the URL, open it in a new tab.<br>3. Reload. | Filters are kept in the URL and survive a reload. | | | |
| T-16 | FR-21 | 1. Sort by distance, price, then name. | Order changes correctly each time. | | | |
| T-17 | NFR-3 | 1. Change a filter and time the update. | List and map update in under 1 second. Map is usable in under 3 seconds after page load. | | | |

## 4. Place profile

Run T-18 once for **each** of the 8 seeded venues and record each result separately (T-18a to T-18h).

| ID | Requirement | Steps | Expected result | Result | Date | Tester |
|---|---|---|---|---|---|---|
| T-18 | FR-10, Acceptance 4 | 1. Open `/place/<id>`. | Page loads with no crash and no console error. | | | |
| T-19 | FR-11 | 1. On any venue, check address, opening hours, prices, amenities, contact, photos and crowd. | Every group shows a data-quality label and an update time where relevant. | | | |
| T-20 | FR-12 | 1. Open venue 4 (contact), 5 (photos), 6 (price), 7 (hours). | The missing group shows "Not available" with its badge. Nothing is hidden or guessed. | | | |
| T-21 | FR-20 | 1. Find any simulated data. | It is labelled "Simulated". | | | |
| T-22 | Plan 10.2 | 1. Open venue 7. | Shows "Can't tell if it is open". Never shows "Closed". | | | |
| T-23 | Plan 5 | 1. Open venue 8. | Closing time 01:00 is shown with the next-day rule. Today is highlighted in the hours table. | | | |
| T-24 | Plan 5 | 1. Open a venue with a crowd report older than 120 minutes.<br>2. Open a venue with no crowd report. | The old report shows its age and an "Out of date" tag, never "live". Missing report shows "Not available". | | | |
| T-25 | FE-7 | 1. Open a venue with no photos. | A local placeholder image appears. | | | |
| T-26 | FE-7 | 1. Apply filters on Explore.<br>2. Open a place.<br>3. Click "Back to results". | You return to Explore with the same filters. | | | |
| T-27 | FE-7 | 1. Open `/place/9999`.<br>2. Open `/abc`. | Each shows a clear page-not-found or not-found state with a way back. No crash. | | | |
| T-28 | NFR-4 | 1. Review every venue page. | No factual data appears without a label. | | | |

## 5. Account

| ID | Requirement | Steps | Expected result | Result | Date | Tester |
|---|---|---|---|---|---|---|
| T-29 | FR-15 | 1. Register a new account. | You are logged in at once. Your name shows in the header. | | | |
| T-30 | FR-15 | 1. Reload the page. | You stay logged in. | | | |
| T-31 | FR-15 | 1. Log out. | Header returns to the logged-out state. | | | |
| T-32 | FR-15 | 1. Log in with the development user. | Login works. Your name shows in the header. | | | |
| T-33 | FR-15 | 1. Log in with a wrong password.<br>2. Register with an email already used.<br>3. Submit empty fields. | Each case shows a clear error message next to the problem. No crash. | | | |
| T-34 | Plan 10.1 | 1. Log out.<br>2. Open `/saved`. | You are redirected to Login. | | | |
| T-35 | NFR-5 | 1. Run `git ls-files \| grep -E "\.env$"`.<br>2. Check the database. | No `.env` file is tracked. Passwords in the database are hashed. | P | 20 Nov 2026 | Claude, in a Linux test environment (see `test-run-2026-11-20.md`) |

## 6. Build and fresh install

| ID | Requirement | Steps | Expected result | Result | Date | Tester |
|---|---|---|---|---|---|---|
| T-36 | Acceptance 6 | 1. `cd backend && npm run typecheck && npm test`. | Typecheck passes. All tests pass (29 core tests plus the new ones). | F | 20 Nov 2026 | Claude, in a Linux test environment (see `test-run-2026-11-20.md`) |
| T-37 | Acceptance 6 | 1. `cd frontend && npm run lint && npm run build`. | Lint and build pass. | F | 20 Nov 2026 | Claude, in a Linux test environment (see `test-run-2026-11-20.md`) |
| T-38 | NFR-6 | 1. Fresh clone.<br>2. Follow only the README.<br>3. Time it. | The app runs in under 15 minutes. | | | |

---

## 7. Accessibility checks (NFR-1)

Run on **Explore**, **Place profile** and **Login**.

| ID | Check | How | Expected result | Explore | Place | Login |
|---|---|---|---|---|---|---|
| A-01 | Automated scan | Lighthouse or axe DevTools | No critical or serious issues. Record the score. | | | |
| A-02 | Contrast | axe or a contrast checker on text, badges, buttons | At least 4.5:1 for normal text | | | |
| A-03 | Touch targets | Inspect buttons, chips, pins, links | At least 44 x 44 px | | | |
| A-04 | Keyboard only | Use Tab, Shift+Tab, Enter, Space, Escape | Every action works without a mouse. Order is logical. No keyboard trap. | | | |
| A-05 | Focus outline | Tab through the page | A visible focus outline on every control | | | |
| A-06 | Labels | Check every input | Every input has a visible label | | | |
| A-07 | Badge meaning | Look at each badge in greyscale | Meaning is clear from icon and text, not colour alone | | | |
| A-08 | Screen reader | Quick pass with NVDA or VoiceOver | Loading, empty and error messages are announced. Mark **Not tested** if no tool is available. | | | |
| A-09 | Reduced motion | Turn on "reduce motion" in the system | Loading shimmer and spinners stop moving | | | |

## 8. Responsiveness and map credit (NFR-2, NFR-7)

Check Explore, Place profile and Login at each width. Mark P or F.

| Width | Explore | Place profile | Login | No sideways scroll | Notes |
|---|---|---|---|---|---|
| 360 px (phone) | | | | | |
| 768 px (tablet) | | | | | |
| 1280 px (laptop) | | | | | |
| 1920 px (large screen) | | | | | |

- [ ] The OpenStreetMap credit is visible at the bottom right at all four widths.

---

## 9. Defect log

| # | Test ID | Description | Severity (Must / Should / Could) | Owner | Status | Retest date |
|---|---|---|---|---|---|---|
| D-01 | | | | | | |

**Rule:** every **Must** defect is fixed, or has a named owner, before the Milestone 2 demo.

## 10. Summary (fill in after the run)

- Tests run: ___ of 38 manual tests, ___ of 9 accessibility checks
- Passed: ___  Failed: ___  Blocked: ___
- Open Must defects: ___
- Date of full run: ___  Tester(s): ___
- Date of retest after fixes: ___

## 11. Not in this plan

Compare page, saved pages, crowd report dialog and the user test belong to Milestone 3.
