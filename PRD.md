# PRD: Open Up (working title)

*A guided journal for anyone who finds it hard to put feelings into words.*

> **Status:** reviewed by the author. Still open: the app's final name (working title: Open Up).

---

## 1. Overview

Open Up is a small, private journaling app that never starts with a blank page. The user picks a feeling from a short list of feeling words. The app then asks a few specific, gentle questions about it, one at a time, with sentence starters and a skip option. Entries are saved on the user's own device, and a simple history shows how their feelings have changed over the past days and weeks. When they're ready, the app can help them turn what they wrote into a message to someone they trust.

It is built as an installable web app (PWA), so it works on a phone and on a laptop, including offline.

## 2. Problem

- Many people find it hard to talk about how they feel, to others and even to themselves. Often the problem is not a lack of feelings but **not knowing where to start** and **not having the words**.
- The reasons vary:
  - they grew up where feelings weren't discussed;
  - they were taught to "just get on with it";
  - they're anxious about being judged;
  - they're simply out of practice.
- Ordinary journaling apps open on an empty text box, which is exactly where these users get stuck. Mood trackers go the other way: a tap on a smiley face, with no help in understanding *why*.
- Unspoken feelings tend to pile up. Over time this can strain relationships and make it harder to ask for support when it's really needed.

## 3. Target users

**Primary:** adults who want to understand and express their feelings better but freeze when asked "how are you, really?"

**Typical users and situations:**
- Someone who grew up in a family or culture where feelings weren't talked about, and wants to learn now.
- A person whose partner says "you never tell me what's going on", and who doesn't know where to begin.
- Someone about to start therapy or counselling, who wants to arrive able to say what's been happening.
- A busy parent, carer or shift worker who needs a 5-minute way to unload at the end of the day.
- A student away from home for the first time, during exams or a lonely stretch.
- Someone going through a change, such as a breakup, a move, a new job or a loss, who has many feelings but no names for them.

**Not designed for (this version):**
- **People in crisis.** The app points them to immediate help instead of trying to handle it.
- **Children and young teenagers.** They would need different wording and safeguards.

**Why this audience:** I chose this audience because I am one of them. I struggle to talk about my own emotions, and this is the kind of app I would need myself. Designing for someone who finds this hard keeps every screen gentle and simple.

## 4. Value

- **No blank page:** structure makes it easy to start.
- **Builds an emotional vocabulary:** naming a feeling more precisely ("lonely" rather than "bad") is itself useful.
- **Private by design:** nothing leaves the device; no account needed.
- **Low pressure:** short answers count, any question can be skipped, and missed days are never punished.
- **A bridge to real conversations:** turn an entry into a message you could send someone, so writing leads to talking.
- **For everyone:** plain language and no jargon. It doesn't assume a diagnosis, a particular culture, or a particular kind of life.

## 5. Scope

### Must-have (for the prototype)

| # | Feature | Description |
|---|---------|-------------|
| M1 | Feeling check-in | Choose a broad feeling group, then a specific feeling word (see section 8). "I'm not sure" is always an option. |
| M2 | Guided questions | 3 questions matched to the chosen feeling, shown **one at a time**, each with a sentence starter and a **Skip** button. |
| M3 | Closing prompt | A final light question, e.g. *"One thing that went okay today."* |
| M4 | Save entries | Each entry stores the date, feeling and answers on the device. |
| M5 | History | A list of past entries by day, showing the feeling for each; tap to read an entry. |
| M6 | Support link | A visible "Need to talk?" link on every screen, leading to emergency and support contacts. |

### Nice-to-have (only if time allows)

| # | Feature |
|---|---------|
| N1 | **"Turn this into a message":** builds a short, editable note from the entry to send a friend, partner, family member or counsellor, with Copy and Share. |
| N2 | Weekly summary: how often each feeling group appeared in the past 7 days. |
| N3 | Gentle daily reminder (works on phones only after the app is installed). |
| N4 | Export all entries as a text file; delete one entry or all of them. |
| N5 | Optional AI follow-up question: opt-in only, with a clear note on where the text is sent. |
| N6 | Support contacts chosen by the user's country or region. |
| N7 | Other languages for the interface and questions. **Next feature to build.** |
| N8 | **PIN lock** for shared devices: the app asks for a 4–6 digit PIN when it opens and after a minute in the background. **Built.** |

### Out of scope

- User accounts, cloud sync, sharing or social features.
- Diagnosis, therapy, or advice on mental health conditions.
- Streaks, scores or anything that makes missing a day feel like failing.

## 6. Main user flow

1. **Open the app.** The home screen shows a "Start today's entry" button, a link to past entries and the "Need to talk?" button.
2. **Pick a feeling group:** Low, Tense, Angry, Calm, Mixed or Good, or "I'm not sure".
3. **Pick a specific feeling word** from that group, or keep the broad feeling.
4. **Answer 3 questions**, one per screen, each with a sentence starter. The user can type, use a starter, or Skip.
5. **Closing prompt**, then **Save**.
6. **Confirmation screen:** "Saved. Thank you for checking in." with options to turn the entry into a message or see past entries.
7. **History:** entries grouped by date, each showing its feeling word; tap to read it.

**Inputs:** a feeling group, a feeling word, and free-text answers (each optional).
**Outputs:** a saved entry; a history of entries with feelings over time; optionally, a message draft.

## 7. Rules and behaviour

- Questions appear **one at a time**, never as a long form.
- **Every question is optional.** An entry can be saved with only a feeling chosen.
- Questions are picked from the bank for the chosen feeling group; the app avoids repeating the previous entry's questions for the same group where possible.
- More than one entry per day is allowed.
- No streak counter and no "you missed a day" messages.
- The message helper only creates a draft. The user edits it and decides whether to send it, and to whom.
- All data stays on the device (browser storage). Clearing the browser data deletes the journal; the app says this.
- **PIN lock (optional):** the user can set a 4–6 digit PIN. Only a salted hash of it is stored. After 5 wrong tries the app waits 30 seconds. A forgotten PIN can't be recovered: the only reset is deleting all entries, and the app says so. The lock is a privacy screen against someone picking up the device; it does not encrypt the entries.

## 8. Content: feelings and questions

**Feeling groups and words** (reviewed). Six groups, set out as pairs on screen. Angry and Calm sit side by side as opposites: anger is one of the hardest feelings to say out loud, and Calm gives the quiet kind of good its own place next to the energetic "Good". Hurt is part of Low.

| Group | Feeling words |
|-------|---------------|
| Low | tired, sad, lonely, hurt, rejected, left out, disappointed, numb |
| Tense | stressed, anxious, overwhelmed, nervous, restless |
| Angry | frustrated, irritated, annoyed, resentful, fed up |
| Calm | peaceful, content, rested, safe, relieved |
| Mixed | unsure, mixed, bored, distracted, calm-ish |
| Good | happy, proud, grateful, hopeful, excited |

**Example questions.** The current bank has 6–8 questions per group, kept as they are for the prototype and to be refined after testing with users (T7). They should work for anyone, whatever their age, job or situation:

- *Low:* "If something or someone hurt you, what happened?" (starter: *"It hurt when…"*) · "What's one moment today you keep replaying?" (starter: *"I keep thinking about…"*) · "What would have made today 10% easier?" · "If this feeling could talk, what would it say?"
- *Tense:* "What's taking up the most space in your head right now?" (starter: *"Right now I'm worried that…"*) · "Which part of it is in your control, and which isn't?" · "What's the smallest next step?"
- *Angry:* "What happened right before you started feeling this way?" (starter: *"It started when…"*) · "What did you need that you didn't get?" · "What would help you cool down a little?"
- *Calm:* "What helped you feel this settled today?" (starter: *"I think it was…"*) · "What did you not have to worry about today?" · "How could you make a little room for this again tomorrow?"
- *Mixed:* "What two things are you feeling at the same time?" (starter: *"Part of me… and part of me…"*) · "What do you wish someone had asked you today?"
- *Good:* "What happened that you want to remember?" (starter: *"Today I…"*) · "Who or what helped make it happen?"

**Closing prompts:** "One thing that went okay today." · "One kind thing you could do for yourself tomorrow."

**Writing guidelines for questions:**
- Use plain words with no therapy jargon.
- Questions should be answerable in one sentence.
- Never assume the user's circumstances (work, studies, family, relationship).
- Never imply the user should feel differently.

## 9. Design and technical requirements

- **Platform:** installable PWA for phones and laptops (web manifest and a service worker for offline use), hosted on GitHub Pages.
- **Stack:** HTML, CSS and JavaScript, with no framework and no build step (confirmed).
- **Storage:** browser storage on the device (localStorage); no backend.
- **Design:** calm and uncluttered; one task per screen; large tap targets; readable text; works one-handed on a phone; light and dark mode.
- **Tone:** warm, plain language; never clinical, never judgmental.
- **Accessibility:** usable with keyboard and screen reader; good colour contrast; no time limits.
- **Privacy:** no external fonts, scripts or analytics, so the app makes no network requests after loading.

## 10. Safety and ethics

- The app is a reflection tool, **not therapy**, and says so once, kindly, on first use.
- The "Need to talk?" button is reachable from every screen. It shows:
  - the emergency number;
  - a crisis line;
  - general mental health support;
  - support for specific groups, such as students;
  - a reminder that someone they trust is also an option.
- **Support contacts depend on where the user lives.** The first version covers **Finland only** (decided). A wider release would let the user choose their country, or link to an international helpline directory (N6). The contacts are re-checked before each demo.
- **The lock screen never blocks help:** the "Need to talk?" button stays available even while the journal is locked.
- No data leaves the device. If N5 (AI) is ever added, it must be opt-in and explain what is sent and where.
- Not intended for under-18s in this version.

## 11. Success tests (acceptance criteria)

| Test | Pass when |
|------|-----------|
| T1 | A new user can complete and save an entry in under 3 minutes without instructions. |
| T2 | Choosing a feeling group shows questions from that group only. |
| T3 | Every question can be skipped, and an entry with only a feeling saves correctly. |
| T4 | Saved entries appear in History with the right date and feeling, and are still there after closing and reopening the app. |
| T5 | The app installs on a phone ("Add to Home Screen") and on a laptop, and opens offline. |
| T6 | The support link is visible from every screen. |
| T7 | Test users of different ages and backgrounds find the questions clear and not assumptive (ask 2–3 people outside your own circle). |
| T8 | With a PIN set, the journal is hidden after reopening the app; the right PIN unlocks it, a wrong one doesn't, and "Need to talk?" still works while locked. |

## 12. Decisions and open questions

| Question | Decision |
|----------|----------|
| What will the app be called? | **Open.** Working title "Open Up" until decided. |
| PIN lock for shared devices? | **Yes, built** (N8): a privacy screen, not encryption. |
| Which countries' support contacts? | **Finland only** for the first version. |
| Next feature to build? | **Other languages** (N7). |

---

*AI use: this PRD was drafted with an AI assistant from the author's notes and decisions, then reviewed and edited by the author.*
