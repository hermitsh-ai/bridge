// node tools/survey-line.mjs: checks a line that carries a survey on the board page, in a real browser, at a phone's
// width with touch and at a computer's. It serves the page from its template with a stand-in database, comments and
// embed, and starts a headless Edge or Chrome (tools/headless.mjs, which stops only what it started):
//  - a line with a survey link says "survey" and has "Answer the survey", which opens the survey over the board as an
//    embed of that link and nothing else, told only that it is on a board, with the keyboard's focus on its close button;
//  - what the survey emits is untrusted: anything but { answered: true } changes nothing; { answered: true } ticks that
//    line, named "Answered", and Send all then sends exactly "Answers are in on the survey page for [id]."
//  - pressing it opens no tab: on claude.ai a pressed link opened one even though the page had dealt with the press, and
//    the stand-in here does the same, so where the survey opens over the board the button is not a link;
//  - the way back is always in view: the header stays while a long survey scrolls, "Back to the board" appears in it once
//    the survey is answered, and Escape closes the survey from the board and, passed on by the survey as { close: true },
//    from inside it (a real page of another site here, so the board can't hear its keys, as on claude.ai);
//  - only the survey scrolls, inside itself: it gets all the room under the header, however long or short it is, and the
//    board behind it stays still until it is closed; on a phone the survey has the whole screen;
//  - closing removes the embed and gives the focus back, by its buttons, by Escape and by the browser's Back; after Send all, nothing below the button moves;
//  - where the page can't embed, the button opens the survey in its own tab; a link that isn't a claude.ai artifact shows
//    no survey at all;
//  - a survey shown in the chat (survey: true) is asked for with one press, which sends just that line's fixed words,
//    'Show the survey for [id] "title".', the way Send all sends.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, clearEarlier, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url);
const template = readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8");
const SURVEY = "https://claude.ai/artifact/EFuX8J3jEHYvT2ypUZ9hTX";
const items = [
  { id: "pick-cover", lane: "you", title: "Choose the cover photo", next: "Three photos; the market one is the sharpest.", survey: SURVEY, order: 1, team: "Design" },
  { id: "sly", lane: "you", title: "A line with a bad survey link", survey: "javascript:alert(1)", order: 2, team: "Design" },
  { id: "venue", lane: "you", title: "Pick the hall", survey: true, order: 3, team: "Design" },
  { id: "c", lane: "now", title: "Draft the lead story", team: "Writing" }
];
const meta = { label: "Spring newsletter", coordinator: "the planning chat", storageKey: "survey-check", teams: ["Design", "Writing"] };
// The survey as the board gets it: a long page of another site, which passes on two things and nothing else
const SURVEY_PAGE = `<!doctype html><meta charset="utf-8"><body style="margin:0;height:2400px;position:relative;font:16px sans-serif"><input id="note" style="position:absolute;top:20px;left:20px;width:200px;height:40px">
<button id="done" style="position:absolute;top:2300px;left:20px;width:200px;height:44px">That's all</button>
<script>const say = m => parent.postMessage(m, "*"); done.onclick = () => say({ answered: true }); addEventListener("keydown", e => { if (e.key === "Escape") say({ close: true }); }); addEventListener("message", e => { if (e.data === "end") scrollTo(0, 1e6); });
let kept = ""; const save = () => { const v = note.value; if (v === kept) return; kept = v; setTimeout(() => say({ stored: v }), 300); }; note.addEventListener("blur", save); addEventListener("blur", save); addEventListener("pagehide", save);</script>`;
const server = createServer((q, r) => {
  if (new URL(q.url, "http://x").pathname === "/survey") { r.writeHead(200, { "content-type": "text/html; charset=utf-8" }); return r.end(SURVEY_PAGE); }
  if (new URL(q.url, "http://x").pathname !== "/board") { r.writeHead(404); return r.end(); }
  const data = v => JSON.stringify(v).replace(/</g, "\\u003c");
  const mock = `<script>window.__errors = []; addEventListener("error", function (e) { window.__errors.push(String(e.message)); });
  window.__tabs = []; addEventListener("click", function (e) { var a = e.target.closest && e.target.closest("a[href]"); if (a) { window.__tabs.push(a.href); e.preventDefault(); } }, true);
  window.__writes = []; window.__rang = []; window.__calls = []; window.__removed = 0; window.__stored = []; window.__emit = null;
  // Closed: gone, or on its way out, when nobody sees it and no press or key reaches it
  window.__out = function () { var v = document.getElementById("survey-veil"), c = getComputedStyle(v), under = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return v.hidden || (v.inert && c.opacity === "0" && c.pointerEvents === "none" && !(under && under.closest("#survey-veil"))); };
  (function () {
    var docs = ${data(items)}.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; });
    var meta = ${data(meta)};
    var db = {
      collection: function (name) { return { onSnapshot: function (cb) { setTimeout(function () { cb({ docs: name === "items" ? docs : [] }); }, 40); } }; },
      doc: function (path) { return {
        onSnapshot: function (cb) { setTimeout(function () { cb({ exists: true, data: function () { return meta; } }); }, 50); },
        set: function (v) { window.__writes.push({ path: path, v: v }); return Promise.resolve(); }
      }; }
    };
    var comments = { canSendToClaude: async function () { return "available"; }, anchorFor: async function () { return {}; },
      sendToClaude: async function (m) { window.__rang.push(m.text); return { threadId: "t1" }; } };
    // The embed as a page sees it: render records what it was asked to show, and hands back a handle
    var embed = { render: function (el, call) { window.__calls.push(call);
      var frame = document.createElement("iframe"); frame.style.cssText = "display:block;width:100%;height:100%;border:0"; frame.src = "http://localhost:" + location.port + "/survey";
      el.textContent = ""; el.appendChild(frame);
      addEventListener("message", function (e) { if (e.data && e.data.stored !== undefined) return window.__stored.push(e.data.stored); if (e.source === frame.contentWindow && window.__emit) window.__emit(e.data); });
      return Promise.resolve({ status: "live", remove: function () { window.__removed++; }, onStatus: function () {}, update: function () {}, onMessage: function (fn) { window.__emit = fn; } }); } };
    var noEmbed = /noembed/.test(location.search);
    window.claude = { use: async function (n) { return n === "db" ? db : n === "comments" ? comments : n === "embed" ? (noEmbed ? null : embed) : null; } };
  })();</script>`;
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  r.end(template.replace("<script>", mock + "<script>"));
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/board`;

clearEarlier("bridge-survey-");
const web = await browser("bridge-survey-");
let failed = 0;
const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) failed++; };
try {
  const { cdp } = web;
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const key = async (k, code, keyCode) => { for (const type of ["keyDown", "keyUp"]) await cdp("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: keyCode }); await sleep(150); };
  await cdp("Page.enable");
  for (const [label, W, H, touch] of [["phone, 390 wide, touch", 390, 844, true], ["computer, 1200 wide", 1200, 800, false]]) {
    console.log("-- " + label);
    await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: touch });
    await cdp("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: touch ? 5 : 1 });
    await cdp("Page.navigate", { url }); await sleep(800);
    await js(`localStorage.clear(); return 1;`);
    await cdp("Page.navigate", { url }); await sleep(1300);

    const face = await js(`const s = document.querySelector('[data-key="row:pick-cover"]'), b = document.querySelector('[data-key="survey:pick-cover"]');
      return { tag: s.querySelector(".tag").textContent, btn: b ? b.textContent : "", el: b ? b.tagName : "", sly: !!document.querySelector('[data-key="survey:sly"]'), slyTag: document.querySelector('[data-key="row:sly"] .tag').textContent };`);
    check(/survey/.test(face.tag) && face.btn.includes("Answer the survey") && face.btn.includes("Opens over the board") && face.el === "BUTTON", `the line says survey and has "Answer the survey", a button, opening over the board`);
    check(!face.sly && !/survey/.test(face.slyTag), "a link that isn't a claude.ai artifact shows no survey");

    await js(`document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(400);
    const open = await js(`return { shown: !window.__out(), calls: window.__calls, title: document.getElementById("survey-title").textContent, focus: document.activeElement.id, tabs: window.__tabs.length, back: !document.getElementById("survey-done").hidden };`);
    check(open.tabs === 0 && !open.back, "pressing it opens no tab, and it doesn't say answered yet");
    check(open.shown && open.calls.length === 1 && JSON.stringify(open.calls[0]) === JSON.stringify({ server: "Artifacts", tool: "render_artifact", input: { slug: SURVEY, input: { board: true } } }) && open.title === "Choose the cover photo" && open.focus === "survey-close",
      "it opens over the board, as an embed of its own link only, told just that it is on a board, focus on Close");

    // Made taller than the window, the board still doesn't scroll while the survey is open
    const still = await js(`const p = document.querySelector(".page"); p.style.minHeight = "3000px"; const h = document.documentElement, held = getComputedStyle(h).overflowY === "hidden", f = document.querySelector("#survey-body > div:last-child iframe").getBoundingClientRect(), b = document.getElementById("survey-body"), head = document.querySelector(".pop-h").getBoundingClientRect(); p.style.minHeight = ""; return { held, w: f.width, left: f.left, top: f.top - head.bottom, end: innerHeight - f.bottom, own: b.scrollHeight <= b.clientHeight };`);
    check(still.held && still.own && (touch ? still.w === W && still.left === 0 && still.top === 0 && still.end === 0 : still.w > 600 && still.top < 10 && still.end < H * 0.03 + 12), `only the survey scrolls; it is ${Math.round(still.w)} px wide in ${W}, and ends ${Math.round(still.end)} px from the bottom`);

    // Inside the survey, as a person: a press in its box, then Escape, which only the survey hears
    const at = async (e, x, y) => { const p = await js(`const r = document.querySelector("#survey-body > div:last-child iframe").getBoundingClientRect(); return { x: r.left, y: r.top };`); for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x: p.x + x, y: p.y + y, button: "left", clickCount: 1 }); await sleep(250); return e; };
    await at(0, 60, 40);
    const inside = await js(`window.__keys = 0; document.addEventListener("keydown", () => window.__keys++, true); return document.activeElement.tagName;`);
    // Not waited for: the survey goes away with the press, and a frame that has gone never answers for it
    cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 }).catch(() => {}); await sleep(500);
    const esc = await js(`return { hidden: window.__out() && getComputedStyle(document.documentElement).overflowY !== "hidden", heard: window.__keys, removed: window.__removed, focus: document.activeElement.getAttribute("data-key"), ticked: document.querySelector('[data-key="tick:pick-cover"]').checked, sent: window.__writes.length };`);
    check(inside === "IFRAME" && esc.heard === 0 && esc.hidden && esc.removed === 0 && esc.focus === "survey:pick-cover" && !esc.ticked && esc.sent === 0, "Escape pressed inside the survey closes it, ticks nothing and gives the focus back");
    await sleep(3100);   // the survey closed above has gone too, so what is counted next is only what is closed next
    // A line that opens can put its survey button under a finger that meant something else: pressed the moment it comes up, it asks for nothing and says so
    const fresh = await js(`const row = document.querySelector('[data-key="row:venue"]'); document.querySelector('[data-key="row:pick-cover"]').parentElement.open = true; await new Promise(r => setTimeout(r, 200)); row.click(); await new Promise(r => setTimeout(r, 60)); const r = document.querySelector('[data-key="survey:venue"]').getBoundingClientRect(); return { x: r.left + 40, y: r.top + r.height / 2, sent: window.__writes.length + window.__rang.length };`);
    for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x: fresh.x, y: fresh.y, button: "left", clickCount: 1 }); await sleep(200);
    const early = await js(`return { sent: window.__writes.length + window.__rang.length, said: document.querySelector('[data-key="survey:venue"] .sv-d').textContent };`);
    check(early.sent === fresh.sent && early.said === "That tap didn\u2019t count. Tap again.", "pressed the moment it comes up, it asks for nothing, and says so: " + early.said);
    await js(`document.querySelector('[data-key="row:pick-cover"]').parentElement.open = true; return 1;`); await sleep(300);
    // Words typed a moment before the survey is closed are kept: its frame stays, out of sight, until the save is through, and then it goes
    for (const [how, close] of [["the button", 'document.getElementById("survey-close").click();'], ["Back", "history.back();"]]) {
      await js(`window.__stored = []; document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(500); await at(0, 60, 40);
      await cdp("Input.insertText", { text: "Under Other: " + how }); await sleep(60);
      const quick = await js(`const n = window.__removed; ${close} await new Promise(r => setTimeout(r, 120)); return { hidden: window.__out(), focus: document.activeElement.getAttribute("data-key"), n };`); await sleep(700);
      const stored = await js(`return window.__stored.slice();`); check(quick.hidden && quick.focus === "survey:pick-cover" && stored.includes("Under Other: " + how), `closed with ${how} right after typing, it goes from sight at once, and the last words are still saved (${JSON.stringify(stored)})`);
      await sleep(2500); const after = await js(`return { gone: window.__removed, frames: document.querySelectorAll("#survey-body iframe").length, veil: document.getElementById("survey-veil").hidden };`); check(after.gone === quick.n + 1 && after.frames === 0 && after.veil, "and three seconds later its frame is gone");
    }
    // The browser's Back closes the survey, and only the survey: the board stays, at the same address, with nothing ticked
    await js(`document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(500);
    const was = await js(`const h = history.length, a = location.href; history.back(); await new Promise(r => setTimeout(r, 500)); return { h, same: location.href === a, hidden: window.__out(), removed: window.__removed, focus: document.activeElement.getAttribute("data-key"), ticked: document.querySelector('[data-key="tick:pick-cover"]').checked, rows: document.querySelectorAll(".row").length };`);
    check(was.same && was.hidden && was.focus === "survey:pick-cover" && !was.ticked && was.rows > 0, "Back closes the survey and leaves the board as it was");
    // Opened again before the closed one has gone: the new one has the whole room at once, and stays when the old one goes
    await js(`document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(500);
    const room = () => js(`const all = document.querySelectorAll("#survey-body iframe"), a = all[all.length - 1].getBoundingClientRect(), b = document.getElementById("survey-body").getBoundingClientRect(); return { n: all.length, full: a.height > b.height - 20 && Math.abs(a.top - b.top) < 12, out: window.__out(), own: document.getElementById("survey-body").scrollHeight <= document.getElementById("survey-body").clientHeight };`);
    const both = await room(); await sleep(3000); const one = await room();
    check(both.n === 2 && both.full && !both.out && both.own && one.n === 1 && one.full && !one.out, "opened again at once, the new one has the whole room, and stays when the closed one goes");

    await js(`window.__emit({ answered: "yes" }); window.__emit({ close: "yes" }); window.__emit({ data: { close: 1 } }); window.__emit({ data: { answered: 1 } }); window.__emit("answered"); window.__emit(null); return 1;`); await sleep(300);
    let st = await js(`const t = document.querySelector('[data-key="tick:pick-cover"]'); return { ticked: t.checked, send: document.getElementById("send-all").textContent };`);
    check(!st.ticked && st.send === "Send all (0)", "anything but { answered: true } and { close: true } changes nothing");
    // To the end of the survey, as a person: the header stays, and so does the way back
    await js(`document.querySelector("#survey-body > div:last-child iframe").contentWindow.postMessage("end", "*"); return 1;`); await sleep(300);
    const seen = id => js(`const e = document.getElementById("${id}"), r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return t === e && r.top >= 0 && r.bottom <= innerHeight && r.right <= innerWidth;`);
    check(await seen("survey-close"), "at the end of a long survey, its close button is still in view");
    const tall = await js(`return document.querySelector("#survey-body > div:last-child iframe").getBoundingClientRect().height;`);
    await at(0, 60, tall - 2400 + 2320); await sleep(200);   // "That's all", which is only there once the survey is at its end
    const back = await js(`return { said: document.getElementById("survey-said").textContent, focus: document.activeElement.id, wide: document.querySelector(".pop").scrollWidth <= document.querySelector(".pop").clientWidth };`);
    check(back.said === "Done \u00B7 Send all tells the planning chat" && back.focus === "survey-back" && back.wide && await seen("survey-back"), "answered, the header says what's next and offers Back to the board: " + back.said);
    st = await js(`const t = document.querySelector('[data-key="tick:pick-cover"]'); return { ticked: t.checked, name: t.getAttribute("aria-label"), send: document.getElementById("send-all").textContent, shown: !window.__out() };`);
    check(st.ticked && st.name === "Answered: Choose the cover photo" && st.send === "Send all (1)" && st.shown, `{ answered: true } ticks the line, "${st.name}", and the survey stays open`);

    await key("Escape", "Escape", 27);
    const closed = await js(`return { hidden: window.__out(), removed: window.__removed, focus: document.activeElement.getAttribute("data-key"), said: document.querySelector('[data-key="survey:pick-cover"] .sv-d').textContent };`);
    check(closed.hidden && closed.focus === "survey:pick-cover", "after That's all, Escape closes it and gives the focus back");
    check(closed.said === "Done \u00B7 Send all tells the planning chat", "the button says it is done, in words: " + closed.said);

    // Send all: the button says it was sent, nothing under it moves, and then it is Send all (0) again
    const spot = () => js(`return document.getElementById("lanes").getBoundingClientRect().top + scrollY;`);
    const before = await spot();
    await js(`document.getElementById("send-all").click(); return 1;`); await sleep(900);
    const told = await js(`return { btn: document.getElementById("send-all").textContent, note: document.getElementById("sent-note").textContent };`);
    check(told.btn === "Sent 1 reply" && told.note === "Sent 1 reply." && await spot() === before, "the button says it was sent, and nothing below it moves");
    const out = await js(`return { writes: window.__writes.map(w => [w.v.item, w.v.text]), rang: window.__rang, name: document.querySelector('[data-key="tick:pick-cover"]').getAttribute("aria-label") };`);
    check(JSON.stringify(out.writes) === JSON.stringify([["pick-cover", "Answers are in on the survey page for [pick-cover]."]]) && out.rang.length === 1 && out.rang[0].includes('- [pick-cover] "Choose the cover photo": Answers are in on the survey page for [pick-cover].'),
      "Send all sends exactly the survey's message, in one ring");
    check(out.name === "Answered, sent: Choose the cover photo", "afterwards the line shows it was sent: " + out.name);
    const after = await js(`return document.querySelector('[data-key="survey:pick-cover"] .sv-d').textContent;`);
    check(after === "Told the planning chat you\u2019ve finished", "and the button says so: " + after);

    let idle = ""; for (let i = 0; i < 30 && idle !== "Send all (0)"; i++) { await sleep(250); idle = await js(`return document.getElementById("send-all").textContent;`); }
    check(idle === "Send all (0)" && await spot() === before, "a few seconds later it is Send all (0) again");

    // The survey says it is answered each time its last button is pressed: after the message has gone, that is no news
    await js(`document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(400);
    await js(`window.__emit({ answered: true }); window.__emit({ answered: true }); return 1;`); await sleep(300);
    const again = await js(`const r = { send: document.getElementById("send-all").textContent, said: document.getElementById("survey-said").textContent, title: document.querySelector("#survey-body > div:last-child").title }; document.getElementById("survey-back").click(); r.hidden = window.__out(); return r;`); await sleep(200);
    check(again.send === "Send all (0)" && again.said === "Told the planning chat you\u2019ve finished" && again.hidden && again.title === "Survey for Choose the cover photo", "answered again after it was sent: nothing more to send, and Back to the board closes it");

    // A survey shown in the chat: one press asks the chat that keeps the board for it, and nothing else goes
    await js(`document.querySelector('[data-key="row:venue"] summary, [data-key="row:venue"]').click(); return 1;`); await sleep(300);
    const inChat = await js(`const b = document.querySelector('[data-key="survey:venue"]'); return { tag: document.querySelector('[data-key="row:venue"] .tag').textContent, b: b ? b.tagName + " " + b.textContent : "" };`);
    check(/survey/.test(inChat.tag) && inChat.b === "BUTTON Answer the surveyAsks the planning chat to show it", "a survey in the chat: " + inChat.b);
    await js(`document.querySelector('[data-key="survey:venue"]').click(); return 1;`); await sleep(900);
    const asked = await js(`return { last: window.__writes.slice(1).map(w => [w.v.item, w.v.text]), rang: window.__rang.length, said: document.querySelector('[data-key="survey:venue"] .sv-d').textContent, send: document.getElementById("send-all").textContent };`);
    check(JSON.stringify(asked.last) === JSON.stringify([["venue", 'Show the survey for [venue] "Pick the hall".']]) && asked.rang === 2 && asked.send === "Sent 1 reply", "one press sends just its fixed words, in one ring");
    check(asked.said === "Asked the planning chat to show it", "and the button says so: " + asked.said);

    // A page that can't embed: the button opens the survey in its own tab, and nothing opens over the board
    await cdp("Page.navigate", { url: url + "?noembed=1" }); await sleep(1300);
    const plain = await js(`const b = document.querySelector('[data-key="survey:pick-cover"]'); b.click();
      await new Promise(r => setTimeout(r, 200)); return { text: b.textContent, el: b.tagName, target: b.target, tabs: window.__tabs, shown: !window.__out() };`);
    check(plain.text.includes("Opens in its own tab") && plain.el === "A" && plain.target === "_blank" && JSON.stringify(plain.tabs) === JSON.stringify([SURVEY]) && !plain.shown, "where the page can't embed, it opens in its own tab");
    check((await js("return window.__errors.length;")) === 0, "no script errors on the page");
  }
} finally { await web.close(); server.close(); }
console.log(failed ? `${failed} failed` : "ok: a line's survey opens over the board, and its answers reach Claude as one plain message");
process.exit(failed ? 1 : 0);
