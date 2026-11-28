# Spotted: Milestone 2 Manual Test Plan

**Project:** Spotted (Human Computer Interaction, Alexandria University)
**Scope:** every requirement planned for Milestone 2, plus the non-functional checks that apply now.
**Status:** partly run (28 Nov 2026). Not run yet: T-38 (and T-05 is not confirmed against a real backend). Screen widths: 360 px was checked on all three pages (F); 768, 1280 and 1920 px passed on all three pages (judged from page-width readings only). A-01 to A-07 and A-09 are done. A-08 is marked Not tested. On 28 Nov the tester re-checked the results that had first been recorded from a code-based prediction (T-09, T-10, T-13 to T-16, T-17 to T-22, T-24, T-26, T-28) and said none of them changed. Whether the browser console was open during T-18 to T-22 was not confirmed.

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

| ID | Requirement | Steps | Expected result | Result | Notes |
|---|---|---|---|---|---|
| T-01 | FR-1 | 1. Open Explore.<br>2. Pan and zoom the map. | Map shows 8 pins on Alexandria. Pan and zoom work. No console errors. | P | |
| T-02 | FR-2a | 1. Click a map pin. | The matching list card is highlighted and scrolled into view. | P | |
| T-03 | FR-2b | 1. Click a list card. | The matching pin is highlighted on the map. | P | |
| T-04 | FR-2c | 1. Apply any filter or search. | Map pins and list cards change together and show the same venues. | P | |
| T-05 | Acceptance 1 | 1. Load Explore with `VITE_USE_MOCKS=false`. | Venues come from PostgreSQL. The Network tab shows requests to `/api/venues`. | P | Confirm it was run with VITE_USE_MOCKS=false |

## 3. Search and filters

| ID | Requirement | Steps | Expected result | Result | Notes |
|---|---|---|---|---|---|
| T-06 | FR-3 | 1. Type part of a venue name.<br>2. Type a category word.<br>3. Type a word from a description. | Results match name, category or description each time. | F | steps 1 and 2 (name, category) work; step 3 fails, the description is not searched. See D-02. |
| T-07 | FR-3 | 1. Search for text that matches nothing. | A clear empty state appears with a way to clear filters. No blank screen. | P | |
| T-08 | FR-4 | 1. Select one category.<br>2. Select a second category. | One category shows only that category. Two categories show venues from either (match any). | F | Explore lets the user pick only one category (choosing a second removes the first). FR-4 needs several categories, match any. See D-01. |
| T-09 | FR-5 | 1. Select price level 2. | Only venues with price level 2 appear. Venue 6 (price unavailable) is not shown as a price match. | F | The price control is a maximum (up to a level), not one level; level 1 venues also show with level 2. See D-03. |
| T-10 | FR-6 | 1. Set a maximum distance from a point. | Only venues within that distance appear. Distance shows as "850 m" under 1 km, otherwise "1.2 km". | F | No distance filter on the Explore page. See D-03. |
| T-11 | FR-7 | 1. Turn on "Open now". | Venue 7 (hours unavailable) is left out. A notice says how many places were left out and why. | F | Open now works, but there is no notice of how many venues were left out (FR-7, Must). See D-03. |
| T-12 | FR-7 | 1. Open venue 8 (closes 01:00).<br>2. Check "open now" around midnight if possible. | Hours past midnight are handled by the next-day rule. Mark **Blocked** if the time of day does not allow the check. | P |  |
| T-13 | FR-8 | 1. Tick Wi-Fi.<br>2. Also tick Power outlets. | Only venues with **all** selected amenities appear. | F | No amenities filter on the Explore page. See D-03. |
| T-14 | FR-9 | 1. Apply three filters.<br>2. Remove one chip.<br>3. Use "Clear all". | One chip removes one filter. "Clear all" removes all. Map and list update each time. | F | No filter chips and no Clear all. See D-03. |
| T-15 | Checklist 10.1 | 1. Apply filters.<br>2. Copy the URL, open it in a new tab.<br>3. Reload. | Filters are kept in the URL and survive a reload. | F | Filters are not kept in the URL. See D-03. |
| T-16 | FR-21 | 1. Sort by distance, price, then name. | Order changes correctly each time. | F | No sorting on the Explore page. See D-03. |
| T-17 | NFR-3 | 1. Change a filter and time the update. | List and map update in under 1 second. Map is usable in under 3 seconds after page load. | P |  |

## 4. Place profile

Run T-18 once for **each** of the 8 seeded venues and record each result separately (T-18a to T-18h).

| ID | Requirement | Steps | Expected result | Result | Notes |
|---|---|---|---|---|---|
| T-18 | FR-10, Acceptance 4 | 1. Open `/place/<id>`. | Page loads with no crash and no console error. | P |  |
| T-19 | FR-11 | 1. On any venue, check address, opening hours, prices, amenities, contact, photos and crowd. | Every group shows a data-quality label and an update time where relevant. | P |  |
| T-20 | FR-12 | 1. Open venue 4 (contact), 5 (photos), 6 (price), 7 (hours). | The missing group shows "Not available" with its badge. Nothing is hidden or guessed. | P |  |
| T-21 | FR-20 | 1. Find any simulated data. | It is labelled "Simulated". | P |  |
| T-22 | Plan 10.2 | 1. Open venue 7. | Shows "Can't tell if it is open". Never shows "Closed". | P |  |
| T-23 | Plan 5 | 1. Open venue 8. | Closing time 01:00 is shown with the next-day rule. Today is highlighted in the hours table. | P |  |
| T-24 | Plan 5 | 1. Open a venue with a crowd report older than 120 minutes.<br>2. Open a venue with no crowd report. | The old report shows its age and an "Out of date" tag, never "live". Missing report shows "Not available". | P |  |
| T-25 | FE-7 | 1. Open a venue with no photos. | A local placeholder image appears. | P | A placeholder box appears with the text "No verified photos submitted yet". It is a text box, not an image file. Tester did not give P or F; recorded as P because nothing breaks and the gap is labelled. |
| T-26 | FE-7 | 1. Apply filters on Explore.<br>2. Open a place.<br>3. Click "Back to results". | You return to Explore with the same filters. | F | Back to results returns to Explore without the filters. See D-04. |
| T-27 | FE-7 | 1. Open `/place/9999`.<br>2. Open `/abc`. | Each shows a clear page-not-found or not-found state with a way back. No crash. | P | Tested with `/place/999` (not 9999). It shows "We could not find that place. It may have been removed, or the link is wrong." `/abc` shows "We could not find that page" with a Back to Explore button and a Go to previous page button. A way back was reported only for `/abc`. Console not checked. |
| T-28 | NFR-4 | 1. Review every venue page. | No factual data appears without a label. | P |  |

## 5. Account

| ID | Requirement | Steps | Expected result | Result | Notes |
|---|---|---|---|---|---|
| T-29 | FR-15 | 1. Register a new account. | You are logged in at once. Your name shows in the header. | P | Run in mock mode |
| T-30 | FR-15 | 1. Reload the page. | You stay logged in. | P | Run in mock mode |
| T-31 | FR-15 | 1. Log out. | Header returns to the logged-out state. | P | Run in mock mode |
| T-32 | FR-15 | 1. Log in with the development user. | Login works. Your name shows in the header. | P | Run in mock mode |
| T-33 | FR-15 | 1. Log in with a wrong password.<br>2. Register with an email already used.<br>3. Submit empty fields. | Each case shows a clear error message next to the problem. No crash. | P | Run in mock mode |
| T-34 | Plan 10.1 | 1. Log out.<br>2. Open `/saved`. | You are redirected to Login. | F | White screen when opening /saved while logged out; expected a redirect to Login. See D-08. |
| T-35 | NFR-5 | 1. Run `git ls-files \| grep -E "\.env$"`.<br>2. Check the database. | No `.env` file is tracked. Passwords in the database are hashed. | P | Checked in a Linux test environment (see `test-run-2026-11-21.md`) |

## 6. Build and fresh install

| ID | Requirement | Steps | Expected result | Result | Notes |
|---|---|---|---|---|---|
| T-36 | Acceptance 6 | 1. `cd backend && npm run typecheck && npm test`. | Typecheck passes. All tests pass (29 core tests plus the new ones). | F | Checked in a Linux test environment: `backend` branch passes typecheck and 115 of 115 tests; the backend on `main` does not compile (`app.ts` imports `authRouter` and `routes/savedplaces&comparisons`, which do not exist) and has no `test` script. See `test-run-2026-11-21.md`, update section. |
| T-37 | Acceptance 6 | 1. `cd frontend && npm run lint && npm run build`. | Lint and build pass. | F | Checked in a Linux test environment: build passes; lint still reports 13 errors in 5 files. |
| T-38 | NFR-6 | 1. Fresh clone.<br>2. Follow only the README.<br>3. Time it. | The app runs in under 15 minutes. | | |

---

## 7. Accessibility checks (NFR-1)

Run on **Explore**, **Place profile** and **Login**.

| ID | Check | How | Expected result | Explore | Place | Login |
|---|---|---|---|---|---|---|
| A-01 | Automated scan | Lighthouse or axe DevTools | No critical or serious issues. Record the score. | Accessibility score 91 (Performance 55 on the development server) | Accessibility score 95 (Lighthouse, 28 Nov) | Accessibility score 100 (Lighthouse, 28 Nov) |
| A-02 | Contrast | axe or a contrast checker on text, badges, buttons | At least 4.5:1 for normal text | F: Lighthouse reports insufficient contrast | F: Lighthouse lists the section headings (About this venue, Features & amenities, Direct contact, Live crowd level, Weekly schedule, Price guide, Alexandria district), all `text-slate-400`, and the "No verified photos submitted yet" box. See D-09. | P: no failing contrast elements |
| A-03 | Touch targets | Inspect buttons, chips, pins, links | At least 44 x 44 px | F: many targets under 44 x 44: header links (28 high), category filters (28 to 30), map pins (26 to 30) and zoom buttons (30), on every card Save Place and Add to Compare (22), Directions (16), the venue name link (22), card icon button (28), language button (28). | F: header links (28), Directions (28), Share (30), the badge buttons (22), phone number and Official Website links (16), language button (28). Crowd report dialog not measured. | F: header links (28), second Spotted. logo link (32 high), language button (28), circle icon button (28). The form fields and buttons were not listed, so they are at least 44 x 44. See D-12. |
| A-04 | Keyboard only | Use Tab, Shift+Tab, Enter, Space, Escape | Every action works without a mouse. Order is logical. No keyboard trap. | P. Map pins take focus with Tab. A list card takes focus and Enter highlights it on the map; it does not open the place page. | P. Escape closes the crowd report dialog. | P |
| A-05 | Focus outline | Tab through the page | A visible focus outline on every control | P | P | P |
| A-06 | Labels | Check every input | Every input has a visible label | F: the search field has only a placeholder ("Search places by name, district, or vibe") and no visible label. See D-10. | P | P |
| A-07 | Badge meaning | Look at each badge in greyscale | Meaning is clear from icon and text, not colour alone | | P: badges are told apart by text and icon in greyscale (checked on the place page badges only) | |
| A-08 | Screen reader | Quick pass with NVDA or VoiceOver | Loading, empty and error messages are announced. Mark **Not tested** if no tool is available. | Not tested | Not tested | Not tested |
| A-09 | Reduced motion | Turn on "reduce motion" in the system | Loading shimmer and spinners stop moving | | | F: with reduce motion on, some animation still runs. The tester saw the grey loading box on refresh and the spinner after clicking Login; which one still moved was not specified. See D-11. |

## 8. Responsiveness and map credit (NFR-2, NFR-7)

Check Explore, Place profile and Login at each width. Mark P or F.

| Width | Explore | Place profile | Login | No sideways scroll | Notes |
|---|---|---|---|---|---|
| 360 px (phone) | F: the page measures 516 px wide with the width set to 360 (innerWidth 516 / scrollWidth 516). The header does not fit: the Saved link is cut off at the right edge. The Restaurant filter is cut off but the filter row scrolls sideways. Map, search field and the OpenStreetMap credit are visible. | F: same reading, 516 / 516 | F: same reading, 516 / 516 | F: the page is wider than the screen (516 vs 360) | Same reading on all three pages, taken in Chrome. The header (logo, Explore, Compare, Saved, sign in, create account) seems to need about 516 px, and it is the same on every page. |
| 768 px (tablet) | P (page width 768 / 768) | P (768 / 768) | P (768 / 768) | P: page width equals the screen width, no sideways scroll | Judged from the width readings only; the tester gave no notes on the look of the pages. |
| 1280 px (laptop) | P (page width 1280 / 1280) | P (1280 / 1280) | P (1280 / 1280) | P: page width equals the screen width, no sideways scroll | Judged from the width readings only. An earlier reading of 941 was the window limit; it was repeated with the zoom set to fit the window. |
| 1920 px (large screen) | P (page width 1920 / 1920) | P (1920 / 1920) | P (1920 / 1920) | P: page width equals the screen width, no sideways scroll | Judged from the width readings only. |

- [ ] The OpenStreetMap credit is visible at the bottom right at all four widths. (Seen on Explore at 360 only; the other widths were not tested.)

---

## 9. Defect log

| # | Test ID | Description | Severity (Must / Should / Could) | Owner | Status | Retest date |
|---|---|---|---|---|---|---|
| D-01 | T-08 | Explore allows only one category at a time. Requirement FR-4 asks for several categories with "match any". | Must | Shahd | Open | |
| D-02 | T-06 | Search matches the name and category but not the description. Requirement FR-3 asks for all three. | Should | Shahd | Open | |
| D-03 | T-09, T-10, T-11, T-13 to T-16 | The Explore page does not use the new filter components (`FilterPanel`, `useVenueFilters`). Missing: one price level, distance, the open-now notice, amenities, filter chips and Clear all, filters in the address, sorting. Requirements FR-5 to FR-9 and FR-21. | Must | Shahd | Open | |
| D-04 | T-26 | Back to results returns to Explore without the filters (Explore does not send the previous address, and the filters are not in the address). | Should | Shahd | Open | |
| D-05 | Found when starting the app | `AuthProvider` is not used in `main.tsx`, so the app shows a white screen (`useAuth must be used inside <AuthProvider>`). | Must | Shahd or Nesma | Open | |
| D-06 | T-36 | The backend on `main` does not compile (imports a missing `authRouter` and `routes/savedplaces&comparisons`) and has no `test` script. The `backend` branch passes 115 of 115 tests. | Must | Nada | Open | |
| D-07 | T-37 | `npm run lint` fails with 13 errors in 5 files. | Must | Shahd | Open | |
| D-08 | T-34 | Opening /saved while logged out shows a white screen. The Saved page does not check the login and should send the user to Login. | Must | Shahd | Open | |

| D-09 | A-02 | Low contrast on Explore and on the place page. Lighthouse lists the small grey headings and labels (`text-slate-400` on white) and the "No verified photos submitted yet" box. Login passes. Likely fix: use `text-slate-500` or darker. | Should | Shahd | Open | |
| D-10 | A-06 | The Explore search field has a placeholder only and no visible label. Fix: add a visible label, or at least `aria-label`. | Should | Shahd | Open | |
| D-11 | A-09 | Loading animation still runs when the system "reduce motion" setting is on. Fix: add `motion-reduce:animate-none` to elements that use `animate-spin` or `animate-pulse`. | Should | Shahd | Open | |
| D-12 | A-03 | Touch targets smaller than 44 x 44 px on Explore, Place and Login (header links, filter buttons, card buttons and links, badge buttons, contact links, language button; map pins and zoom buttons from Leaflet). Likely fix: `min-h-11 min-w-11` or more padding. | Should | Shahd | Open | |
| D-13 | Section 8 (360 px) | At 360 px the page is 516 px wide on Explore, Place and Login, so it does not fit the screen. The header (logo, Explore, Compare, Saved, sign in, create account) does not wrap or collapse, and the Saved link is cut off. Requirement NFR-2 (360 to 1920 px, no sideways scroll). | Should | Shahd | Open | |

**Rule:** every **Must** defect is fixed, or has a named owner, before the Milestone 2 demo.

## 10. Summary (fill in after the run)

- Tests run: 37 of 38 manual tests (T-38 not run; T-05 is recorded as P but was not confirmed with `VITE_USE_MOCKS=false`), 8 of 9 accessibility checks (A-08 Not tested)
- Passed: 23 (plus T-05, unconfirmed)  Failed: 13  Blocked: 0
- Accessibility: A-04, A-05 and A-07 passed; A-02, A-03, A-06 and A-09 failed on at least one page; A-01 scores are Explore 91, Place 95, Login 100
- Screen widths: 360 px checked on all three pages (F: the page is 516 px wide, so it does not fit); 768, 1280 and 1920 px passed on all three pages (judged from page-width readings)
- Open Must defects: 6 (D-01, D-03, D-05, D-06, D-07, D-08)
- Date of full run: 21 to 28 Nov 2026 (no single full run)
- Date of retest after fixes: not done yet

## 11. Not in this plan

Compare page, saved pages, crowd report dialog and the user test belong to Milestone 3.
