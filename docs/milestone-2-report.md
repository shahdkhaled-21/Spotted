# Spotted: Milestone 2 Report (draft skeleton)

**Status:** Skeleton written on 20 Nov 2026. Nothing below is final until it has been checked against the running app.
**How to read the gaps.** **[CHECK]** means the statement comes from the plan and must be confirmed in the running app. **[MISSING]** means a figure, number or result that does not exist yet. Remove every marker before submitting.
**Format:** same as the Milestone 1 report: short bullet points, full names before abbreviations, figures with captions, no names of who did what, no pull-request notes.

---

Alexandria University
Faculty of Engineering
Computer and Systems Engineering Department
Human Computer Interaction
Milestone 2 Report

**Project Title:** Spotted

**Team members:**

| Name | Identification (ID) |
|---|---|
| Shahd Khaled Abdel-Mohsen Mansour | 24010333 |
| Nesma Ashraf Saied Mohamed | 24010773 |
| Nada Mohamed Mohamed Mamdouh | 24010771 |
| Shams Alaa Ali Ghobashy | 24010328 |
| Mai Khalifa Ibrahim Mohamed Draz | 24010760 |

## Objective of Milestone 2

- Turn the separate frontend (mock data) and backend into one working application on a real PostgreSQL database, with an interactive map and synchronised list, search and filters, place profile pages and login. **[CHECK]**

## 1. What was built

- **Map and list:** every venue is a pin on the Leaflet map of Alexandria; selecting a pin highlights its list card, and selecting a card highlights its pin. **[CHECK]**
- **Search and filters:** text search, category, price level, maximum distance, "open now" and amenities. Map and list update together. **[CHECK]**
- **Filter chips:** applied filters appear as chips that can be removed one by one or all at once. **[CHECK]**
- **"Open now" notice:** the app tells the user how many places were left out because their opening hours are not available. **[CHECK]**
- **Place profile:** every information group shows its data-quality label and update time; missing data shows "Not available"; unknown hours show "Can't tell if it is open"; an old crowd report shows "Out of date". **[CHECK]**
- **Shared states:** loading, empty, error and page-not-found screens used across the app. **[CHECK]**
- **Login:** register, log in, log out; the session survives a page reload. **[CHECK]**
- **Backend:** the API now runs under one `/api` prefix and follows the shared API contract; the filter list endpoints (categories, amenities) and the `/me` endpoint exist. **[CHECK]**
- **Backend endpoints for Milestone 3:** saved places, comparisons and crowd reports are mounted and tested; their screens come in Milestone 3. **[CHECK]**
- **Documents:** API contract, technology decisions and requirements updated. Password hashing is `bcryptjs` (cost 10).

## 2. Screenshots

All **[MISSING]** until the app runs against the real database. Take them on a fresh run.

- Figure 1: Explore page with filters applied, chips visible, map and list showing the same venues. **[MISSING]**
- Figure 2: A selected pin and its highlighted list card. **[MISSING]**
- Figure 3: Place profile with a label on every group and one "Not available" group. **[MISSING]**
- Figure 4: Place profile with an "Out of date" crowd report. **[MISSING]**
- Figure 5: Login and sign-up screen. **[MISSING]**
- Figure 6: Header showing the user's name after login. **[MISSING]**

## 3. Test results

- Source: `docs/test-plan-m2.md`. Run date: **[MISSING]**.
- Manual tests: **[MISSING]** of 38 run; passed **[MISSING]**, failed **[MISSING]**, blocked **[MISSING]**.
- Accessibility checks: **[MISSING]** of 9 run. Lighthouse or axe scores for Explore, Place profile and Login: **[MISSING]**.
- Responsiveness at 360, 768, 1280 and 1920 px: **[MISSING]**.
- Backend: typecheck and automated tests. Number passed: **[MISSING]** (Milestone 1 had 29 core tests and 10 more for saved places, comparisons and crowd reports).
- Frontend: lint and production build. **[MISSING]**
- Defects found and fixed: **[MISSING]**. Open defects of priority Must: **[MISSING]**.

## 4. Data

- All development venue data is fictional placeholder data and is labelled that way.
- Study area in Alexandria: **[MISSING]** (open question OQ-8).
- Real venues collected so far: **[MISSING]** of the target 20 to 40. Rows that passed the template check: **[MISSING]**.

## 5. Status and next steps (Milestone 3)

- **Requirement status:** see Section 1.3a of `requirements.md`. Count of Milestone 2 requirements passed: **[MISSING]**.
- **Next:** compare page (2 to 3 places, same rows, labels kept), saved places and saved comparisons pages, crowd report with timestamp, finish collecting the real dataset, run the pilot session and the user test.
- **Decisions still open:** study area (OQ-8); keep react-leaflet or switch to plain Leaflet (OQ-9, default: keep); evaluation design with or without a baseline (OQ-3).
- **Not in scope for the whole project:** artificial intelligence recommendations, booking and payment, predictive crowd forecasting.
