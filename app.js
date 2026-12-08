/*
  Open Up: a guided journal for people who find it hard to put feelings into words.
  Plain JavaScript, no frameworks, no server. All entries stay in this browser (localStorage).

  How the code is organised:
    1. Storage: load and save entries
    2. State: what the user is doing right now (the "draft" entry)
    3. Screens: one function per screen, each returns HTML
    4. Actions: what each button does
    5. Start-up: render the first screen, register the service worker
*/

/* ---------- 1. Storage ---------- */
const STORE_KEY = "openup.entries.v1";
const INTRO_KEY = "openup.introSeen";
const PIN_KEY = "openup.pin";            // { salt, hash } of the PIN, never the PIN itself
const RELOCK_AFTER = 60 * 1000;          // lock again after a minute in the background

function loadEntries() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || []; }
  catch (e) { return []; }
}
function saveEntries() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(entries)); return true; }
  catch (e) { return false; }
}
function introSeen() { try { return localStorage.getItem(INTRO_KEY) === "1"; } catch (e) { return true; } }

/* ---------- 2. State ---------- */
let entries = loadEntries();   // all saved entries, oldest first
let screen = "home";           // which screen is showing
let draft = null;              // the entry being written
let openId = null;             // the entry open in the detail or message screen
let confirmDelete = false;     // two-step delete
let lastSavedId = null;
let lastSaveOk = true;
let locked = !!loadPin();      // start locked if a PIN is set
let pinMsg = "";               // message on the lock or PIN screens
let pinFails = 0, pinWaitUntil = 0;
let pinStage = null;           // PIN settings: "new", "confirm", "off"
let pinFirst = "";
let hiddenAt = 0;

const QUESTIONS_PER_ENTRY = 3;
const app = document.getElementById("screen");

function groupById(id) { return FEELING_GROUPS.find(g => g.id === id); }
function entryById(id) { return entries.find(e => e.id === id); }

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

// Pick questions for a group, avoiding the ones used in the last entry of the same group.
function pickQuestions(groupId) {
  const group = groupById(groupId);
  const last = [...entries].reverse().find(e => e.group === groupId);
  const usedLastTime = last ? last.answers.map(a => a.q) : [];
  const fresh = group.questions.filter(q => !usedLastTime.includes(q.q));
  const pool = fresh.length >= QUESTIONS_PER_ENTRY ? fresh : group.questions;
  return shuffle(pool).slice(0, QUESTIONS_PER_ENTRY).map(q => ({ q: q.q, starter: q.starter, a: "" }));
}

function startDraft(groupId, feeling) {
  draft = {
    group: groupId,
    feeling: feeling,
    answers: pickQuestions(groupId),
    closing: { q: CLOSING_PROMPTS[Math.floor(Math.random() * CLOSING_PROMPTS.length)], a: "" },
    step: 0
  };
}

/* ---------- PIN lock ----------
   A privacy screen for shared devices. It hides the journal from someone picking up the device;
   it does not encrypt the entries stored in the browser. */
function loadPin() { try { return JSON.parse(localStorage.getItem(PIN_KEY)); } catch (e) { return null; } }
async function hashPin(pin, salt) {
  const text = salt + ":" + pin;
  if (window.crypto && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 5381; for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;   // fallback when not on https
  return "d" + h.toString(16);
}
async function setPin(pin) {
  const salt = Math.random().toString(36).slice(2, 10);
  try { localStorage.setItem(PIN_KEY, JSON.stringify({ salt, hash: await hashPin(pin, salt) })); return true; } catch (e) { return false; }
}
async function checkPin(pin) { const p = loadPin(); return !!p && (await hashPin(pin, p.salt)) === p.hash; }
const validPin = v => /^\d{4,6}$/.test(v);

/* ---------- 3. Screens ---------- */
const DAY = 24 * 60 * 60 * 1000;

function fmtDate(iso) {
  const d = new Date(iso), today = new Date();
  const same = (a, b) => a.toDateString() === b.toDateString();
  if (same(d, today)) return "Today";
  if (same(d, new Date(Date.now() - DAY))) return "Yesterday";
  return d.toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
}
function fmtTime(iso) { return new Date(iso).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" }); }
function feelingChip(e) {
  return `<span class="chip g-${e.group}">${esc(e.feeling)}</span>`;
}

function homeScreen() {
  const h = new Date().getHours();
  const hello = h < 5 ? "Still up?" : h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening";
  const last = entries[entries.length - 1];
  let html = `<section class="home">
    <p class="eyebrow">${hello}</p>
    <h1 tabindex="-1">How are you, really?</h1>
    <p class="lede">No blank page. Pick a feeling, answer a few small questions, skip anything you like.</p>
    <button class="btn primary big" data-action="start">Start today’s entry</button>`;
  if (last) {
    html += `<p class="muted">Last check-in: ${fmtDate(last.date).toLowerCase()}, feeling ${feelingChip(last)}</p>`;
  }
  html += `<button class="btn" data-action="go" data-to="history">Look back at past entries${entries.length ? ` (${entries.length})` : ""}</button>`;
  html += `<button class="btn ghost small" data-action="pinSettings">${loadPin() ? "PIN lock is on · change or turn off" : "Add a PIN lock for shared devices"}</button>`;
  if (!introSeen()) {
    html += `<div class="note" role="note">
      <p><strong>A private space for your thoughts.</strong> Everything you write stays on this device and is never sent anywhere.</p>
      <p>Open Up is a reflection tool, not therapy. If things feel too heavy, the “Need to talk?” button at the top is always there.</p>
      <button class="btn small" data-action="introOk">Got it</button>
    </div>`;
  }
  return html + `</section>`;
}

function groupScreen() {
  return `<section>
    <p class="eyebrow">Step 1 of 3</p>
    <h1 tabindex="-1">Roughly, how do you feel?</h1>
    <div class="groups">
      ${FEELING_GROUPS.map(g => `<button class="group g-${g.id}" data-action="pickGroup" data-group="${g.id}">
        <strong>${g.name}</strong><span>${g.hint}</span></button>`).join("")}
    </div>
    <button class="btn ghost" data-action="notSure">I’m not sure. Just ask me something.</button>
    <button class="btn ghost" data-action="go" data-to="home">Cancel</button>
  </section>`;
}

function feelingScreen() {
  const g = groupById(draft.group);
  return `<section>
    <p class="eyebrow">Step 2 of 3 · ${g.name}</p>
    <h1 tabindex="-1">Which word fits best?</h1>
    <p class="lede">Close enough is fine. Naming a feeling is a skill, and it gets easier.</p>
    <div class="words">
      ${g.words.map(w => `<button class="word g-${g.id}" data-action="pickFeeling" data-word="${esc(w)}">${esc(w)}</button>`).join("")}
    </div>
    <button class="btn ghost" data-action="pickFeeling" data-word="${g.name.toLowerCase()}">None of these. Just “${g.name.toLowerCase()}”.</button>
    <button class="btn ghost" data-action="go" data-to="group">Back</button>
  </section>`;
}

function questionScreen() {
  const i = draft.step, isClosing = i >= draft.answers.length;
  const item = isClosing ? draft.closing : draft.answers[i];
  const total = draft.answers.length + 1;
  return `<section>
    <p class="eyebrow">Step 3 of 3 · Question ${i + 1} of ${total} · feeling ${feelingChip(draft)}</p>
    <div class="dots" aria-hidden="true">${Array.from({ length: total }, (_, k) => `<i class="${k <= i ? "on" : ""}"></i>`).join("")}</div>
    <h1 tabindex="-1">${esc(item.q)}</h1>
    ${item.starter ? `<button class="starter" data-action="starter">Start with: “${esc(item.starter)}”</button>` : ""}
    <label for="answer" class="sr">Your answer</label>
    <textarea id="answer" rows="6" placeholder="A few words is enough.">${esc(item.a)}</textarea>
    <div class="row">
      <button class="btn ghost" data-action="back">Back</button>
      <span class="spacer"></span>
      <button class="btn" data-action="skip">Skip</button>
      <button class="btn primary" data-action="next">${isClosing ? "Save entry" : "Next"}</button>
    </div>
  </section>`;
}

function savedScreen() {
  const e = entryById(lastSavedId);
  return `<section class="center">
    <div class="tick" aria-hidden="true">✓</div>
    <h1 tabindex="-1">Saved. Thank you for checking in.</h1>
    ${lastSaveOk ? "" : `<p class="error" role="alert">This entry couldn't be stored permanently: your browser's storage seems to be full or turned off. It will be lost when you close the app.</p>`}
    <p class="lede">You named a feeling: ${e ? feelingChip(e) : ""}. That counts.</p>
    <button class="btn primary" data-action="message" data-id="${e ? e.id : ""}">Turn this into a message to someone</button>
    <button class="btn" data-action="go" data-to="history">See past entries</button>
    <button class="btn ghost" data-action="go" data-to="home">Done</button>
  </section>`;
}

function weekSummary() {
  const since = Date.now() - 7 * DAY;
  const week = entries.filter(e => new Date(e.date).getTime() >= since);
  if (!week.length) return "";
  const counts = FEELING_GROUPS.map(g => ({ g, n: week.filter(e => e.group === g.id).length }));
  const max = Math.max(...counts.map(c => c.n));
  return `<div class="week">
    <p><strong>Past 7 days:</strong> ${week.length} check-in${week.length === 1 ? "" : "s"}</p>
    <div class="bars">${counts.map(c => `<div class="bar"><span class="fill g-${c.g.id}" style="height:${max ? Math.round(c.n / max * 100) : 0}%"></span><small>${c.g.name}<br>${c.n}</small></div>`).join("")}</div>
  </div>`;
}

function historyScreen() {
  let html = `<section>
    <p class="eyebrow">Your journal</p>
    <h1 tabindex="-1">Looking back</h1>`;
  if (!entries.length) {
    return html + `<p class="lede">Nothing here yet. Your first entry will appear here.</p>
      <button class="btn primary" data-action="start">Start an entry</button></section>`;
  }
  html += weekSummary();
  // Group entries by day, newest first
  const byDay = {};
  [...entries].reverse().forEach(e => { const k = new Date(e.date).toDateString(); (byDay[k] = byDay[k] || []).push(e); });
  Object.keys(byDay).forEach(k => {
    html += `<h2>${esc(fmtDate(byDay[k][0].date))}</h2><ul class="list">`;
    byDay[k].forEach(e => {
      const first = e.answers.find(a => a.a.trim());
      html += `<li><button class="item" data-action="open" data-id="${e.id}">
        ${feelingChip(e)}<span class="time">${fmtTime(e.date)}</span>
        <span class="snippet">${first ? esc(first.a.slice(0, 90)) + (first.a.length > 90 ? "…" : "") : "<em>Just checked in.</em>"}</span>
      </button></li>`;
    });
    html += `</ul>`;
  });
  html += `<div class="row wrap tools">
    <button class="btn small" data-action="export">Download all entries (.txt)</button>
    <button class="btn small ${confirmDelete === "all" ? "danger" : "ghost"}" data-action="deleteAll">${confirmDelete === "all" ? "Tap again to delete everything" : "Delete all entries"}</button>
  </div>
  <p class="muted small">Entries are stored only in this browser on this device. Clearing your browser data also deletes them.</p>`;
  return html + `</section>`;
}

function entryScreen() {
  const e = entryById(openId);
  if (!e) return historyScreen();
  const qa = e.answers.concat([e.closing]).map(a => `<div class="qa"><p class="q">${esc(a.q)}</p>${a.a.trim() ? `<p class="a">${esc(a.a).replace(/\n/g, "<br>")}</p>` : `<p class="a skipped">Skipped</p>`}</div>`).join("");
  return `<section>
    <p class="eyebrow">${esc(fmtDate(e.date))} · ${fmtTime(e.date)}</p>
    <h1 tabindex="-1">Feeling ${feelingChip(e)}</h1>
    ${qa}
    <div class="row wrap">
      <button class="btn" data-action="message" data-id="${e.id}">Turn into a message</button>
      <button class="btn ${confirmDelete === e.id ? "danger" : "ghost"}" data-action="deleteOne" data-id="${e.id}">${confirmDelete === e.id ? "Tap again to delete" : "Delete entry"}</button>
      <span class="spacer"></span>
      <button class="btn ghost" data-action="go" data-to="history">Back</button>
    </div>
  </section>`;
}

// Builds a first draft of a message from an entry. The user edits it; nothing is sent automatically.
function messageDraft(e) {
  const first = e.answers.find(a => a.a.trim());
  // Quote the first answer the user wrote, trimmed and without trailing punctuation.
  const detail = first ? first.a.trim().replace(/\s+/g, " ").slice(0, 160).replace(/[.!?…,;:]+$/, "") : "";
  if (e.group === "good" || e.group === "calm") {
    return `Hey! Something good happened and I wanted to share it with you${detail ? ": " + detail + "." : "."}`;
  }
  return `Hey, could we talk sometime soon? I've been feeling ${e.feeling} lately${detail ? `, and I wrote this down: "${detail}."` : "."} It would really help to talk it through with you.`;
}

function messageScreen() {
  const e = entryById(openId);
  if (!e) return homeScreen();
  const canShare = typeof navigator.share === "function";
  return `<section>
    <p class="eyebrow">From your entry · ${esc(fmtDate(e.date))}</p>
    <h1 tabindex="-1">Say it to someone</h1>
    <p class="lede">Writing it down was step one. This turns it into a message you could send a friend, a family member or a counsellor. Edit it until it sounds like you.</p>
    <label for="msg" class="sr">Your message</label>
    <textarea id="msg" rows="6">${esc(messageDraft(e))}</textarea>
    <div class="row wrap">
      <button class="btn primary" data-action="copy">Copy message</button>
      ${canShare ? `<button class="btn" data-action="share">Share…</button>` : ""}
      <span class="spacer"></span>
      <button class="btn ghost" data-action="go" data-to="history">Back</button>
    </div>
    <p class="muted small" id="copyStatus" role="status"></p>
    <p class="muted small">Nothing is sent automatically. You choose who sees it.</p>
  </section>`;
}

function supportScreen() {
  return `<section class="support">
    <p class="eyebrow">You don’t have to handle it alone</p>
    <h1 tabindex="-1">Need to talk to someone?</h1>
    <ul class="help">
      <li class="urgent"><strong>In an emergency, call <a href="tel:112">112</a>.</strong></li>
      <li><strong>MIELI Crisis Helpline (Kriisipuhelin)</strong>, in Finnish, around the clock: <a href="tel:+358925250111">09 2525 0111</a>.
        English-language crisis support from MIELI is by appointment, by chat, phone or video: <a href="https://mieli.fi/en/" target="_blank" rel="noopener">mieli.fi/en</a></li>
      <li><strong>FSHS / YTHS</strong>, the Finnish Student Health Service, includes mental health care for students: <a href="https://www.yths.fi/en/" target="_blank" rel="noopener">yths.fi/en</a></li>
      <li><strong>Nyyti ry</strong> runs chats (some in English), groups and support for students: <a href="https://www.nyyti.fi/en/" target="_blank" rel="noopener">nyyti.fi/en</a></li>
      <li><strong>Someone you trust.</strong> On any saved entry, “Turn into a message” can help you start the conversation.</li>
    </ul>
    <p class="muted small">Details checked in December 2026. Services change, so check their websites for current hours.</p>
    <button class="btn" data-action="go" data-to="${draft ? "question" : "home"}">${draft ? "Back to my entry" : "Back"}</button>
  </section>`;
}

function lockScreen() {
  const waiting = Date.now() < pinWaitUntil;
  return `<section class="center lock">
    <div class="tick lockicon" aria-hidden="true"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg></div>
    <h1 tabindex="-1">Enter your PIN</h1>
    <p class="lede">Your journal is locked on this device.</p>
    <form id="pinForm" class="pinform" autocomplete="off">
      <label for="pin" class="sr">PIN</label>
      <input id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" ${waiting ? "disabled" : ""}>
      <button class="btn primary" type="submit" ${waiting ? "disabled" : ""}>Unlock</button>
    </form>
    <p class="error-text" role="alert">${esc(pinMsg)}</p>
    <button class="btn ghost small" data-action="forgotPin">${confirmDelete === "pin" ? "Tap again: delete all entries and remove the PIN" : "Forgot your PIN?"}</button>
    ${confirmDelete === "pin" ? `<p class="muted small">There is no way to recover a PIN. Resetting deletes every entry on this device.</p>` : ""}
  </section>`;
}
function pinScreen() {
  const on = !!loadPin();
  const title = pinStage === "confirm" ? "Type the PIN again" : pinStage === "off" ? "Enter your current PIN" : on ? "Change your PIN" : "Choose a PIN";
  return `<section>
    <p class="eyebrow">Privacy lock</p>
    <h1 tabindex="-1">${title}</h1>
    <p class="lede">${pinStage === "off" ? "This turns the PIN lock off." : "4 to 6 digits. The app asks for it when it opens, and after a minute in the background."}</p>
    <form id="pinForm" class="pinform" autocomplete="off">
      <label for="pin" class="sr">PIN</label>
      <input id="pin" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off">
      <button class="btn primary" type="submit">${pinStage === "confirm" ? "Save PIN" : pinStage === "off" ? "Turn off" : "Next"}</button>
    </form>
    <p class="error-text" role="alert">${esc(pinMsg)}</p>
    ${on && pinStage !== "off" ? `<button class="btn ghost small" data-action="pinOff">Turn the PIN lock off</button>` : ""}
    <p class="muted small">The PIN hides your journal from anyone who picks up this device. It doesn’t encrypt your entries, and it can’t be recovered: if you forget it, the only way back in is to delete all entries.</p>
    <button class="btn ghost" data-action="go" data-to="home">Cancel</button>
  </section>`;
}

const SCREENS = { pin: pinScreen, home: homeScreen, group: groupScreen, feeling: feelingScreen, question: questionScreen, saved: savedScreen, history: historyScreen, entry: entryScreen, message: messageScreen, support: supportScreen };

function render() {
  const showLock = locked && screen !== "support";
  app.innerHTML = showLock ? lockScreen() : (SCREENS[screen] || homeScreen)();
  const pinBox = document.getElementById("pin"); if (pinBox) { pinBox.focus(); return; }
  const h1 = app.querySelector("h1"); if (h1) h1.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
function go(name) {
  if (name === "home" || name === "history") draft = null;   // leaving the flow discards an unsaved draft
  confirmDelete = false; screen = name; render();
}

/* ---------- 4. Actions ---------- */
function storeAnswer() {
  if (!draft) return;
  const box = document.getElementById("answer");
  if (!box) return;
  const item = draft.step >= draft.answers.length ? draft.closing : draft.answers[draft.step];
  item.a = box.value;
}

function saveDraft() {
  const e = {
    id: "e" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    date: new Date().toISOString(),
    group: draft.group,
    feeling: draft.feeling,
    answers: draft.answers.map(a => ({ q: a.q, a: a.a.trim() })),
    closing: { q: draft.closing.q, a: draft.closing.a.trim() }
  };
  entries.push(e);
  lastSaveOk = saveEntries();
  lastSavedId = e.id; draft = null; go("saved");
}

const actions = {
  go: el => go(el.dataset.to),
  start: () => go("group"),
  introOk: () => { try { localStorage.setItem(INTRO_KEY, "1"); } catch (e) {} render(); },
  pickGroup: el => { draft = { group: el.dataset.group }; go("feeling"); },
  notSure: () => { startDraft("mixed", "not sure"); go("question"); },
  pickFeeling: el => { startDraft(draft.group, el.dataset.word); go("question"); },
  starter: () => {
    const box = document.getElementById("answer");
    const item = draft.step >= draft.answers.length ? draft.closing : draft.answers[draft.step];
    if (!box.value.trim()) box.value = item.starter.replace(/…$/, " ");
    box.focus(); box.setSelectionRange(box.value.length, box.value.length);
  },
  next: () => { storeAnswer(); if (draft.step >= draft.answers.length) return saveDraft(); draft.step++; render(); },
  skip: () => {
    const item = draft.step >= draft.answers.length ? draft.closing : draft.answers[draft.step];
    item.a = ""; if (draft.step >= draft.answers.length) return saveDraft(); draft.step++; render();
  },
  back: () => { storeAnswer(); if (draft.step === 0) { screen = "feeling"; if (draft.feeling === "not sure") screen = "group"; render(); return; } draft.step--; render(); },
  open: el => { openId = el.dataset.id; go("entry"); },
  message: el => { openId = el.dataset.id; go("message"); },
  copy: () => {
    const text = document.getElementById("msg").value, status = document.getElementById("copyStatus");
    const done = () => { status.textContent = "Copied. Paste it into any chat app."; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => { selectMsg(); status.textContent = "Select the text and copy it."; });
    else { selectMsg(); status.textContent = "Select the text and copy it."; }
  },
  share: () => { navigator.share({ text: document.getElementById("msg").value }).catch(() => {}); },
  deleteOne: el => {
    if (confirmDelete !== el.dataset.id) { confirmDelete = el.dataset.id; render(); return; }
    entries = entries.filter(e => e.id !== el.dataset.id); saveEntries(); go("history");
  },
  deleteAll: () => {
    if (confirmDelete !== "all") { confirmDelete = "all"; render(); return; }
    entries = []; saveEntries(); go("history");
  },
  export: () => {
    const text = entries.map(e => [
      `${new Date(e.date).toLocaleString()} · feeling: ${e.feeling}`,
      ...e.answers.concat([e.closing]).map(a => `  ${a.q}\n  ${a.a || "(skipped)"}`), ""
    ].join("\n")).join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const a = document.createElement("a"); a.href = url; a.download = "open-up-journal.txt"; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  },
  support: () => { storeAnswer(); screen = "support"; render(); },
  pinSettings: () => { pinStage = "new"; pinMsg = ""; pinFirst = ""; go("pin"); },
  pinOff: () => { pinStage = "off"; pinMsg = ""; render(); },
  forgotPin: () => {
    if (confirmDelete !== "pin") { confirmDelete = "pin"; render(); return; }
    entries = []; saveEntries(); try { localStorage.removeItem(PIN_KEY); } catch (e) {}
    locked = false; confirmDelete = false; pinMsg = ""; go("home");
  }
};
function selectMsg() { const m = document.getElementById("msg"); m.focus(); m.select(); }

document.addEventListener("click", ev => {
  const el = ev.target.closest("[data-action]");
  if (!el) { if (confirmDelete) { confirmDelete = false; render(); } return; }
  const fn = actions[el.dataset.action];
  if (fn) fn(el);
});

document.addEventListener("submit", async ev => {
  if (ev.target.id !== "pinForm") return;
  ev.preventDefault();
  const v = document.getElementById("pin").value.trim();
  if (locked && screen !== "pin") {                       // unlocking
    if (Date.now() < pinWaitUntil) return;
    if (await checkPin(v)) { locked = false; pinFails = 0; pinMsg = ""; render(); return; }
    pinFails++; pinMsg = "That PIN isn’t right.";
    if (pinFails >= 5) { pinWaitUntil = Date.now() + 30000; pinFails = 0; pinMsg = "Too many tries. Wait 30 seconds."; setTimeout(render, 30000); }
    render(); return;
  }
  if (pinStage === "off") {
    if (await checkPin(v)) { try { localStorage.removeItem(PIN_KEY); } catch (e) {} pinStage = null; go("home"); }
    else { pinMsg = "That PIN isn’t right."; render(); }
    return;
  }
  if (!validPin(v)) { pinMsg = "Use 4 to 6 digits."; render(); return; }
  if (pinStage === "new") { pinFirst = v; pinStage = "confirm"; pinMsg = ""; render(); return; }
  if (pinStage === "confirm") {
    if (v !== pinFirst) { pinStage = "new"; pinFirst = ""; pinMsg = "The PINs didn’t match. Try again."; render(); return; }
    pinMsg = (await setPin(v)) ? "" : "The PIN couldn’t be saved on this device.";
    pinStage = null; go("home");
  }
});
document.addEventListener("visibilitychange", () => {
  if (document.hidden) { hiddenAt = Date.now(); return; }
  if (loadPin() && hiddenAt && Date.now() - hiddenAt > RELOCK_AFTER) { storeAnswer(); locked = true; render(); }
});

/* ---------- 5. Start-up ---------- */
render();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("sw.js").catch(() => { /* offline support unavailable; the app still works */ });
}
