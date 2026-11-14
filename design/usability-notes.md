# Usability notes and data-trust labels

## How to read the wireframes

- One SVG per screen in `design/wireframes/`, grouped by feature. Desktop frames are 1440 x 900 (the grey-bordered area). The **annotations** are written below the frame, in the same file.
- Black numbered circles on the frame match the numbered notes under it. Each note says what the element is for, how it behaves and which requirement IDs (FR-x, NFR-x from `docs/requirements.md`) it satisfies.
- Component names in the notes (`AppHeader`, `CompareTable`, `DataQualityBadge`, ...) are the names used in the frontend.
- All venue names are **fictional placeholders** and say "(fictional)". Labels in the wireframes exist to show every state. They do not mean anything was verified.
- The wireframes are greyscale on purpose. Meaning is carried by text, icon and outline style, never by colour alone. Red is used only for error text, and every error also starts with "!" and words.

### The data-quality badge

Drawn exactly as in `requirements.md` Section 1.4 and the frontend's `DataQualityBadge` specification.

| Label | Text | Icon | Outline in greyscale |
|---|---|---|---|
| `verified` | Verified | check in a circle | Solid |
| `estimated` | Estimated | ≈ | Dashed |
| `user_reported` | User-reported | person | Solid, light grey fill |
| `simulated` | Simulated | flask | Dotted |
| `unavailable` | Not available | slashed circle | Grey outline, grey text |

**Full** size (profile, compare): icon, text and date, for example "Verified · 2 Nov 2026". **Compact** size (list cards, saved items): icon and short label only.

## Wireframe files

| File | Screen | Route |
|---|---|---|
| `compare/04-compare.svg` | Compare 2 to 3 places | `/compare?ids=3,5,8` |
| `login-signup/05-login-signup.svg` | Login and sign-up (log in tab and sign-up tab side by side) | `/login`, `/signup` |
| `login-signup/05b-auth-dialog.svg` | Login prompt for guests (dialog on the current page) | dialog |
| `saved-items/06-saved-places.svg` | Saved places | `/saved?tab=places` |
| `saved-items/06b-saved-comparisons.svg` | Saved comparisons | `/saved?tab=comparisons` |
| `crowd-report/07-crowd-report-form.svg` | Crowd report form (dialog on the profile) | dialog |
| `crowd-report/08-states-system.svg` | Empty results, loading, error, page not found | shared states |
| `crowd-report/08b-states-data.svg` | "Not available", crowd states, hours unknown, compare limits, report results, empty saved lists | shared states |

These screens are desktop frames. They are built from single-column blocks, so on phones the Compare table scrolls inside its own container with the row labels fixed (NFR-2) and dialogs become full-width sheets.

Requirement coverage: FR-9, FR-11, FR-12, FR-13a, FR-13b, FR-14, FR-15, FR-16, FR-17, FR-18, FR-19a, FR-19b, FR-20, NFR-1b, NFR-1c, NFR-1d, NFR-4.

Principles used: visibility of system status, recognition over recall, consistency, error prevention, user control and freedom, help users recover from errors, accessibility (NFR-1).

---

## 04 Compare
- **Principles.** *Consistency:* every attribute is in the same row for all places, so the eye compares down a row. *Error prevention:* the limits of 2 to 3 places are explained next to the controls (Add a place is disabled at 3 with a reason; Compare is disabled below 2 with a reason). *Recognition over recall:* row labels stay visible; place names are in every column header. *User control:* Remove on each column, Back keeps the filters.
- **Data-trust labels.** Every cell of the table has its own Full `DataQualityBadge` with date. A missing value stays in its cell as "Not available" (FR-12). Crowd cells show level, age and source, and "Out of date" for reports older than 120 minutes. "Open now" is written only next to verified hours.
- **Accessibility.** The table has real row and column headers, buttons are at least 44 x 44 px, and everything works with the keyboard (Tab through Remove, View profile, Save comparison).

## 05 and 05b Login, sign-up and login dialog
- **Principles.** *Recognition over recall:* visible labels above fields (not placeholders only) and a Show toggle for the password. *Error prevention:* the password rule is shown before the user fails. *Error recovery:* errors are in plain words, under the field that caused them, and typed values are kept. *User control:* "Continue without an account" and "Not now" are always available. *Visibility of system status:* the main button shows "Logging in..." while waiting.
- **Data-trust labels.** None. These screens show no venue data. The dialog repeats the venue name only to say what will be saved.
- **Security wording.** Wrong email and wrong password give the same message.

## 06 and 06b Saved places and saved comparisons
- **Principles.** *Consistency:* places use the same card content as Explore; the two tabs follow one pattern. *Visibility of system status:* counts in the tab names and an undo message after removing. *Error prevention and user control:* Remove is undoable; deleting a comparison asks for confirmation because it cannot be restored. *Recognition over recall:* an unnamed comparison still shows its date and its places.
- **Data-trust labels.** Compact badges on price, hours and crowd in every card. "Not available" and "Out of date" are shown, never hidden. A line explains that saved items always show current data, not a snapshot (API rule 4.5.5).

## 07 Crowd report form
- **Principles.** *Visibility of system status:* a preview shows exactly how the report will appear, including that the time is added automatically. *Error prevention:* Send is disabled until a level is chosen and says why. *Consistency:* it is a dialog like the AuthDialog, with the same close behaviour. *Accessibility:* a radio group with visible labels, large choices, arrow keys, Esc to close, focus returns to the opening button.
- **Data-trust labels.** The preview uses the Full `user_reported` badge with "just now". The form states that reports older than 2 hours are marked "Out of date". The user cannot set the time or the label. The server sets both.

## 08 and 08b States
- **Principles.** *Visibility of system status:* loading skeletons shaped like cards, and messages announced with aria-live. *Help users recover:* every empty or error state names a next step (Clear all filters, Try again, Back to Explore). *Consistency:* the same patterns are used on every screen.
- **Data-trust labels.** `08b-states-data` shows each honest state side by side: "Not available" (a valid state, not an error), "Out of date", "Simulated" (no time shown, never looks live) and unknown opening hours ("Cannot tell if it is open", never "Closed").

---

## Assumptions and points to confirm

1. The one-line helper texts in the crowd form ("Plenty of free seats", "Some free seats", "Hard to find a seat") are a proposal. They define the levels in plain words and must not be taken as measured facts.
2. Deleting a saved comparison asks for confirmation; removing a saved place does not (it can be undone instead).
3. A saved comparison whose venue was later removed from the database shows "This place is no longer available" in that column. The API contract has no venue deletion yet, so this is a safety rule.
4. The Compare page has no "share" button. OQ-7 says sharing is done outside the app, and the link `/compare?ids=` can already be copied from the address bar.
5. Mobile layouts exist only for Explore and Place profile (per the brief). The screens above are described as responsive in the notes but not drawn on 390 x 844.
6. Wireframes were produced as SVG files by script, not in Figma. If Figma is wanted, the SVG files can be imported.
