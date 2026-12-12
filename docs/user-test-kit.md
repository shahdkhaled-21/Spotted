# Spotted: User-Test Kit (Milestone 3)

**Status:** Prepared for pilot and participant sessions.  
**Full printable materials:** See [user-test-materials.md](user-test-materials.md) for the complete consent form, briefing script, six task cards, confidence scale, National Aeronautics and Space Administration Task Load Index (NASA-TLX) sheet, post-session questions, and paper observer sheet.

---

## 1. Session Setup Checklist
- **Participant codes:** `P01` to `P12` (minimum 8 valid sessions, target 10–12; plus 2 pilot sessions before main testing).
- **Session length:** ~30 minutes per participant:
  1. Consent and briefing (3 min)
  2. Practice task (2 min)
  3. Six core tasks (15 min)
  4. NASA-TLX workload form (3 min)
  5. Three open questions (4 min)
  6. Wrap-up and thanks (1 min)
- **Before each participant:**
  - Open the deployed site in a fresh browser profile (or clear `localStorage` and `sessionStorage`).
  - Disable privacy extensions that strip the `Referer` header so map tiles load.
  - Confirm at least 20 real venues are loaded and fresh crowd reports exist (`[MISSING: deployed URL and final study-area start point]`).
  - Verify each task's best answer against the final real dataset (`[MISSING: check once 20+ venues are imported]`).

---

## 2. Built-In Study-Mode Logger (`StudyLogger`)
To measure decision time and interaction counts accurately without relying solely on a stopwatch, the application includes an optional study-mode logger (`frontend/src/components/StudyLogger.tsx`).

### How to use it
1. **Activate study mode:** Open the app with `?study=P01` (replace `P01` with the participant code, e.g. `?study=P02`). Study mode is completely hidden when `?study=` is absent and stores no personal data.
2. **Open/hide the panel:** Press `Ctrl + Shift + L` (or `Cmd + Shift + L` on macOS).
3. **Time each task:**
   - Click **Start T1** (or `T2`–`T6`) when the participant begins reading/working on that task, then hide the panel (`Ctrl + Shift + L`) so it does not distract them.
   - Between Start and Finish, the logger automatically counts **clicks**, **Explore filter changes**, and **page navigations**.
   - Press `Ctrl + Shift + L` and click **Finish task N** as soon as the participant states their final choice.
4. **Export results:** Click **Download results** at the end of the session to save `spotted-study-<code >.csv` with columns:
   `participant,task,start,finish,seconds,clicks,filterChanges,pageChanges,interactions`.
5. **Fallback:** If a device cannot use keyboard shortcuts, use the paper observer sheet in [user-test-materials.md](user-test-materials.md) Section 8.

---

## 3. Pilot Protocol
- Run **2 pilot sessions** with people outside the project team before opening slots `1`–`10`.
- Fix any task-wording ambiguities or blocking bugs the same day before recruiting main participants.
- Record all participant results in one summary table (median and range for decision time, quality score, interactions; mean for confidence `1`–`7` and NASA-TLX workload) and summarize the top 5 usability problems by frequency and severity (`0`–`4`) in `docs/user-test-results.md`.
