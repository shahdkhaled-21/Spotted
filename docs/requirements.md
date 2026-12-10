# Spotted: requirements.md

**Status:** Updated for Milestone 2 (28 Nov 2026): a Milestone 2 status table was added (Section 1.3a) and its results were filled in. First version: Milestone 1 submission (14 Nov 2026).
**Milestone 3 (10 Dec 2026):** Section 1.3b added to record final status. Nothing in it is tested yet.
**Author:** Mai Khalifa Ibrahim Mohamed Draz (24010760)
**Shared conventions:** labels, categories, amenities, price levels and times follow the team's shared conventions.

Contents: 1.1 Personas, 1.2 User tasks, 1.3 Prioritized requirements (with traceability), 1.3a Milestone 2 status, 1.4 Data-trust rules, 1.5 Evaluation plan, 1.6 Scope and open questions, 1.7 Flow diagram.

---

## 1.1 Personas

### P-1: Salma Hassan, the planner

**Profile.** 21 years old, third-year university student in Alexandria, living with her family.

**Context of use.** Uses a laptop at home, usually the evening before an outing. She plans for herself and three classmates, with the group chat open next to her browser.

**Goals.**
- Compare her three or four shortlisted places side by side.
- Confirm that each place is open at the planned time.
- Find a place with Wi-Fi and power outlets that fits a group of four.
- Reach a choice her friends will accept, with evidence she can share.

**Frustrations with current tools.**
- While checking one café, the menu on Google Maps belonged to a different restaurant and was outdated.
- The café's linked Facebook page was a dead link.
- The place page lacked the details needed to judge the café before going.
- She opens five or six tabs and copies details into her notes to compare, and still feels unsure.

**Good outcome.** She picks one place in under ten minutes, knowing which details are confirmed and which are not, and sends her friends the reasons for the choice.

**Constraints.** Limited student budget (about EGP 100 to 150 per person, price level 2 in Section 1.2; illustrative), evenings only, travels by tram or shared transport, group of four.

**Accessibility and usability.** Wears glasses and reads a lot on screen, so she needs readable contrast. She uses the keyboard to move quickly when comparing.

### P-2: Omar Fathy, the undecided user

**Profile.** 27 years old, junior graphic designer working in Alexandria, not a student.

**Context of use.** Uses his phone, one-handed, while walking or travelling home from work. He is meeting two friends within the hour and often searches in bright sunlight on mobile data.

**Goals.**
- Find somewhere decent to meet friends without having a place in mind.
- Narrow down options near his current location quickly.
- Avoid a place that is overcrowded right now.
- Decide within about ten minutes.

**Frustrations with current tools.**
- He browses a map in one app, reads details in another, and checks social pages in a third.
- A dead Facebook link and a menu belonging to the wrong restaurant, as in the café example, left him unable to trust any listing.
- Crowd information has no visible time, so he cannot tell whether "busy" describes now or last week.
- Small buttons and long pages are hard to use on a phone.

**Good outcome.** He moves from a broad map view to one confident choice that is open, nearby and not too busy, and he knows how fresh the crowd information is.

**Constraints.** Mid-range budget (about EGP 200 to 300 per person, price level 2 to 3; illustrative), strong time pressure, depends on mobile data and battery, group of three.

**Accessibility and usability.** Needs large touch targets, short readable screens and clear contrast outdoors.

---

## 1.2 User tasks

Venue names in brackets (for example [Venue A]) are placeholders. They will be replaced with real dataset venue names once the seed data exists. Every task is designed to take about 3 to 6 minutes.

**Numeric meaning of everyday words used in the tasks.** The scenarios use plain language. The success conditions use these definitions.

| Word in a scenario | Meaning in the success condition |
|---|---|
| "cost little", "not expensive" | Price level 1 or 2 |
| "mid-priced" | Price level 2 or 3 |
| "within walking distance" | Within 1 km of the fixed start point |
| "open right now" | Open at the fixed test time (see A-2) |
| "fits a group of four" | Has the amenity "Group seating" |
| "not packed", "quiet" | Latest crowd level is Quiet |
| "recent" crowd report | Not older than 120 minutes |

**Price level scale** (typical spend per person, EGP; the ranges are kept in one place so they are easy to change, see A-12): level 1 = under 100, level 2 = 100 to 250, level 3 = 250 to 500, level 4 = over 500. The interface shows the level as "$" to "$$$$" with a word: 1 = budget, 2 = moderate, 3 = pricey, 4 = expensive.

| ID | Persona | Scenario | Expected path | Success condition | Requirements supported |
|---|---|---|---|---|---|
| T-1 | P-1 | "You and three friends want to study tonight somewhere with Wi-Fi and power outlets for laptops. It has to stay open until at least 10 PM and cost little. Choose where to go." | Explore (map and list) → Filter (amenities, price range) → Inspect (check closing time on the profile) → Decide | The participant names the venue that has Wi-Fi and Power outlets, is open until 10 PM or later, and is price level 1 or 2. **Best answer:** the only dataset venue that satisfies all four constraints. | FR-1, FR-2a, FR-2b, FR-2c, FR-5, FR-8, FR-9, FR-10, FR-11 |
| T-2 | P-1 | "You are down to three places for Saturday: [Venue A], [Venue B] and [Venue C]. You need one that fits a group of four, has Wi-Fi, and is the cheapest of the three. Decide which one to take your friends to." | Search by name → Inspect (profiles) → Compare (2 to 3 places) → Decide | The participant chooses the venue that has Group seating and Wi-Fi and the lowest price level of the three, and says which detail, if any, could not be confirmed. **Best answer:** the venue that meets all three stated priorities (exactly one of the three does). One of the three has a value shown as "Not available" and the participant must notice and mention it. | FR-3, FR-10, FR-11, FR-12, FR-13a, FR-13b, FR-14 |
| T-3 | P-1 | "Your friends will only reply tomorrow. Pick the two most promising cafés for a Friday afternoon with outdoor seating, and make sure you can get back to your comparison and your favourite later without searching again." | Explore → Filter (category, amenities) → Inspect → Compare → Login or sign-up → Save comparison and save place → Decide | The participant reaches a saved comparison of 2 cafés and a saved place, and can reopen both from their account. **Best answer:** the two cafés in the dataset that have Outdoor seating and are open on Friday afternoon (exactly two do). | FR-1, FR-2c, FR-4, FR-8, FR-10, FR-13a, FR-13b, FR-14, FR-15, FR-16, FR-17 |
| T-4 | P-2 | "You are leaving work now and meeting two friends in a few minutes. You want somewhere within walking distance that is open right now, mid-priced, and not packed at the moment. Choose where to go." | Explore (map) → Filter (distance, open now, price range) → Inspect (crowd level and its timestamp) → Decide | The participant picks the venue whose latest crowd report is Quiet and recent, and states how old the report is. **Best answer:** the only venue that is within 1 km, open at the test time, price level 2 or 3, and has a recent Quiet report (older Busy reports and out-of-date reports act as distractors). | FR-1, FR-2a, FR-2b, FR-2c, FR-5, FR-6, FR-7, FR-9, FR-10, FR-11, FR-19a, FR-19b |
| T-5 | P-2 | "A friend suggests [Venue D] near you, but you want to be sure it won't be crowded and that what you read about it can be trusted. Decide whether you will go there or choose another nearby place instead." | Inspect (profile and crowd information) → Interpret data-quality labels → Explore alternatives (map and list) → Decide | The participant correctly explains that the crowd information on [Venue D] is simulated or out of date, and does not treat it as current. They then choose the alternative with recent, user-reported crowd data. **Best answer:** the only nearby venue whose crowd information is user-reported within 120 minutes and shows Quiet or Moderate (the dataset is prepared so exactly one venue qualifies, see OQ-6 and A-11). | FR-1, FR-2a, FR-2b, FR-10, FR-11, FR-19a, FR-19b, FR-20 |
| T-6 | P-2 | "It's your friend's birthday dinner for three of you and you have no place in mind. You want a restaurant that is not expensive, is within about 3 km of where you are, and has outdoor seating. Choose one and keep it so you can find it again on the day." | Explore (map and list) → Filter (category, price range, distance, amenities) → Inspect → Decide → Login or sign-up → Save place | The participant saves the chosen restaurant. **Best answer:** the venue that is a Restaurant, price level 1 or 2, within 3 km, and has Outdoor seating (exactly one does). If the dataset cannot offer one, the venue that meets most of these, and the closer one on a tie. | FR-1, FR-2c, FR-4, FR-5, FR-6, FR-8, FR-9, FR-10, FR-15, FR-16 |

**Rule coverage check**
- At least 2 tasks per persona: P-1 has T-1 to T-3, P-2 has T-4 to T-6.
- Two or more filters at the same time: T-1, T-4, T-6.
- Comparing 2 to 3 places and choosing one: T-2, T-3.
- "Not available" or simulated data: T-2 (Not available), T-5 (simulated or out of date).
- Crowd level and timestamp: T-4, T-5.
- Saving (requires login): T-3, T-6.
- No scenario names an app feature.

> **Note:** Best answers depend on the dataset. Each one must be verified against the testing dataset once available, and re-verified against the final 20 to 40 venue dataset before testing (see A-1 and OQ-6).

---

## 1.3 Prioritized requirements

### Functional requirements

| ID | Requirement | Priority | Supports tasks | Milestone |
|---|---|---|---|---|
| FR-1 | The system shows each venue as a pin on an interactive map that the user can pan and zoom. | Must | T-1, T-3, T-4, T-5, T-6 | 2 |
| FR-2a | When the user selects a map pin, the matching item in the results list is highlighted. | Must | T-1, T-4, T-5 | 2 |
| FR-2b | When the user selects an item in the results list, the matching map pin is highlighted. | Must | T-1, T-4, T-5 | 2 |
| FR-2c | When filters or search change, both the map pins and the results list update to show the same venues. | Must | T-1, T-3, T-4, T-6 | 2 |
| FR-3 | The user can search venues by text, and results match the venue name, category or keywords. | Must | T-2 | 2 |
| FR-4 | The user can filter venues by category. | Must | T-3, T-6 | 2 |
| FR-5 | The user can filter venues by price range (price level 1 to 4). | Must | T-1, T-4, T-6 | 2 |
| FR-6 | The user can filter venues by maximum distance from a chosen point (their location or a point on the map). | Must | T-4, T-6 | 2 |
| FR-7 | The user can filter venues to show only those open at the current time (timezone Africa/Cairo), and is told how many venues were left out because their opening hours are not available. | Must | T-4 | 2 |
| FR-8 | The user can filter venues by one or more amenities (for example Wi-Fi, Power outlets, Outdoor seating), and only venues with all selected amenities are shown. | Must | T-1, T-3, T-6 | 2 |
| FR-9 | Applied filters are listed on screen, and each can be removed individually or all at once. | Should | T-1, T-4, T-6 | 2 |
| FR-10 | Each venue has a profile page showing address, opening hours, contact details, photos, prices and amenities. | Must | T-1, T-2, T-3, T-4, T-5, T-6 | 2 |
| FR-11 | Every information group on a profile (address, opening hours, prices, amenities, contact, photos, crowd) shows its data-quality label, and its update time where relevant. | Must | T-1, T-2, T-4, T-5 | 2 |
| FR-12 | When a value is missing or unconfirmed, the profile shows "Not available" in its place instead of hiding the field or guessing a value. | Must | T-2 | 2 |
| FR-13a | The user can add 2 to 3 venues to a comparison. | Must | T-2, T-3 | 3 |
| FR-13b | The system blocks adding a 4th venue and blocks opening a comparison with fewer than 2 venues, and tells the user why. | Must | T-2, T-3 | 3 |
| FR-14 | The comparison view shows the same attributes in rows with one venue per column, and keeps each value's data-quality label. | Must | T-2, T-3 | 3 |
| FR-15 | The user can register, log in and log out. | Must | T-3, T-6 | 2 |
| FR-16 | A logged-in user can save a place and remove it from saved places. | Must | T-3, T-6 | 3 |
| FR-17 | A logged-in user can save a comparison and reopen it later. | Should | T-3 | 3 |
| FR-18 | A logged-in user can submit a crowd report (Quiet, Moderate or Busy), and the system stamps it automatically with the submission time. | Should | None (verified by demo, see traceability note) | 3 |
| FR-19a | Crowd information always shows its source (data-quality label) and its report time. | Must | T-4, T-5 | 3 |
| FR-19b | A crowd report older than the staleness threshold (120 minutes, assumed) stays visible, is visibly marked "Out of date", and is never described as "current" or "live". | Must | T-4, T-5 | 3 |
| FR-20 | Any simulated data is labelled "Simulated" wherever it appears. | Must | T-5 | 2 |
| FR-21 | The user can sort the results list (for example by distance or price). | Could | None | 2 |

### Non-functional requirements

| ID | Area | Measurable requirement | How it will be verified | Priority |
|---|---|---|---|---|
| NFR-1a | Accessibility | Body text has a contrast ratio of at least 4.5:1 against its background, including all data-quality labels. | Check all text and background pairs with a contrast checker. | Must |
| NFR-1b | Accessibility | Every function can be completed using the keyboard only. | Keyboard-only walkthrough of all six tasks, no mouse. | Must |
| NFR-1c | Accessibility | Every form field has a visible label. | Inspect login, register, search and crowd forms. | Must |
| NFR-1d | Accessibility | Touch targets are at least 44 x 44 px. | Measure buttons and controls in browser dev tools at mobile width. | Must |
| NFR-2 | Responsiveness | All screens are usable with no horizontal scrolling at widths from 360 px to 1920 px. | Test at 360, 768, 1280 and 1920 px. | Must |
| NFR-3a | Performance | After a filter change, the list and map update in under 1 second on the seeded dataset. | Timed test, 10 filter changes. | Must |
| NFR-3b | Performance | The first map view becomes interactive in under 3 seconds on a typical connection. | Timed test with dev tools network throttling. | Should |
| NFR-4 | Data honesty | Every information group (address, opening hours, prices, amenities, contact, photos, crowd) is shown with its data-quality label. Only the identity fields (name, category, map location) are shown without one, and descriptions make no factual claims beyond the labelled groups. | Screen-by-screen audit against the Section 1.4 label rules. | Must |
| NFR-5a | Security | Passwords are stored only as hashes, never as plain text. | Inspect the database after registering a test user. | Must |
| NFR-5b | Security | No secrets (keys, passwords, tokens) are committed to the repository. | Review repository files and history; check that `.env` is ignored. | Must |
| NFR-6 | Maintainability | A new developer can run the whole project from the README in under 15 minutes. | A teammate who did not write the README follows it with a timer. | Should |
| NFR-7 | Map attribution | The map always shows the visible credit "© OpenStreetMap contributors" linked to openstreetmap.org/copyright, and no other element covers it. | Check every screen that contains the map, at 360 px and 1920 px. | Must |

### Traceability

| Task | Requirements needed |
|---|---|
| T-1 | FR-1, FR-2a, FR-2b, FR-2c, FR-5, FR-8, FR-9, FR-10, FR-11 |
| T-2 | FR-3, FR-10, FR-11, FR-12, FR-13a, FR-13b, FR-14 |
| T-3 | FR-1, FR-2c, FR-4, FR-8, FR-10, FR-13a, FR-13b, FR-14, FR-15, FR-16, FR-17 |
| T-4 | FR-1, FR-2a, FR-2b, FR-2c, FR-5, FR-6, FR-7, FR-9, FR-10, FR-11, FR-19a, FR-19b |
| T-5 | FR-1, FR-2a, FR-2b, FR-10, FR-11, FR-19a, FR-19b, FR-20 |
| T-6 | FR-1, FR-2c, FR-4, FR-5, FR-6, FR-8, FR-9, FR-10, FR-15, FR-16 |

**Coverage notes**
- Every task maps to at least one requirement.
- Every Must functional requirement (FR-1 to FR-8, FR-10 to FR-16, FR-19a, FR-19b, FR-20) is used by at least one task.
- FR-18 (submit a crowd report, Should) is not used by any task. Tasks measure how users read information, not how they create it, so it is verified by a demo at Milestone 3 (submit a report, check the automatic timestamp and the User-reported label). It is also how fresh user-reported crowd data is created before test sessions (A-11).
- FR-21 (sorting, Could) is not used by any task.
- FR-13b (blocking a 4th venue or fewer than 2) is only exercised if a participant tries it during T-2 or T-3, so it is also verified by a direct test.
- NFR-1 to NFR-7 are not tied to a single task. They are verified by the methods in the NFR table. NFR-1b (keyboard) is checked by walking through all six tasks without a mouse, and NFR-4 by auditing every screen used in the tasks.

## 1.3a Milestone 2 status

Requirements planned for Milestone 2 and how each is checked. The "Start of Milestone 2" column comes from the code audit at the start of the milestone. The last two columns are filled in after the test run in `docs/test-plan-m2.md`.

**Status values:** Pass, Fail, Blocked, Not run. Results were filled in on 28 Nov 2026 from `docs/test-plan-m2.md`. A requirement is Fail if any of its tests failed. NFR-6 is Not run (T-38 not done) and NFR-7 is Not run (the credit was seen on Explore at 360 px only). NFR-2 is Fail because Explore at 360 px failed and the other widths were not tested.

### Functional requirements

| ID | Requirement | Start of Milestone 2 | Test | Result | Date |
|---|---|---|---|---|---|
| FR-1 | Interactive map with pins | Done in `MapView` | T-01 | Pass | 28 Nov 2026 |
| FR-2a | Pin selects list item | Partial | T-02 | Pass | 28 Nov 2026 |
| FR-2b | List item selects pin | Partial | T-03 | Pass | 28 Nov 2026 |
| FR-2c | Map and list update together | To implement | T-04 | Pass | 28 Nov 2026 |
| FR-3 | Text search | Backend done, interface missing | T-06, T-07 | Fail | 28 Nov 2026 |
| FR-4 | Category filter | Backend done, interface missing | T-08 | Fail | 28 Nov 2026 |
| FR-5 | Price filter | Backend done, interface missing | T-09 | Fail | 28 Nov 2026 |
| FR-6 | Distance filter | Backend done, interface missing | T-10 | Fail | 28 Nov 2026 |
| FR-7 | Open now filter and notice | Backend done, interface missing | T-11, T-12 | Fail | 28 Nov 2026 |
| FR-8 | Amenities filter | Backend done, interface missing | T-13 | Fail | 28 Nov 2026 |
| FR-9 | Filter chips | To implement | T-14 | Fail | 28 Nov 2026 |
| FR-10 | Place profile | Built, failed with the real backend | T-18 to T-27 | Fail | 28 Nov 2026 |
| FR-11 | Label and update time on every group | Components ready, field names did not match | T-19 | Pass | 28 Nov 2026 |
| FR-12 | "Not available" for missing data | Done in `InfoGroup` | T-20 | Pass | 28 Nov 2026 |
| FR-15 | Register, log in, log out | Backend partial, Login page is a placeholder | T-29 to T-34 | Fail | 28 Nov 2026 |
| FR-20 | Simulated data labelled | Done in `DataQualityBadge` | T-21 | Pass | 28 Nov 2026 |
| FR-21 | Sort results | Backend done, interface missing | T-16 | Fail | 28 Nov 2026 |

### Non-functional requirements

| ID | Requirement | Test | Result | Date |
|---|---|---|---|---|
| NFR-1a | Contrast at least 4.5:1 | A-02 | Fail | 28 Nov 2026 |
| NFR-1b | Keyboard only | A-04 | Pass | 28 Nov 2026 |
| NFR-1c | Visible labels on fields | A-06 | Fail | 28 Nov 2026 |
| NFR-1d | Touch targets at least 44 x 44 px | A-03 | Fail | 28 Nov 2026 |
| NFR-2 | 360 px to 1920 px, no sideways scroll | Test plan Section 8 | Fail | 28 Nov 2026 |
| NFR-3a | Filter update under 1 second | T-17 | Pass | 28 Nov 2026 |
| NFR-3b | Map interactive in under 3 seconds | T-17 | Pass | 28 Nov 2026 |
| NFR-4 | Every group labelled | T-28 | Pass | 28 Nov 2026 |
| NFR-5a | Passwords stored as hashes | T-35 | Pass | 28 Nov 2026 |
| NFR-5b | No secrets in the repository | T-35 | Pass | 28 Nov 2026 |
| NFR-6 | Fresh checkout runs in under 15 minutes | T-38 | Not run |  |
| NFR-7 | OpenStreetMap credit visible | Test plan Section 8 | Not run |  |

Requirements FR-13a to FR-14, FR-16 to FR-19b are planned for Milestone 3 and are not tested now.

---

## 1.3b Milestone 3 status

Test IDs refer to `docs/test-plan-final.md`. Final status is Done, Partly or Not done, filled in after run 2.

| ID | Result in Milestone 2 | Final test | Final status | Evidence |
|---|---|---|---|---|
| FR-1 | Pass | T-01 | Not tested yet | |
| FR-2a | Pass | T-02 | Not tested yet | |
| FR-2b | Pass | T-03 | Not tested yet | |
| FR-2c | Pass | T-04 | Not tested yet | |
| FR-3 | Fail | T-06, T-07 | Not tested yet | |
| FR-4 | Fail | T-08 | Not tested yet | |
| FR-5 | Fail | T-09 | Not tested yet | |
| FR-6 | Fail | T-10 | Not tested yet | |
| FR-7 | Fail | T-11, T-12 | Not tested yet | |
| FR-8 | Fail | T-13 | Not tested yet | |
| FR-9 | Fail | T-14 | Not tested yet | |
| FR-10 | Fail | T-18 to T-27 | Not tested yet | |
| FR-11 | Pass | T-19 | Not tested yet | |
| FR-12 | Pass | T-20 | Not tested yet | |
| FR-13a | Not planned | T-39 | Not tested yet | |
| FR-13b | Not planned | T-40 | Not tested yet | |
| FR-14 | Not planned | T-41 | Not tested yet | |
| FR-15 | Fail | T-29 to T-34 | Not tested yet | |
| FR-16 | Not planned | T-42, T-44 | Not tested yet | |
| FR-17 | Not planned | T-43 | Not tested yet | |
| FR-18 | Not planned | T-45 | Not tested yet | |
| FR-19a | Not planned | T-45 | Not tested yet | |
| FR-19b | Not planned | T-47 | Not tested yet | |
| FR-20 | Pass | T-21 | Not tested yet | |
| FR-21 | Fail | T-16 | Not tested yet | |
| NFR-1a | Fail | A-02 | Not tested yet | |
| NFR-1b | Pass | A-04 | Not tested yet | |
| NFR-1c | Fail | A-06 | Not tested yet | |
| NFR-1d | Fail | A-03 | Not tested yet | |
| NFR-2 | Fail | Section 8 | Not tested yet | |
| NFR-3a | Pass | T-17, Section 9 | Not tested yet | |
| NFR-3b | Pass | Section 9 | Not tested yet | |
| NFR-4 | Pass | T-28, T-52 | Not tested yet | |
| NFR-5a | Pass | T-35 | Not tested yet | |
| NFR-5b | Pass | T-35 | Not tested yet | |
| NFR-6 | Not run | T-38 | Not tested yet | |
| NFR-7 | Not run | Section 8 | Not tested yet | |

---

## 1.4 Data-trust rules

Every piece of venue information (apart from the identity fields) belongs to one **information group**: `address`, `opening_hours`, `prices`, `amenities`, `contact`, `photos` or `crowd`. Each group carries exactly one quality label per venue, and a source note and update time are stored with it.

**Identity fields** (`name`, `category`, map location) have no label of their own. The `description` is neutral and makes no factual claims beyond the labelled groups (it never says "quiet", "cheap" or "open late"). This rule is what makes NFR-4 testable.

### Label definitions

| Label (code) | Display text | Meaning | Assigned by | Example | When the update time is shown |
|---|---|---|---|---|---|
| `verified` | Verified | Confirmed by the team from an authoritative source or by visiting, with the date of confirmation. | A team member during data collection, recorded in `source_note`. | Opening hours checked on the venue's official page on 5 Nov. | Always (date of confirmation), for example "Verified · 2 Nov 2026". |
| `estimated` | Estimated | Derived or approximated rather than confirmed. It is always shown as an estimate. | A team member during data collection. | A price range estimated from a menu photo. | Always (date of estimate), for example "Estimated · 2 Nov 2026". |
| `user_reported` | User-reported | Submitted by a user and not checked by the team. | The system, automatically, when a logged-in user submits a report. | A crowd report "Quiet" submitted by a user. | Always, as a relative time, for example "User-reported · 25 min ago". The exact time is in the popover. |
| `simulated` | Simulated | Placeholder or generated data used for demonstration. It must never look live. | The team when seeding demo data. | A crowd level generated for a seed venue. | Never. The chip says only "Simulated". |
| `unavailable` | Not available | Could not be confirmed. The value stays empty. | A team member during data collection, or the system when a value is missing. | A phone number nobody could confirm. | Never. |

**Allowed labels by group.** `address`, `opening_hours`, `prices`, `amenities`, `contact` and `photos` use `verified`, `estimated` or `unavailable`. `crowd` uses `simulated`, `user_reported` or `unavailable`.

### The label chip (one component, one look, used on every screen)

This description is the single source for the wireframes and the interface. It matches the `DataQualityBadge` specification of the frontend.

| Label | Text | Icon | Final colours | Greyscale wireframe style |
|---|---|---|---|---|
| `verified` | "Verified" | Check badge | Dark green text on light green | Solid outline |
| `estimated` | "Estimated" | "≈" symbol | Dark amber text on light amber | Dashed outline |
| `user_reported` | "User-reported" | Person | Dark blue text on light blue | Solid outline, light fill |
| `simulated` | "Simulated" | Flask | Dark purple text on light purple | Dotted outline |
| `unavailable` | "Not available" | Slashed circle | Dark grey text on light grey | Grey outline, grey text |

- **Never colour alone.** Every chip has an icon and text, and each also has a different outline style, so it works in greyscale.
- **Two sizes.** *Full* (profile and comparison cells): icon, text and date. *Compact* (list cards): icon and short label only.
- **Behaviour.** The chip is a button. It opens a small popover with a one-sentence explanation of the label, the `source_note` and the update time. It works by tap and by keyboard. The touch target is at least 44 x 44 px even if the visible chip is smaller.
- **Contrast.** The colour pairs must reach 4.5:1 (NFR-1a) and are checked with a contrast checker once built.
- **Time formats.** Times are shown as 12-hour with AM/PM (for example "8:00 AM"), dates as "13 Nov 2026", and recent times as "25 min ago".

### Staleness rule
- A crowd report older than **120 minutes** (2 hours) is out of date. The threshold is an assumption and a team decision (OQ-2) and is kept in one adjustable setting.
- An out-of-date report stays visible and carries a visible **"Out of date"** tag (icon and text) next to its time, for example "Busy · reported 3 h ago · Out of date". It is never described as current.
- If there are no reports, the crowd area shows "Crowd: Not available".

### Conflict rule
- Within the same information group, `verified` wins over `estimated`, which wins over `simulated`. If two values have the same label, the newest one wins.
- For `crowd`, a `user_reported` report wins over `simulated` data. Among `user_reported` reports, the newest wins. Older reports are kept in history and are never shown as the current level.
- The losing value and the reason are written in `source_note`.

### No-live-claim rule
The words "live" or "now" are used only next to crowd data that is `user_reported` and within the 120-minute limit, and next to the "open now" tag when the opening hours are `verified` (computed in the Africa/Cairo timezone). The "open now" filter uses `verified` and `estimated` opening hours and leaves out venues whose hours are `unavailable`; a result based on `estimated` hours is shown as "Likely open", not "Open now". These words are never used next to `simulated`, out-of-date or unavailable data.

### Missing-data rule
"Not available" replaces the value and counts as a valid, honest state, not an error. Fields are never hidden and values are never guessed.

### Development fixtures
The fictional development fixtures in the frontend and backend may use any data-quality label so that every UI state can be shown (A-15). The testing dataset and the final dataset follow the label rules above.

---

## 1.5 Evaluation plan

### 1. Goal and targets

**Goal.** Find out whether Spotted helps students choose where to go faster, with better information and with more confidence than their usual workflow of several separate apps.

**Design decision (OQ-3).** The team default is a **single-condition test**: every participant does all six tasks in Spotted. A **baseline comparison** (the participant's usual tools) is added only if time permits. The first column below is the primary plan. The last column is used only if the baseline extension is run.

| Measure | Provisional target (primary single-condition test) | Hypothesis (baseline extension, if time permits) |
|---|---|---|
| Decision time | At least 90% of tasks end before the 6-minute limit; median and range are reported. | H1: decision time is shorter with Spotted. |
| Decision quality | At least 80% of choices score 3. | H2: decision quality is higher or equal. |
| Number of interactions | Reported descriptively (median and range). No target before the pilot. | H3: fewer interactions are needed. |
| Decision confidence | Median of at least 5 out of 7. | H4: decision confidence is higher. |
| Perceived workload | Median raw NASA-TLX score of 40 or less. | H5: perceived workload is lower. |

The targets are provisional and are confirmed or changed after the pilot session (A-9).

### 2. Participants

- **Target:** 12 university students (minimum 8). The baseline extension needs a multiple of 4 for counterbalancing.
- **Inclusion criteria:** lives in or knows Alexandria; has searched for a café, study spot or restaurant in the last three months; is not a member of the Spotted team; has not seen the designs before.
- **Recruitment:** classmates from other groups and faculties, friends of friends, and student group chats. No more than two participants from the same friend group, and not only close friends of team members, so the sample is not biased.
- **Device:** all sessions run on a laptop in the first round. A short separate mobile walkthrough covers NFR-1d and NFR-2. Persona P-2 is a phone user, so this is a limitation (A-14); if time allows, the P-2 tasks (T-4 to T-6) are run on a phone.

### 3. Design

**3.1 Primary: single-condition test.** Every participant does the practice task and then all six tasks from Section 1.2 in Spotted. The task order is random for each participant and is generated before the sessions, so no task is always first or last. A prepared test account (no personal data) is used for the login steps in T-3 and T-6.

**3.2 Extension, only if time permits: within-subjects comparison with a baseline, with counterbalanced order.**

- **Spotted condition:** the participant uses Spotted only.
- **Baseline condition:** the participant uses their usual tools (for example Google Maps plus a social media page).
- **Matched task sets.** Each participant does one set per condition. The six tasks are split into two sets of three, matched in pairs of similar difficulty.

| Pair | Skill tested | Set A | Set B |
|---|---|---|---|
| 1 | Several filters at once | T-1 | T-6 |
| 2 | Compare and choose | T-3 | T-2 |
| 3 | Crowd information and trust | T-4 | T-5 |

The pairs are only approximately matched. What is balanced is that each set contains exactly one task that needs login and saving (T-3 in Set A, T-6 in Set B). Sets are provisional: matched versions must be checked against the final 20 to 40 venue dataset before testing.

**Counterbalancing (repeat the four rows for each group of four participants):**

| Participant | First condition (set) | Second condition (set) |
|---|---|---|
| P01 | Spotted (A) | Baseline (B) |
| P02 | Baseline (A) | Spotted (B) |
| P03 | Spotted (B) | Baseline (A) |
| P04 | Baseline (B) | Spotted (A) |

**Baseline venue set (OQ-4).** To make best answers comparable, in both conditions participants choose only among the venues of the dataset. They get the list of venue names of the study area on a card, and in the baseline condition they look up the details in their own tools. A choice outside the list is scored 0 and flagged.

### 4. Session protocol

**Primary single-condition session**

| Step | Minutes |
|---|---|
| Consent and questions | 3 |
| Short briefing (purpose, no help during tasks, can stop any time) | 3 |
| Practice task (not scored) | 3 |
| Six tasks (about 5 min each) | 30 |
| Confidence and trust ratings after each task | 6 |
| NASA-TLX after the last task | 3 |
| Post-session questionnaire (preference, comments) | 3 |
| Short debrief | 5 |
| **Total** | **about 56** |

**Extension session (two conditions)**

| Step | Minutes |
|---|---|
| Consent and questions | 3 |
| Short briefing (purpose, no help during tasks, can stop any time) | 3 |
| Practice task (not scored) | 3 |
| Condition 1: three tasks (about 5 min each) | 15 |
| Confidence rating after each task, NASA-TLX after the condition | 6 |
| Condition 2: three tasks, ratings and NASA-TLX | 21 |
| Post-session questionnaire (preference, comments) | 3 |
| Short debrief | 5 |
| **Total** | **about 60** |

- A task stops at 6 minutes.
- No think-aloud during tasks, because it changes decision time. The observer notes problems and asks about them after the tasks.
- One pilot session with a non-team student checks timing and wording. Its data is not used.
- **Preparation before each session** (A-11): reset the test account, fix the start point and the test time, and make sure fresh crowd data exists.

### 5. Measures

| Measure | Instrument | When collected |
|---|---|---|
| Decision time | Timer or screen-recording timestamps, from the participant saying "start" after reading the task to saying their final choice aloud. Seconds. A timeout is recorded as 360 s and flagged. | Each task |
| Decision quality | Score 0 to 3 against the task's best answer: 3 = best answer (meets all constraints); 2 = misses one constraint; 1 = misses two; 0 = misses three or more, a choice outside the dataset, or no choice. | Each task |
| Number of interactions | Clicks, taps and filter changes counted from the screen recording. In the baseline extension, tab or app switches are also noted. | Each task |
| Decision confidence | One question, 1 to 7: "How confident are you in your choice?" (1 = not at all, 7 = completely). | Right after each task |
| Perceived workload | NASA-TLX (raw, six subscales: mental demand, physical demand, temporal demand, performance, effort, frustration), each rated 0 to 100. Performance is rated from 0 (perfect) to 100 (failure), so a higher number is always worse. Raw TLX score = mean of the six. | After the last task (after each condition in the extension) |

Supplementary (not one of the five measures): after each task, "How much do you trust the information you used?" (1 to 7). It supports the data-trust principle (A-9).
For T-2 and T-5, the observer also records whether the participant noticed and correctly explained the "Not available", "Simulated" or "Out of date" label (Yes or No).

### 6. Data collection sheet

**Table 1: per task** (the Condition column is always "Spotted" in the primary test)

| Participant ID | Condition | Task ID | Start time | End time | Decision time (s) | Chosen venue | Quality score (0 to 3) | Interactions | Confidence (1 to 7) | Trust (1 to 7) | Label noticed (Y/N) | Observer notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 | | | | | | | | | | | | |
| P01 | | | | | | | | | | | | |

**Table 2: NASA-TLX per participant and condition**

| Participant ID | Condition | Mental | Physical | Temporal | Performance | Effort | Frustration | Raw TLX (mean) |
|---|---|---|---|---|---|---|---|---|
| P01 | Spotted | | | | | | | |
| P01 | Baseline (extension only) | | | | | | | |

### 7. Analysis plan

- **Primary test.** Descriptive statistics per measure: mean, standard deviation, median and range, overall and per task and per persona. Each result is compared with its provisional target in the "Goal and targets" part at the start of this section (Section 1.5).
- **Baseline extension.** For each participant, average the three tasks in each condition, then compare Spotted and baseline with the **Wilcoxon signed-rank test**, which suits 8 to 12 participants. Results are exploratory because the sample is small, so effect direction and medians are reported with p-values. The two condition orders are also compared descriptively.
- **Qualitative data.** Observer notes and debrief comments are coded: list each usability problem, group problems into themes, and rate each severity from 1 (minor) to 3 (blocks the task).

### 8. Ethics and privacy

- Informed consent is read and signed before the session. Participants may stop at any time without giving a reason.
- Participants get anonymous IDs (P01, P02, ...). No names, phone numbers or other personal data are stored with results.
- Screen recording (no camera, no audio of the person) is used only with consent and deleted after coding.
- Participants are told that Spotted is a prototype and that some venue data is simulated.

---

## 1.6 Scope and open questions

### In scope (whole project)

- Interactive map with venue pins and a synchronized results list
- Search and filters: open now, distance, price range, category, amenities
- Place profiles: address, opening hours, contact details, photos, prices, amenities
- Side-by-side comparison of 2 to 3 places
- Login, with saved places and saved comparisons
- Timestamped crowd reports (Quiet, Moderate, Busy), submitted by users
- Transparent data labelling: every information group carries one of the five labels (Verified, Estimated, User-reported, Simulated, Not available), with its update time where relevant

For Milestone 1, only 6 to 8 fictional seed venues exist. The curated dataset of about 20 to 40 venues in one area of Alexandria comes later.

### Out of scope

- AI recommendations
- Booking and payment
- Predictive crowd forecasting
- The "Ask About This Place" chat feature (shown in the presentation deck but not in the proposal)
- Arabic and right-to-left layout (English only for now)

**Scope check.** No requirement in Section 1.3 describes AI, booking, payment, forecasting or the chat feature. FR-18 (crowd report) only records what a user reports now; it does not predict anything. Task wording was checked too: T-2 asks which place to "take your friends to", not which to book.

### Open questions and assumptions

| ID | Type | Item | Who can decide | Status |
|---|---|---|---|---|
| OQ-1 | Open question | "Ask About This Place" appears in the presentation deck but not in the proposal. It is treated as out of scope. The team should confirm and update the deck. | Whole team | Open |
| OQ-2 | Open question | Staleness threshold for crowd reports is assumed to be 120 minutes (FR-19b, Section 1.4). | Whole team | Open |
| OQ-3 | Open question | Evaluation design. Default set by the team: a single-condition test, with a baseline comparison added only if time permits (Section 1.5). The team confirms. | Whole team | Default set, to confirm |
| OQ-4 | Open question | Only for the baseline extension: participants could find venues outside the dataset. Proposed fix: both conditions choose from the same list of venue names on a card (Section 1.5). | Whole team | Proposed |
| OQ-5 | Open question | The label chip description in Section 1.4 is copied from the frontend's `DataQualityBadge` specification. The wireframes must match it. | Shams | Text aligned, waiting for Shams to confirm the wireframes |
| OQ-6 | Open question | The testing dataset (6 to 8 venues first, then the final 20 to 40 venues) must let every best answer be unique. The 7 development fixtures do not have to (A-15): one venue with a value "Not available" among the three in T-2, one venue with simulated or old crowd data (Venue D in T-5), exactly one nearby venue with a recent Quiet or Moderate user-reported level (T-5), at least two cafés with Outdoor seating open on Friday afternoon (T-3), a mix of price levels 1 to 4, and amenities including Group seating. | Nada | Requested |
| OQ-7 | Open question | Persona P-1 sends the reasons for her choice to friends, but no sharing feature is planned. It is treated as done outside the app (for example by screenshot). | Whole team | Open |
| OQ-8 | Open question | Which one defined area of Alexandria is the study area. Until decided, the map starts at the city centre (31.2001, 29.9187). Recommendation: an area near the Faculty of Engineering campus, because test participants are students and the team can visit to verify venues. | Whole team | Open |
| OQ-9 | Open question | Map wrapper licence: `react-leaflet` 5 is published under the Hippocratic License 2.1, not MIT. Default: keep react-leaflet 5. The alternative is plain Leaflet (see `tech-decisions.md`). | Shahd | Default: keep |
| A-1 | Assumption | A task's best answer is the only venue meeting all stated constraints, or the venue with the highest match to the stated priorities. All best answers are provisional until checked against the seed data, and must be re-verified against the final 20 to 40 venue dataset before testing. | Mai | Provisional |
| A-2 | Assumption | T-1 and T-4 depend on "open now" and on the time of day. The test time must be fixed (for example sessions held only between 5 PM and 7 PM, Africa/Cairo) or a test clock used, and the start point is a fixed point in the study area. | Whole team | Open |
| A-3 | Assumption | Three requirements were split into lettered sub-IDs without changing the original numbers: FR-2 (2a, 2b, 2c), FR-13 (13a, 13b), FR-19 (19a, 19b). | Mai | Team informed |
| A-4 | Assumption | FR-18 (submit a crowd report) is Should and used by no task. It is verified by a demo at Milestone 3. FR-21 (sort results, Could) was added and is also used by no task. | Mai | Provisional |
| A-5 | Assumption | Milestone split: Milestone 2 has FR-1 to FR-12, FR-15, FR-20 and FR-21; Milestone 3 has FR-13, FR-14 and FR-16 to FR-19. | Whole team | Provisional |
| A-6 | Assumption | The budget figures in the personas are illustrative and map to price levels 2 (P-1) and 2 to 3 (P-2). Persona names are fictional. | Mai | Provisional |
| A-7 | Assumption | The staleness rule applies to crowd reports only. Other information groups show their update time but are not marked out of date automatically. | Whole team | Open |
| A-8 | Assumption | Conflict rule in Section 1.4: verified over estimated over simulated; with equal labels the newest wins; for crowd, user-reported beats simulated and then the newest wins. | Mai and Shams | Provisional |
| A-9 | Assumption | Evaluation details chosen by Mai: 12 participants (minimum 8), laptop sessions in the first round, task order randomized per participant, provisional targets in Section 1.5, task sets A and B only for the baseline extension, and an added trust question (1 to 7). | Whole team | Provisional |
| A-10 | Assumption | The Mermaid flow diagram in Section 1.7 was rendered without errors with mermaid-cli on 14 Nov 2026. | Mai | Done |
| A-11 | Assumption | Crowd data goes out of date after 120 minutes, so a seeded report cannot stay "recent". Before each test session the facilitator submits fresh crowd reports through the app's own crowd form (so they are truly `user_reported`, with the real time), while Venue D keeps simulated or old data. Scripted data is never labelled `user_reported`. | Whole team | Open |
| A-12 | Assumption | Categories (Cafe, Restaurant, Study space, Fast food, Dessert), amenities (Wi-Fi, Power outlets, Outdoor seating, Air conditioning, Parking, Wheelchair accessible, Group seating) and the spend range of each price level follow the frontend's shared conventions. Nada must confirm them for the database. The spend ranges live in one place so they are easy to change. | Mai and Nada | Provisional |
| A-13 | Assumption | Identity fields (name, category, map location) have no label of their own. Everything else a user could rely on is in a labelled group (NFR-4). | Whole team | Provisional |
| A-14 | Assumption | P-2 is a phone user, but the first test round is on a laptop. This weakens validity for T-4 to T-6 and is reported as a limitation. | Whole team | Open |
| A-15 | Assumption | The 7 fictional development fixtures in the frontend and backend exist to exercise every UI state, so they may use any data-quality label (for example `simulated` addresses or `user_reported` crowd levels). They are not the testing dataset and do not have to satisfy the user tasks. The testing dataset and the final dataset follow the label rules in Section 1.4 and in `data-collection-template.md`. | Whole team | Provisional |

---

## 1.7 Flow diagram

```mermaid
flowchart LR
  A["Explore map and list"] --> B["Filter"]
  A -->|"Select a place"| C
  B --> C["Inspect place profile"]
  C --> D["Compare 2 to 3 places"]
  D --> E["Decide"]

  C -->|"Back to filters"| B
  D -->|"Back to filters"| B

  C -->|"Add place to comparison"| K{"Already 3 places?"}
  K -->|"Yes: blocked, message explains why"| C
  K -->|"No: place added"| TR["Comparison tray"]
  TR -->|"Open comparison"| M{"2 or 3 places?"}
  M -->|"No: fewer than 2, blocked, message explains why"| C
  M -->|"Yes"| D

  C -->|"Save place"| L1{"Logged in?"}
  L1 -->|"No"| G1["Login or sign-up"]
  G1 -->|"Resume: save place"| S1["Place saved"]
  L1 -->|"Yes"| S1
  S1 --> C

  C -->|"Report crowd level"| L2{"Logged in?"}
  L2 -->|"No"| G2["Login or sign-up"]
  G2 -->|"Resume: crowd report"| S2["Submit crowd report: Quiet, Moderate or Busy, time added automatically"]
  L2 -->|"Yes"| S2
  S2 --> C

  D -->|"Save comparison"| L3{"Logged in?"}
  L3 -->|"No"| G3["Login or sign-up"]
  G3 -->|"Resume: save comparison"| S3["Comparison saved"]
  L3 -->|"Yes"| S3
  S3 --> D
```

**Reading notes**
- The login check appears separately for saving a place, submitting a crowd report and saving a comparison. After login the user resumes the interrupted action and returns to the screen they were on.
- A 4th place cannot be added, and a comparison cannot be opened with fewer than 2 places. Both are blocked with a message (FR-13a, FR-13b).
- From both the profile and the comparison the user can go back to the filters without losing their selection.
- The user can also go straight from the map or list to a place profile without filtering.
