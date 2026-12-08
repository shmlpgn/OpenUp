# TASKS

Development checklist, mapped to [PRD.md](PRD.md).

## Must-haves

- [x] **M1 Feeling check-in:** four groups, five feeling words each, plus "I'm not sure" and "none of these".
- [x] **M2 Guided questions:** three per entry, matched to the group, one per screen, with sentence starters and Skip.
- [x] **M3 Closing prompt:** a random light closing question.
- [x] **M4 Save entries:** date, feeling and answers saved to localStorage.
- [x] **M5 History:** entries grouped by day; tap to read the full entry.
- [x] **M6 Support link:** "Need to talk?" in the header on every screen.

## Nice-to-haves

- [x] **N1 Turn into a message:** editable draft from an entry, with Copy and Share.
- [x] **N2 Weekly summary:** check-ins per feeling group over the last 7 days.
- [ ] **N3 Daily reminder:** not built (needs notifications; iPhone only after install).
- [x] **N4 Export and delete:** download all entries as .txt; delete one or all (with a second tap to confirm).
- [x] **N8 PIN lock:** 4–6 digits, salted hash, relocks after 1 minute in the background, "forgot PIN" resets the journal.
- [ ] **N7 Other languages:** next feature to build.
- [ ] **N5 AI follow-up question:** not built (would send text off the device; conflicts with the privacy goal unless opt-in).

## Technical

- [x] Installable PWA: manifest, icons, service worker.
- [x] Works offline after the first visit.
- [x] Light and dark mode follow the device setting.
- [x] Keyboard-friendly; the screen heading is focused on each step for screen readers.
- [x] No external requests (system fonts only).

## Before the workshop / presentation (author)

- [x] Fill in the **[YOU]** parts of PRD.md (audience reason, stack, decisions). Still open: the app's name.
- [ ] Rewrite the questions in `docs/questions.js` in your own words (5–8 per group).
- [ ] Re-check the support contacts in `docs/app.js` (see README).
- [x] Make `diagram.png`: the user flow from PRD section 6 (also `diagram.pdf`, and `diagram.drawio` to edit in draw.io).
- [ ] Publish on GitHub Pages and install it on your own phone.
- [ ] Run tests T1–T6 (README → Testing) and note the results.
- [ ] Prepare a 2-minute demo: a "Tense" entry, using a starter, skipping one question, History, Turn into a message, offline.
- [ ] Be ready to explain: why no blank page, why no streaks, why data stays on the device, why AI was left out of the app.
