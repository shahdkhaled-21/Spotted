# Spotted: User-Test Materials (Milestone 3 preparation)

**Status:** Draft, written in Milestone 2 (20 Nov 2026). Nothing here has been piloted yet.
**Based on:** `docs/requirements.md`, Section 1.2 (user tasks) and Section 1.5 (evaluation plan).
**Design:** single-condition test. Every participant does the practice task and then all six tasks in Spotted. About 56 minutes per session.

**How to read the gaps.** Anything the team still has to decide is marked **[MISSING: ...]**. Do not hand a page to a participant while it still contains one.

## Contents

1. Before each session (checklist)
2. Consent form
3. Briefing (read aloud, one page)
4. Task cards (given to the participant)
5. Questions after each task
6. NASA Task Load Index sheet
7. Post-session questionnaire
8. Observer sheet and results tables
9. Task order for each participant

---

## 1. Before each session (checklist)

Taken from the evaluation plan, Section 4.

- [ ] Reset the test account (no personal data). It is used for the login steps in T-3 and T-6.
- [ ] Fix the **start point** on the map. **[MISSING: start point coordinates and name, depends on the study area (OQ-8)]**
- [ ] Fix the **test time** used for "open right now" and "open Friday afternoon". **[MISSING: test time, see assumption A-2 in `requirements.md`]**
- [ ] Make sure fresh crowd reports exist (some user-reported within the last 120 minutes, one Quiet or Moderate nearby for T-5, one venue with old or simulated crowd data for T-5).
- [ ] Check every best answer against the current dataset (the best answers depend on the data).
- [ ] Screen recording ready (screen only, no camera, no audio of the person).
- [ ] Printed: consent form, task cards, rating sheets, NASA-TLX sheet, questionnaire, observer sheet.
- [ ] Timer ready. A task stops at **6 minutes**.
- [ ] Browser: privacy extensions that remove the Referer header are off (the map tiles would be blocked).

---

## 2. Consent form

**Study:** Spotted, a web app that helps people decide where to go (cafés, restaurants, study spaces).
**Course:** Human Computer Interaction, Faculty of Engineering, Alexandria University.
**Researchers:** Spotted project team. **[MISSING: name and contact of the team member the participant can contact]**

**What you will do.** You will use the Spotted prototype to complete six short tasks, about 5 minutes each. You will answer a few questions after each task and fill in two short forms at the end. The whole session takes about one hour.

**What we record.**
- Your screen while you use Spotted (no camera, no audio of you).
- Your answers to the questions.
- Notes by the observer.

**Your privacy.**
- You get an anonymous code (for example P01). We do not store your name, phone number or other personal data with the results.
- The screen recording is used only to measure time and count clicks. It is deleted after we have coded it.
- Results are reported for the whole group, never for one person.

**Your rights.**
- Taking part is voluntary.
- You can stop at any time, without giving a reason.
- We are testing the app, not you. There are no wrong answers.

**Please know.** Spotted is a prototype. Some of the venue information may be simulated, and the app labels it that way.

I have read the information above, my questions were answered, and I agree to take part.

| | |
|---|---|
| Participant code | |
| Signature | |
| Date | |
| I agree to the screen recording | Yes / No |

---

## 3. Briefing (read aloud, about 3 minutes)

> Thank you for helping us. We are students testing a web app called Spotted. It helps people decide where to go.
>
> You will get six short situations on cards. For each one, read the card, say "start", and use the app to decide where to go. When you have decided, tell me your choice out loud.
>
> A few rules. I cannot help you during a task, and I will not answer questions about how the app works. Please do not think aloud while you work, because we are measuring how long a decision takes. I will ask you about your experience after each task.
>
> Each task stops after 6 minutes. If you reach the limit, that is fine. It tells us about the app, not about you.
>
> The venues in the app are for this study. Some information may be simulated, and the app says so.
>
> You can stop at any time. Do you have any questions before we start with a practice task?

**Practice task (not scored, about 3 minutes).** **[MISSING: practice scenario. It must use a different venue set or different filters from the six tasks, and must not reveal any best answer.]**

---

## 4. Task cards (given to the participant, one card per task)

Print one task per card. Show only the scenario. Do not show the expected path or the best answer. Replace the venue names in brackets once the real dataset exists. **[MISSING: real venue names for Venue A, B, C and D (from the dataset)]**

**Task card T-1**
You and three friends want to study tonight somewhere with Wi-Fi and power outlets for laptops. It has to stay open until at least 10 PM and cost little. Choose where to go.

**Task card T-2**
You are down to three places for Saturday: [Venue A], [Venue B] and [Venue C]. You need one that fits a group of four, has Wi-Fi, and is the cheapest of the three. Decide which one to take your friends to.

**Task card T-3**
Your friends will only reply tomorrow. Pick the two most promising cafés for a Friday afternoon with outdoor seating, and make sure you can get back to your comparison and your favourite later without searching again.

**Task card T-4**
You are leaving work now and meeting two friends in a few minutes. You want somewhere within walking distance that is open right now, mid-priced, and not packed at the moment. Choose where to go.

**Task card T-5**
A friend suggests [Venue D] near you, but you want to be sure it won't be crowded and that what you read about it can be trusted. Decide whether you will go there or choose another nearby place instead.

**Task card T-6**
It's your friend's birthday dinner for three of you and you have no place in mind. You want a restaurant that is not expensive, is within about 3 km of where you are, and has outdoor seating. Choose one and keep it so you can find it again on the day.

**Start point card.** Give the participant the start point and test time where a task needs them (T-4, T-6, and "tonight" in T-1). **[MISSING: wording of the start point card]**

**Venue list card.** If the baseline extension is run, give the list of venue names of the study area (OQ-4). **[MISSING: list of venue names]**

---

## 5. Questions after each task

Ask right after the participant says their final choice. Record the answers on the observer sheet.

**Confidence (main measure).**
How confident are you in your choice?

| 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|
| Not at all | | | | | | Completely |

**Trust (supporting measure).**
How much do you trust the information you used to decide?

| 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|
| Not at all | | | | | | Completely |

**For T-2 and T-5 only (observer records, Yes or No).**
Did the participant notice and correctly explain the "Not available", "Simulated" or "Out of date" label?

---

## 6. NASA Task Load Index (raw TLX)

Give this once, after the last task. Rate each item by marking a line from 0 to 100. A higher number is always worse, including Performance.

| Subscale | Question | Left end (0) | Right end (100) |
|---|---|---|---|
| Mental demand | How much thinking, deciding and remembering did the tasks need? | Very low | Very high |
| Physical demand | How much physical activity (clicking, scrolling, tapping) did the tasks need? | Very low | Very high |
| Temporal demand | How hurried or rushed did you feel? | Very low | Very high |
| Performance | How successful were you in doing what you were asked to do? | Perfect | Failure |
| Effort | How hard did you have to work to reach your level of performance? | Very low | Very high |
| Frustration | How insecure, discouraged, irritated, stressed or annoyed did you feel? | Very low | Very high |

**Scoring.** Raw TLX = the mean of the six ratings. **[MISSING: decide whether to use 5-point steps (21 marks) on the printed scale]**

---

## 7. Post-session questionnaire

**1.** Which of these did you find most useful? (choose up to two)
- [ ] The map
- [ ] The filters
- [ ] The data labels (Verified, Estimated, User-reported, Simulated, Not available)
- [ ] The crowd information and its time
- [ ] Comparing places
- [ ] Saving places

**2.** Was there a moment when you were not sure what the app was telling you? Where?

**3.** How do you usually decide where to go? (apps, people, other)

**4.** Would you use Spotted instead of your usual way? Why or why not?

**5.** What is the one thing you would change?

**6.** Anything else you would like to tell us?

**Debrief (5 minutes).** Explain that some venue data was simulated, answer questions, and thank the participant. **[MISSING: decision on any thank-you gift or credit]**

---

## 8. Observer sheet and results tables

Copied from the evaluation plan, Section 6. The Condition column is always "Spotted" in the primary test.

**Quality score (0 to 3).** 3 = best answer. 2 = misses one constraint. 1 = misses two. 0 = misses three or more, a choice outside the dataset, or no choice.

**Decision time.** From the participant saying "start" to the final choice aloud. A timeout is recorded as 360 s and flagged.

**Table 1: per task**

| Participant ID | Condition | Task ID | Start time | End time | Decision time (s) | Chosen venue | Quality score (0 to 3) | Interactions | Confidence (1 to 7) | Trust (1 to 7) | Label noticed (Y/N) | Observer notes |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 | Spotted | | | | | | | | | | | |
| P01 | Spotted | | | | | | | | | | | |
| P01 | Spotted | | | | | | | | | | | |
| P01 | Spotted | | | | | | | | | | | |
| P01 | Spotted | | | | | | | | | | | |
| P01 | Spotted | | | | | | | | | | | |

**Table 2: NASA-TLX per participant**

| Participant ID | Condition | Mental | Physical | Temporal | Performance | Effort | Frustration | Raw TLX (mean) |
|---|---|---|---|---|---|---|---|---|
| P01 | Spotted | | | | | | | |

**Table 3: usability problems (coded after the sessions)**

| # | Problem | Task | Participants affected | Theme | Severity (1 minor, 2 serious, 3 blocks the task) |
|---|---|---|---|---|---|
| 1 | | | | | |

**Targets to compare with** (provisional, confirmed after the pilot): at least 90% of tasks end before 6 minutes; at least 80% of choices score 3; median confidence of at least 5; median raw TLX of 40 or less. Interactions are reported without a target.

---

## 9. Task order for each participant

The order is random for each participant, so no task is always first or last. It was generated once with a fixed seed (2026) so the team can repeat it. Regenerate it if the number of participants changes. The pilot participant is not included and is not scored.

| Participant | Task order | Date and time of session |
|---|---|---|
| P01 | T-5 → T-2 → T-4 → T-6 → T-3 → T-1 | |
| P02 | T-1 → T-2 → T-3 → T-4 → T-6 → T-5 | |
| P03 | T-3 → T-6 → T-4 → T-5 → T-1 → T-2 | |
| P04 | T-5 → T-2 → T-3 → T-6 → T-4 → T-1 | |
| P05 | T-1 → T-5 → T-4 → T-2 → T-3 → T-6 | |
| P06 | T-2 → T-1 → T-5 → T-4 → T-6 → T-3 | |
| P07 | T-4 → T-2 → T-5 → T-1 → T-3 → T-6 | |
| P08 | T-1 → T-5 → T-6 → T-2 → T-4 → T-3 | |
| P09 | T-6 → T-4 → T-2 → T-5 → T-3 → T-1 | |
| P10 | T-3 → T-2 → T-6 → T-5 → T-4 → T-1 | |
| P11 | T-1 → T-3 → T-2 → T-4 → T-6 → T-5 | |
| P12 | T-2 → T-1 → T-3 → T-6 → T-5 → T-4 | |
