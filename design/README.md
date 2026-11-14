# Spotted: design notes (Milestone 1, Task 2)

This folder holds the low-fidelity wireframes for every main screen. Open any `.html` file in a browser. Every wireframe has numbered callouts (black circles) and a legend under the frame that states, for each number, the **purpose**, the **interaction**, and the **requirement IDs** it satisfies.

> **Assumptions to confirm against `docs/requirements.md`:** (1) the Must / Should split of the FRs used below (FR-6, FR-8 and FR-17 are Should, all others Must) is my assumption; update the table if Task 1 sets other priorities. (2) NFR numbers follow the order in the plan (NFR-1 accessibility, NFR-2 responsiveness, NFR-3 performance, NFR-4 data honesty, NFR-5 privacy and security, NFR-6 maintainability). (3) The staleness threshold of 2 hours is the plan's suggested value and is still a team decision.

## 1. Style rules used in every wireframe

- Desktop frame 1440 x 900, mobile frame 390 x 844. Greyscale only; the single accent colour (blue) marks the **selected** state (selected pin, selected card, selected tab, selected option).
- Image placeholders are boxes with an X; text is shown as real placeholder text or grey bars. Venue names are fictional and each file says so.
- The app header (logo, search field, login or user menu) is identical on every screen.
- `_template.html` is the starting point for new screens. It contains the header, the frames, the data-quality chips, callouts and placeholders.

## 2. List of wireframes

| File | Screen | One-line description |
|---|---|---|
| `wireframes/01-explore.html` | Explore (desktop) | Map with pins, synchronized list, search, filter button, sort, compare checkboxes. |
| `wireframes/01-explore-mobile.html` | Explore (mobile) | Map with bottom sheet, Map / List toggle and the same card content. |
| `wireframes/02-filter-panel.html` | Filter panel | Category, price, distance, open now, amenities, applied chips, clear all, live count, zero-result message. |
| `wireframes/03-place-profile.html` | Place profile (desktop) | Gallery, six information groups with chips, crowd section, actions, back to results. |
| `wireframes/03-place-profile-mobile.html` | Place profile (mobile) | Single-column profile with a pinned crowd group. |
| `wireframes/04-compare.html` | Compare | 2-3 columns, shared rows, chips in every cell, differences highlighted, decide and save, behaviour messages. |
| `wireframes/05-login.html` | Login and sign-up | Login and sign-up forms with inline validation, benefits text, guest prompt for saving. |
| `wireframes/06-saved.html` | Saved places and comparisons | Two tabs, lists with remove/open, empty states, guest redirect. |
| `wireframes/07-crowd-report.html` | Crowd report form | Quiet / Moderate / Busy form, automatic time, label note, confirmation, guest state. |
| `wireframes/08-states.html` | System states | Empty results, loading, error with retry, Not available, stale crowd, simulated data. |
| `wireframes/_template.html` | Template | Not a screen: frames, header, chips and callout style to copy. |

## 3. Sitemap and navigation

```mermaid
flowchart TD
    H["App header (every screen): logo, search, login / user menu"]
    EX["01 Explore: map + results list"]
    FP["02 Filter panel"]
    PP["03 Place profile"]
    CMP["04 Compare"]
    LG["05 Login and sign-up"]
    SV["06 Saved: places and comparisons"]
    CR["07 Crowd report form"]
    ST["08 System states: empty, loading, error, stale, Not available"]

    H -->|logo| EX
    H -->|search| EX
    H -->|Log in| LG
    H -->|user menu: Saved| SV
    LG -->|success| EX
    LG -->|success after guest prompt| PP

    EX -->|Filters button| FP
    FP -->|Show results / close| EX
    EX -->|click pin or card| PP
    EX -->|tick Compare, 2 or more| CMP
    PP -->|Back to results, filters kept| EX
    PP -->|Add to comparison| CMP
    PP -->|Save, logged in| SV
    PP -->|Save, guest| LG
    PP -->|Report crowd level, logged in| CR
    PP -->|Report crowd level, guest| LG
    CR -->|Submit / Cancel| PP
    CMP -->|click name or Choose this place| PP
    CMP -->|Add another place| EX
    CMP -->|Save comparison, logged in| SV
    CMP -->|Save comparison, guest| LG
    SV -->|Open place| PP
    SV -->|Open comparison| CMP

    EX -.->|no results, loading, error| ST
    PP -.->|missing or stale data| ST
    ST -.->|Clear search / Try again| EX
```

Navigation rules: guests can use Explore, Filter panel, Place profile and Compare. Save, Saved and Report crowd level need login; a guest sees the prompt in `05-login.html` (state C) or `07-crowd-report.html` (state C) and returns to the same place after logging in.

## 4. Usability rationale per screen

### 01 Explore

- **Visibility of system status:** The results count, active filter count and the selected pin/card highlight always show what the system is currently showing.
- **Match between system and the real world:** Cards use everyday facts (price as $ signs, distance in km, open/closed, crowd as Quiet/Moderate/Busy).
- **Consistency and standards:** Zoom controls, the filter button and the compare checkbox look and sit in the same place on desktop and mobile.
- **Recognition rather than recall:** Everything needed to choose a place (price, distance, status, crowd, label) is on the card, so users do not have to open each place.
- **Flexibility and efficiency of use:** Users can browse on the map or in the list, sort, and compare directly from the card.
- **Aesthetic and minimalist design:** Each card shows only the facts needed to shortlist a place; the details live on the profile.

### 02 Filter panel

- **Visibility of system status:** The live count and map update show the effect of every change right away.
- **User control and freedom:** Each applied filter has its own remove button, and Clear all resets everything.
- **Error prevention:** Only valid choices are offered (price 1-4, distance slider with a unit, fixed amenity list).
- **Help users recover from errors:** The zero-result message names the filter to relax and shows how many places it would give.
- **Recognition rather than recall:** Applied filters stay visible as chips, so users do not have to remember what is on.

### 03 Place profile

- **Match between system and the real world:** Groups follow how people think about a venue: where, when, how to reach, how much, what is there, how busy.
- **Visibility of system status:** Every group shows its data-quality chip and age, and open/closed status is computed from today's hours.
- **User control and freedom:** Back to results keeps filters, sort and map position.
- **Consistency and standards:** All groups use the same heading + chip layout, so users learn it once.
- **Help users recover from errors:** A missing value is shown as Not available with a short explanation instead of a blank space.

### 04 Compare

- **Recognition rather than recall:** Venues sit side by side with identical rows, so nothing needs to be remembered between pages.
- **Flexibility and efficiency of use:** Highlight differences lets users skip the rows that are the same.
- **Error prevention:** A 4th place is blocked with an explanation, and one place alone cannot be compared.
- **User control and freedom:** Every column can be removed and a place can be added at any time.
- **Consistency and standards:** The same chip appears in every cell, including the Not available cells.

### 05 Login and sign-up

- **Match between system and the real world:** The page explains in plain words what an account gives (saving and reporting) and that browsing needs none.
- **Error prevention:** Labels are always visible and the password rule is stated before it is broken.
- **Help users recover from errors:** Inline messages say what is wrong and how to fix it, including the existing-email case.
- **Flexibility and efficiency of use:** One switch between Log in and Sign up, and the guest prompt returns users to what they were doing.
- **Consistency and standards:** Standard form patterns: label above field, primary button, link to the other mode.

### 06 Saved

- **Recognition rather than recall:** Saved places and comparisons are listed with photo, facts and chip so users do not need to remember them.
- **User control and freedom:** Remove and Delete are available on every item, with Undo or confirmation.
- **Visibility of system status:** Tab counts show how many items are saved; saved items show their current labels.
- **Help users recover from errors:** Empty states say what is missing and offer the next step.

### 07 Crowd report

- **Match between system and the real world:** Each choice has a plain description (for example, hard to find a seat).
- **Visibility of system status:** The time of the report is shown before sending and a confirmation appears after.
- **Error prevention:** Only three choices exist and the timestamp is automatic, so users cannot send invalid or backdated data.
- **Consistency and standards:** The user-reported chip used in the preview is the same chip used everywhere else.
- **User control and freedom:** Cancel is always available.

### 08 System states

- **Visibility of system status:** Skeletons show that content is loading without layout jumps.
- **Help users recover from errors:** Error and empty states use plain language and one clear action (Try again, Clear search).
- **Match between system and the real world:** Stale and Not available use ordinary words, not codes.
- **Consistency and standards:** Not available, stale and simulated use the same chip as the rest of the app.

## 5. How data trust is shown

The data-quality label chip is defined **once**, in `wireframes/_template.html` (CSS class `.chip`), and reused unchanged on every screen. It is a small pill with an icon, the label name, and the update time where relevant. It never relies on colour alone: each label has its own icon and its own border style, so it also works in greyscale and for colour-blind users.

| Label (API value) | Icon | Border / fill | Text shown | Update time shown |
|---|---|---|---|---|
| `verified` | ✓ | solid border, white | Verified, 12 Nov | Yes (date of confirmation) |
| `estimated` | ≈ | dotted border, light grey | Estimated, 1 Nov | Yes |
| `user_reported` | ✎ | dashed border, grey | User-reported, 25 min ago | Yes (relative time for crowd reports) |
| `simulated` | ◌ | striped fill | Simulated, 1 Nov | Yes |
| `unavailable` | – | filled grey, no border | Not available | No |
| stale crowd (variant of `user_reported`) | ◔ | thick dashed border | User-reported, 3 h ago · Stale | Yes |

Rules applied in the wireframes:
- Every information group on the profile and every cell in the comparison has its own chip (FR-11, FR-14).
- Missing data is shown as **Not available**, in place of the value, never hidden and never guessed (FR-12).
- Crowd levels always show the age of the report. After the staleness threshold (assumed 2 hours) the chip becomes the stale variant and the level is greyed out; it is never called "live" or "now" (FR-19).
- Simulated data always carries the simulated chip (FR-20).
- On list cards the chip is the same chip, shown once for the weakest label among the facts on the card (order from weakest: unavailable, simulated, estimated, user-reported, verified). This is a design decision and is open for the team to confirm.

## 6. Traceability: screens to requirement IDs

Collected from the callout legends in each wireframe file.

| Screen | Wireframe files | Functional requirements covered | NFRs referenced |
|---|---|---|---|
| 01 Explore | `01-explore.html`, `01-explore-mobile.html` | FR-1, FR-2, FR-3, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-10, FR-11, FR-12, FR-13, FR-15, FR-16, FR-19, FR-20 | - |
| 02 Filter panel | `02-filter-panel.html` | FR-2, FR-4, FR-5, FR-6, FR-7, FR-8, FR-9, FR-12 | NFR-3, NFR-4 |
| 03 Place profile | `03-place-profile.html`, `03-place-profile-mobile.html` | FR-2, FR-7, FR-9, FR-10, FR-11, FR-12, FR-13, FR-16, FR-18, FR-19, FR-20 | - |
| 04 Compare | `04-compare.html` | FR-11, FR-12, FR-13, FR-14, FR-17, FR-19, FR-20 | - |
| 05 Login and sign-up | `05-login.html` | FR-15, FR-16, FR-17, FR-18 | NFR-1 |
| 06 Saved | `06-saved.html` | FR-11, FR-15, FR-16, FR-17 | - |
| 07 Crowd report | `07-crowd-report.html` | FR-11, FR-15, FR-18, FR-19 | - |
| 08 System states | `08-states.html` | FR-2, FR-3, FR-9, FR-11, FR-12, FR-19, FR-20 | NFR-3 |

### Check: every Must requirement appears on at least one screen

| FR | Requirement (short) | Priority | Screens |
|---|---|---|---|
| FR-1 | Venues as pins on an interactive map | Must | 01 |
| FR-2 | Results list synchronized with the map | Must | 01, 02, 03, 08 |
| FR-3 | Search venues by text | Must | 01, 08 |
| FR-4 | Filter by category | Must | 01, 02 |
| FR-5 | Filter by price range | Must | 01, 02 |
| FR-6 | Filter by distance | Should | 01, 02 |
| FR-7 | Filter by open now | Must | 01, 02, 03 |
| FR-8 | Filter by amenities | Should | 01, 02 |
| FR-9 | Applied filters visible and removable | Must | 01, 02, 03, 08 |
| FR-10 | Venue profile page | Must | 01, 03 |
| FR-11 | Data-quality label on every group | Must | 01, 03, 04, 06, 07, 08 |
| FR-12 | Missing data shown as Not available | Must | 01, 02, 03, 04, 08 |
| FR-13 | Compare 2-3 venues | Must | 01, 03, 04 |
| FR-14 | Comparison view rows and columns with labels | Must | 04 |
| FR-15 | Register, log in and log out | Must | 01, 05, 06, 07 |
| FR-16 | Save and unsave places | Must | 01, 03, 05, 06 |
| FR-17 | Save a comparison and open it later | Should | 04, 05, 06 |
| FR-18 | Submit a crowd report | Must | 03, 05, 07 |
| FR-19 | Crowd info with source, time, stale marking | Must | 01, 03, 04, 07, 08 |
| FR-20 | Simulated data always labelled | Must | 01, 03, 04, 08 |

**Result:** all 17 Must requirements (FR-1, FR-2, FR-3, FR-4, FR-5, FR-7, FR-9, FR-10, FR-11, FR-12, FR-13, FR-14, FR-15, FR-16, FR-18, FR-19, FR-20) appear on at least one screen (verified by script). The Should requirements (FR-6, FR-8, FR-17) are also covered.

Not covered by a screen on purpose: logout (FR-15) is part of the user menu in the header and is described in the legend of `01-explore.html` (callout 2). Out of scope and not designed: the "Ask About This Place" chat, booking and payment, and AI recommendations.
