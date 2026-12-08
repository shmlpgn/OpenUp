# Open Up

A private, guided journal for anyone who finds it hard to talk about their feelings. Instead of a blank page, it asks for a feeling first, then a few small, specific questions, one at a time. Every question can be skipped.

Built for the *AI in Expert Work* vibe-coding assignment. See [PRD.md](PRD.md) for the full requirements.

## What it does

- **Feeling check-in:** pick a broad group (Low, Tense, Mixed, Good), then a specific feeling word. "I'm not sure" works too.
- **Guided questions:** three questions matched to the feeling, then a closing prompt. Each has a tap-to-use sentence starter and a Skip button.
- **History:** entries by day, with a 7-day summary of feelings. Open any entry to read it again.
- **Turn into a message:** turns an entry into an editable message you could send someone. Copy or share it; nothing is sent automatically.
- **Need to talk?:** emergency, crisis and support contacts (currently for Finland), reachable from every screen.
- **PIN lock:** optional 4–6 digit PIN for shared devices. It hides the journal; it doesn't encrypt it, and a forgotten PIN can only be reset by deleting all entries.
- **Your data, your device:** entries live only in this browser. Download them as a text file, or delete one or all.
- **Installable and offline:** works as an app on a phone or laptop (PWA).

## Run it on your computer

The app is plain HTML, CSS and JavaScript with no build step. It needs to be served over `http://` for the offline feature (the service worker) to work.

```bash
cd docs
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` directly also works, but without offline support.

## Put it online (GitHub Pages)

1. Push this folder to a GitHub repository.
2. In the repository, go to **Settings → Pages**.
3. Under *Build and deployment*, choose **Deploy from a branch**, branch **main**, folder **/docs**, and save.
4. After a minute the app is live at `https://<your-username>.github.io/<repository-name>/`.

The app lives in `docs/` (rather than `src/`) because GitHub Pages can only publish from the repository root or a folder named `docs`.

## Install it like an app

- **Android (Chrome):** open the link → menu → **Install app**.
- **iPhone (Safari):** open the link → Share → **Add to Home Screen**.
- **Laptop (Chrome or Edge):** click the install icon at the right of the address bar.

Each device keeps its own journal; entries do not sync between devices.

## Project structure

```
open-up/
├── PRD.md                  requirements (what to build and why)
├── diagram.png / .pdf      user-flow diagram
├── diagram.drawio          the same diagram, editable in draw.io
├── TASKS.md                development checklist
├── README.md               this file
└── docs/                   the app
    ├── index.html          page shell: header and support button
    ├── styles.css          all styling, light and dark mode
    ├── questions.js        feeling words and question bank (edit this!)
    ├── app.js              screens, navigation and storage
    ├── manifest.webmanifest   app name and icons for installing
    ├── sw.js               service worker: caches files for offline use
    └── icons/              app icons
```

## Changing the questions

All feelings and questions are in `docs/questions.js`. Each question has a prompt (`q`) and a sentence starter (`starter`). Add, remove or rewrite them freely; the app picks 3 per entry and avoids repeating last time's questions for the same feeling.

After editing any file, change `CACHE = "openup-v1"` in `docs/sw.js` to a new name (e.g. `openup-v2`) so installed copies pick up the update.

## Testing

The success tests from the PRD, and how to check them:

| Test | How to check |
|------|--------------|
| T1 | Ask someone new to write an entry without help; time it (target: under 3 minutes). |
| T2 | Pick "Tense"; all three questions should be from the Tense list in `questions.js`. |
| T3 | Start an entry and press Skip on every question; it should still save. |
| T4 | Save an entry, close the app completely, reopen it; the entry is in History. |
| T5 | Install the app, turn on airplane mode, open it; it should still work. |
| T6 | The "Need to talk?" button is visible at the top of every screen. |

## Privacy and safety

- No accounts, no server, no analytics, no external fonts or scripts: nothing leaves the device.
- Entries are stored in the browser's localStorage. Clearing browser data deletes them, and the app says so.
- Open Up is a reflection tool, not therapy, and says so on first use.
- **Support contacts** (`supportScreen` in `docs/app.js`) were checked in December 2026. Services change; check them again before presenting:
  - Emergency: 112
  - MIELI Crisis Helpline (Finnish, 24/7): 09 2525 0111; English-language support from MIELI is by appointment: <https://mieli.fi/en/>
  - FSHS / YTHS: <https://www.yths.fi/en/>
  - Nyyti ry: <https://www.nyyti.fi/en/>

## AI use

Planning documents and code were drafted with an AI assistant (Claude) from the author's ideas and decisions, then reviewed, tested and edited by the author.
