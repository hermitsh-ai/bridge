// node tools/tick-and-open.mjs: checks the board page in a real browser, at a phone's width with touch and at a
// computer's, with the keyboard where a person would use it. It serves the page from its template with a stand-in
// database and comments, and starts a headless Edge or Chrome (tools/headless.mjs, which stops only what it started):
//  - one lane and one line are open at a time, and the page opens on the line that needs you first;
//  - where three columns fit, and from 1,400 pixels four, the lanes stand side by side, all but Done open; each folds by itself, and none changes its column when a line opens;
//  - a line in Working now untouched for three days says "No change since <weekday>" under its title;
//  - a tick beside an unfinished line, reached with Tab and pressed with Space, or pressed anywhere in its target, without
//    opening the line; it counts in "Send all (n)", survives a reload, and can be unticked;
//  - a save that fails leaves the ticks ticked and unsent; a save that works sends exactly "Done." for a ticked line, and
//    "Done." then the words for a line with both, in one batch and one ring, and the ticks then show as sent;
//  - a sent reply shows that it was sent, never the person's words back;
//  - a line whose step is in another chat says so: the step first, where a reply goes, and once it is sent, where the step still is;
//  - the box at the top shows one small line for its latest message: sent, then the answer for that visit only;
//  - a Send that wakes nobody: after five minutes without an answer the reply says to say "check the board" in its chat;
//  - a tick is for one step: it goes when the line's step changes, when the line is done (and stays gone when it comes
//    back), and a tick left by an older page as a bare id is dropped; an unchanged line keeps its tick through a reload;
//  - both boxes grow with the words, and a folded lane says when it holds a reply or a tick not sent yet.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, clearEarlier, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url);
const template = readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8");
const items = [
  { id: "a", lane: "you", title: "Sign the lease", next: "The agent has it ready.", order: 1, team: "Home" },
  { id: "b", lane: "you", title: "Choose the paint", next: "Two cards on the table.", order: 2, team: "Home" },
  { id: "c", lane: "now", title: "Pack the kitchen", team: "Sam", updated: Date.now() - 3 * 864e5 },
  { id: "w", lane: "wait", title: "Move the piano", waitingOn: "the movers, Monday", team: "Sam" },
  { id: "n", lane: "next", title: "Book the van", team: "Home" },
  { id: "d", lane: "done", title: "Find a flat", team: "Home" }
];
const meta = { label: "House move", coordinator: "the moving chat", storageKey: "tick-check", teams: ["Home", "Sam"] };
const server = createServer((q, r) => {
  if (new URL(q.url, "http://x").pathname !== "/board") { r.writeHead(404); return r.end(); }
  const data = v => JSON.stringify(v).replace(/</g, "\\u003c");
  const mock = `<script>window.__errors = []; addEventListener("error", function (e) { window.__errors.push(String(e.message)); });
  window.__writes = []; window.__rang = []; window.__fail = false; window.__minute = [];
  var every = window.setInterval; window.setInterval = function (f, ms) { if (ms === 60000) window.__minute.push(f); return every.apply(window, arguments); };
  (function () {
    var toDocs = function (rows) { return rows.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; }); };
    var docs = toDocs(${data(items)});
    // The lines as Claude would change them: __setItems hands the page a new set
    window.__setItems = function (rows) { docs = toDocs(rows); if (window.__itemsCb) window.__itemsCb({ docs: docs }); };
    var meta = ${data(meta)};
    var db = {
      collection: function (name) { return { onSnapshot: function (cb) {
        if (name === "inbox") window.__inboxCb = cb;
        if (name === "items") window.__itemsCb = cb;
        setTimeout(function () { cb({ docs: name === "items" ? docs : name === "inbox" ? window.__inboxDocs() : [] }); }, 40);
      } }; },
      doc: function (path) { return {
        onSnapshot: function (cb) { setTimeout(function () { cb({ exists: true, data: function () { return meta; } }); }, 50); },
        set: function (v) { if (window.__fail) return Promise.reject(new Error("no")); window.__writes.push({ path: path, v: v }); return Promise.resolve(); }
      }; }
    };
    var comments = { canSendToClaude: async function () { return "available"; }, anchorFor: async function () { return {}; },
      sendToClaude: async function (m) { window.__rang.push(m.text); return { threadId: "t1" }; } };
    // The inbox the page reads: kept for the tab, so a reload reads it again; __deliver sets it and tells the page
    window.__inboxDocs = function () { return JSON.parse(sessionStorage.getItem("__inbox") || "[]").map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; }); };
    window.__deliver = function (rows) { sessionStorage.setItem("__inbox", JSON.stringify(rows)); if (window.__inboxCb) window.__inboxCb({ docs: window.__inboxDocs() }); };
    window.claude = { use: async function (n) { return n === "db" ? db : n === "comments" ? comments : null; } };
  })();</script>`;
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  r.end(template.replace("<script>", mock + "<script>"));
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const url = `http://127.0.0.1:${server.address().port}/board`;

clearEarlier("bridge-tick-");
const web = await browser("bridge-tick-");
let failed = 0;
const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) failed++; };
try {
  const { cdp } = web;
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const key = async (k, code, keyCode) => { for (const type of ["keyDown", "keyUp"]) await cdp("Input.dispatchKeyEvent", { type, key: k, code, windowsVirtualKeyCode: keyCode, ...(type === "keyDown" && k === " " ? { text: " " } : {}) }); await sleep(120); };
  const tap = async (x, y) => { for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(200); };
  const state = () => js(`const t = id => document.querySelector('[data-key="tick:' + id + '"]');
    return { lanes: [...document.querySelectorAll("details.lane[open]")].map(e => e.id), rows: [...document.querySelectorAll("details.row[open] summary")].map(e => e.dataset.key),
      send: document.getElementById("send-all").textContent, ticked: ["a", "b", "c", "w", "n"].filter(id => t(id)?.checked), sent: ["a", "b", "c"].filter(id => t(id)?.disabled),
      status: document.getElementById("asks").textContent };`);
  await cdp("Page.enable");
  for (const [label, W, H, touch] of [["phone, 390 wide, touch", 390, 844, true], ["computer, 1040 wide", 1040, 800, false]]) {
    console.log("-- " + label);
    await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: touch });
    await cdp("Emulation.setTouchEmulationEnabled", { enabled: touch, maxTouchPoints: touch ? 5 : 1 });
    await cdp("Page.navigate", { url }); await sleep(900);
    await js(`localStorage.clear(); sessionStorage.clear(); return 1;`);
    await cdp("Page.navigate", { url }); await sleep(1200);

    let s = await state();
    check(s.lanes.join() === "lane-you" && s.rows.join() === "row:a", `opens on the line that needs you first, one lane and one line open (${s.lanes} / ${s.rows})`);
    check(!(await js(`return document.body.textContent.includes("Open every lane");`)), `no "Open every lane"`);

    // Opening another lane closes the one that was open
    await js(`document.querySelector('[data-key="lane:now"]').click(); return 1;`); await sleep(300);
    s = await state();
    check(s.lanes.join() === "lane-now", `opening Working now closes Needs you (${s.lanes})`);
    const quiet = await js(`return document.querySelector('[data-key="row:c"] .quiet-line')?.textContent || "";`);
    check(quiet === "No change since " + new Date(Date.now() - 3 * 864e5).toLocaleDateString([], { weekday: "long" }), `a line untouched for three days says so: "${quiet}"`);

    // The keyboard: Tab from the lane's heading reaches the first line's tick; Space ticks it without opening the line
    await js(`document.querySelector('[data-key="lane:now"]').focus(); return 1;`);
    await key("Tab", "Tab", 9);
    const focused = await js(`const a = document.activeElement; return { key: a.dataset.key, name: a.getAttribute("aria-label"), type: a.type };`);
    check(focused.key === "tick:c" && focused.name === "Done: Pack the kitchen" && focused.type === "checkbox", `Tab reaches the tick, named "${focused.name}"`);
    await key(" ", "Space", 32);
    s = await state();
    check(s.ticked.join() === "c" && s.send === "Send all (1)" && !s.rows.includes("row:c"), `Space ticks it without opening the line: ${s.send}`);

    // The target is big enough for a thumb on a touch screen; pressing its edge, away from the box, ticks too
    await js(`document.querySelector('[data-key="lane:you"]').click(); return 1;`); await sleep(300);
    const box = await js(`const r = document.querySelector('[data-key="tick:b"]').closest("label").getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, coarse: matchMedia("(pointer: coarse)").matches };`);
    check(touch ? box.coarse && box.w >= 44 && box.h >= 44 : box.w >= 20 && box.h >= 24, `the tick's target is ${Math.round(box.w)} by ${Math.round(box.h)}${touch ? " on a touch screen" : ""}`);
    await tap(box.x + 3, box.y + box.h - 3);
    s = await state();
    check(s.ticked.join() === "b,c" && s.lanes.join() === "lane-you" && s.rows.join() === "row:a", `pressing the target's edge ticks Choose the paint, nothing else opens: ${s.send}`);

    // Words and a tick on the same line are one reply
    await js(`const t = document.querySelector('textarea[data-draft="a"]'); t.focus(); return 1;`);
    await cdp("Input.insertText", { text: "Signed it this morning" }); await sleep(200);
    await js(`document.querySelector('[data-key="tick:a"]').click(); return 1;`); await sleep(200);
    s = await state();
    check(s.ticked.join() === "a,b,c" && s.send === "Send all (3)", `a line with words and a tick counts once: ${s.send}`);

    // A reload keeps ticks and words; a tick can be undone until it is sent
    await cdp("Page.reload", {}); await sleep(1400);
    s = await state();
    const kept = await js(`return document.querySelector('textarea[data-draft="a"]')?.value;`);
    check(s.ticked.join() === "a,b,c" && kept === "Signed it this morning" && s.send === "Send all (3)", `a reload keeps the ticks and the words: ${s.send}`);
    await js(`document.querySelector('[data-key="tick:b"]').click(); return 1;`); await sleep(200);
    s = await state();
    check(s.ticked.join() === "a,c" && s.send === "Send all (2)", `unticked before sending: ${s.send}`);
    await js(`document.querySelector('[data-key="tick:b"]').click(); return 1;`); await sleep(200);

    // A save that fails: nothing is sent, the ticks stay ticked
    await js(`window.__fail = true; document.getElementById("send-all").click(); return 1;`); await sleep(800);
    s = await state();
    const none = await js(`return window.__writes.length + window.__rang.length;`);
    check(none === 0 && s.ticked.join() === "a,b,c" && s.sent.length === 0 && s.send === "Send all (3)" && /didn.t save/.test(s.status), `a failed save leaves them ticked and unsent: ${s.send}`);

    // A save that works: exactly "Done." for a tick, "Done." then the words for a line with both; one batch, one ring
    await js(`window.__fail = false; document.getElementById("send-all").click(); return 1;`); await sleep(1000);
    const out = await js(`return { writes: window.__writes.map(w => [w.v.item, w.v.text, w.v.batch]), rang: window.__rang };`);
    const texts = Object.fromEntries(out.writes.map(([item, text]) => [item, text]));
    check(JSON.stringify(texts) === JSON.stringify({ a: "Done. Signed it this morning", b: "Done.", c: "Done." }) && new Set(out.writes.map(w => w[2])).size === 1, "sent: " + JSON.stringify(texts));
    const ring = out.rang[0] || "";
    check(out.rang.length === 1 && ring.includes('- [a] "Sign the lease": Done. Signed it this morning') && ring.includes('- [b] "Choose the paint": Done.') && ring.includes('- [c] "Pack the kitchen": Done.') && ring.endsWith("Say it is saved and the board's chat will pick it up."), "one ring, a line per reply");
    s = await state();
    const shown = await js(`return { said: [...document.querySelectorAll("details.row[open] .said")].map(p => p.textContent), name: document.querySelector('[data-key="tick:a"]').getAttribute("aria-label") };`);
    check(s.sent.join() === "a,b,c" && s.send === "Sent 3 replies" && shown.name === "Done, sent: Sign the lease", `afterwards the button says "Sent 3 replies" and the ticks show as sent ("${shown.name}")`);
    check(shown.said.length > 0 && shown.said.every(t => /^Sent /.test(t) && !t.includes("Signed it this morning")), `the open line says it was sent, not your words back: "${shown.said[0]}"`);
    // The box at the top: its latest message gets one small line, sent and then answered, and the answer goes after one visit
    await js(`const i = document.getElementById("ask"); i.focus(); return 1;`);
    await cdp("Input.insertText", { text: "Can we move the van to Friday?" }); await sleep(200);
    await js(`window.__writes = []; document.getElementById("send-all").click(); return 1;`); await sleep(900);
    const top = () => js(`return [...document.querySelectorAll("#asks .said.top")].map(p => p.textContent);`);
    const asked = await js(`return window.__writes.map(w => ({ id: w.path.split("/")[1], v: w.v }));`);
    let t = await top();
    check(t.length === 1 && /^Sent .*Waiting for the moving chat\.$/.test(t[0]) && !t[0].includes("Friday?"), `the top shows one small line while it waits: "${t[0]}"`);
    const rows = asked.map(a => ({ id: a.id, ...a.v, status: "done", answer: "Yes: the van is moved to Friday." }));
    await js(`window.__deliver(${JSON.stringify(rows)}); return 1;`); await sleep(400);
    t = await top();
    check(t.length === 1 && t[0] === "Answer: Yes: the van is moved to Friday.", `then the answer, once: "${t[0]}"`);
    await cdp("Page.reload", {}); await sleep(1400);
    t = await top();
    check(t.length === 0, "on the next visit the answer is gone from the top");
    await js(`window.__deliver(${JSON.stringify(rows)}.concat([{ id: "rzz", item: "", title: "", text: "And the boxes?", at: Date.now(), status: "new", batch: "b2" }])); return 1;`); await sleep(400);
    t = await top();
    check(t.length === 1 && /^Sent .*Waiting for/.test(t[0]), "a newer message takes its place at once");
    // A ring can go out and wake nobody: after five minutes the reply says what to do, also on a page left open, and an answer takes it away
    const late = (mins, more = {}) => js(`window.__deliver([{ id: "rlate", item: "", title: "", text: "And the boxes?", at: Date.now() - ${mins} * 60000, status: "new", batch: "b3", ...${JSON.stringify(more)} }]); return 1;`).then(() => sleep(300)).then(top);
    const HINT = " No answer yet? Say \u201ccheck the board\u201d in its chat.";
    check((await late(4))[0].endsWith("Waiting for the moving chat."), "four minutes after a Send it only waits");
    check((await late(6))[0].endsWith("Waiting for the moving chat." + HINT), `six minutes after: "${(await top())[0]}"`);
    await late(4); await js(`const now = Date.now; Date.now = () => now() + 120000; window.__minute.forEach(f => f()); window.__minute.forEach(f => f()); Date.now = now; return 1;`);
    check((await top())[0].split(HINT).length === 2, "on a page left open it comes by itself, and once");
    check((await late(9, { status: "done", answer: "They come along." }))[0] === "Answer: They come along.", "an answer takes its place");
    // A tick is for one step
    const lines = `${JSON.stringify(items)}`;
    await js(`localStorage.clear(); sessionStorage.clear(); localStorage.setItem("tick-check-ticks", JSON.stringify(["a", "b"])); return 1;`);
    await cdp("Page.navigate", { url }); await sleep(1200);
    s = await state();
    check(s.ticked.length === 0 && s.send === "Send all (0)", `ticks left by the older page, as bare ids, are dropped: ${s.send}`);
    const setItems = async rows => { await js(`window.__setItems(${JSON.stringify(rows)}); return 1;`); await sleep(400); };
    const base = JSON.parse(lines), a = base.find(x => x.id === "a");
    await js(`document.querySelector('[data-key="tick:a"]').click(); return 1;`); await sleep(200);
    s = await state();
    check(s.ticked.join() === "a" && s.send === "Send all (1)", "ticked Sign the lease");
    await setItems(base.map(x => x.id === "a" ? { ...x, next: "Pay the deposit of 900." } : x));
    s = await state();
    check(s.ticked.length === 0 && s.send === "Send all (0)", `its step changed: the tick is gone (${s.send})`);
    await js(`document.querySelector('[data-key="tick:a"]').click(); return 1;`); await sleep(200);
    await setItems(base.map(x => x.id === "a" ? { ...x, lane: "done" } : x));
    s = await state();
    check(s.send === "Send all (0)", `the line went to Done: nothing to send (${s.send})`);
    await setItems(base.map(x => x.id === "a" ? { ...x, next: "Sign the new copy." } : x));
    s = await state();
    check(s.ticked.length === 0 && s.send === "Send all (0)", "back in Needs you with a new step: not ticked");
    await setItems(base);
    s = await state();
    check(s.ticked.length === 0, "and not when its first step comes back either: the tick went with Done");
    await js(`document.querySelector('[data-key="tick:b"]').click(); return 1;`); await sleep(200);
    await cdp("Page.reload", {}); await sleep(1400);
    s = await state();
    check(s.ticked.join() === "b" && s.send === "Send all (1)", `an unchanged line keeps its tick through a reload: ${s.send}`);
    const stored = await js(`return localStorage.getItem("tick-check-ticks");`);
    check(/^\{"b":"you:[0-9a-z]+"\}$/.test(stored || ""), "what is kept is the line's id and a short key, no words: " + stored);
    // Send all stays in view from the first draft, however far down the board is
    {
      await setItems([...base, ...Array.from({ length: 40 }, (_, i) => ({ id: "g" + i, lane: "now", title: "One more job in hand, number " + (i + 1), team: "Sam", updated: Date.now() }))]);
      await js(`document.getElementById("lane-now").open = true; return 1;`); await sleep(250);
      const seen = async () => { await js(`scrollTo(0, document.documentElement.scrollHeight); return 1;`); await sleep(150); return js(`const b = document.getElementById("send-all").getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: innerHeight, y: Math.round(scrollY), text: document.getElementById("send-all").textContent };`); };
      await js(`[...document.querySelectorAll('[data-key^="tick:"]')].filter(e => e.checked && !e.disabled).forEach(e => e.click()); return 1;`); await sleep(150); const none = await seen();
      await js(`document.querySelector('[data-key="tick:g30"]').click(); return 1;`); await sleep(150); const one = await seen();
      check(none.y > 100 && none.bottom < 0 && one.top >= 0 && one.bottom <= one.h, `Send all is in view from the first draft, at the foot of a long board`);
      if (!(one.top >= 0)) console.log(JSON.stringify({ none, one }));
      await js(`document.querySelector('[data-key="tick:g30"]').click(); scrollTo(0, 0); return 1;`); await setItems(base); await js(`document.getElementById("lane-you").open = true; return 1;`); await sleep(200);
      await js(`const b = document.querySelector('[data-key="tick:b"]'); if (b && !b.checked) b.click(); return 1;`); await sleep(150);
    }
    // A lane's count stays in one piece, however long the first line's title and however many lines
    {
      await setItems([...base, ...Array.from({ length: 191 }, (_, i) => ({ id: "f" + i, lane: "done", title: "Ask the landlord whether the shelves in the back room can stay where they are until the summer", team: "Home", doneAt: Date.now() - i * 1000 }))]);
      const n = await js(`const e = document.querySelector("#lane-done .n"), r = document.createRange(); r.selectNodeContents(e); return { text: e.textContent, lines: new Set([...r.getClientRects()].map(x => Math.round(x.top))).size, wide: document.documentElement.scrollWidth <= innerWidth };`);
      check(n.text === "192" && n.lines === 1 && n.wide, `a lane's count is one piece: ${n.text}`);
      await setItems(base);
    }
    // The boxes grow with the words, line by line up to a limit, then scroll; a folded lane says what in it isn't sent
    const long = "Could the landlord leave the shelves in the back room, and say so in the lease before it is signed? ".repeat(3).trim();
    const tall = q => js(`const t = document.querySelector('${q}'); return { h: t.offsetHeight, hidden: t.scrollHeight - t.clientHeight, wide: document.documentElement.scrollWidth <= innerWidth };`);
    for (const [name, q] of [["a line's box", 'textarea[data-draft="a"]'], ["the box at the top", "#ask"]]) {
      const was = await tall(q);
      await js(`document.querySelector('${q}').focus(); return 1;`); await cdp("Input.insertText", { text: long }); await sleep(200);
      const now = await tall(q);
      await cdp("Input.insertText", { text: long.repeat(6) }); await sleep(200);
      const most = await tall(q);
      check(now.h > was.h && now.hidden <= 1 && now.wide && most.h <= 226 && most.h >= now.h && most.wide, `${name} grows with the words: ${was.h}, ${now.h}, then ${most.h} at most`);
    }
    const flag = () => js(`const f = document.querySelector("#lane-you .held"); return f && !f.hidden && f.offsetWidth ? f.textContent : "";`);
    const openFlag = await flag();
    await js(`document.querySelector('[data-key="lane:now"]').click(); return 1;`); await sleep(300);
    const foldedFlag = await flag();
    check(openFlag === "" && foldedFlag === "2 not sent", `folded, Needs you says "${foldedFlag}" for its reply and its tick; open, nothing`);
    await cdp("Page.reload", {}); await sleep(1400);
    check(await js(`return document.getElementById("ask").value.length > 1000 && document.querySelector('textarea[data-draft="a"]').value.length > 1000;`), "and a reload keeps every word");
    // A long due date or name never takes the title's room: under "Needs you" both are whole; elsewhere the title keeps half its line
    const room = await js(`const long = "Say whether the community hall can be booked for the second weekend, before the band is asked to hold the date", due = "when the printer replies, likely Monday", name = "The neighbourhood events and planning chat";
      window.__setItems([{ id: "a", lane: "you", title: "Sign the lease", order: 1 }, { id: "b", lane: "you", title: long, due, team: "Planning chat", order: 2 }, { id: "c", lane: "now", title: long, due, team: name }, { id: "d", lane: "done", title: long, team: name }]);
      await new Promise(r => setTimeout(r, 250)); for (const l of ["now", "done"]) { document.getElementById("lane-" + l).open = true; }
      await new Promise(r => setTimeout(r, 100)); const out = {}; for (const [l, id] of [["you", "b"], ["now", "c"], ["done", "d"]]) { document.getElementById("lane-" + l).open = true; await new Promise(r => setTimeout(r, 120)); const row = document.querySelector('[data-key="row:' + id + '"]'), t = row.querySelector(".title"), g = row.querySelector(".tag");
        const w = row.clientWidth; out[l] = { share: t.clientWidth / w, lines: Math.round(t.offsetHeight / parseFloat(getComputedStyle(t).lineHeight) || t.offsetHeight / 20), cut: t.scrollWidth > t.clientWidth + 1, tagCut: g.scrollWidth > g.clientWidth + 1, out: row.scrollWidth > w + 1 }; } return out;`);
    check(room.you.share > 0.5 && room.you.lines <= 5 && !room.you.cut && !room.you.tagCut && !room.you.out, `beside a long due date, what needs you is whole: ${Math.round(room.you.share * 100)}% of its line, ${room.you.lines} lines`);
    // A step that can only be taken in another chat comes first; what follows it isn't called "Your step"; the box says where a reply goes; and
    // a sent reply says that the step is still in that chat
    {
      await js(`window.__deliver([]); window.__setItems([{ id: "m", lane: "you", title: "Choose the cloth", must: "Say red or plain white.", next: "Then it goes on the list.", team: "Cakes", order: 1 }, { id: "a", lane: "you", title: "Sign the lease", next: "Sign it.", team: "Home", order: 2 }]); return 1;`); await sleep(300);
      const look = id => js(`document.getElementById("lane-you").open = true; const s = document.querySelector('[data-key="row:${id}"]'), d = s.closest("details"); if (!d.open) s.click(); await new Promise(r => setTimeout(r, 200)); const x = document.querySelector('[data-key="row:${id}"]').closest("details"); return { more: [...x.querySelectorAll(".more > p.must, .more > p.step")].map(p => p.textContent), hint: x.querySelector("textarea").placeholder, says: x.querySelector("textarea").getAttribute("aria-label"), said: [...x.querySelectorAll(".said")].map(p => p.textContent), wide: document.documentElement.scrollWidth <= innerWidth };`);
      const m = await look("m"), plain = await look("a");
      check(m.more.join("|") === "Only you, in the Cakes chat: Say red or plain white.|Then it goes on the list." && plain.more.join("|") === "Your step: Sign it.", `a step for another chat comes first, and only a step is called one: "${m.more.join('" "')}"`);
      check(m.hint === "A reply here goes to the moving chat" && m.says.includes("It goes to the moving chat.") && plain.hint === "Reply here, then Send all at the top", `its box says where a reply goes: "${m.hint}"`);
      await js(`window.__deliver([{ id: "r1", item: "m", text: "red", at: Date.now(), status: "new", batch: "z" }, { id: "r2", item: "a", text: "ok", at: Date.now(), status: "new", batch: "z" }]); return 1;`); await sleep(300);
      const m2 = await look("m"), plain2 = await look("a");
      check(/^Sent .*\. It went to the moving chat\. Your step is still in the Cakes chat\.$/.test(m2.said.join("|")) && /^Sent .*\. Waiting for the moving chat\.$/.test(plain2.said.join("|")) && m2.wide, `and once sent, where the step still is: "${m2.said[0]}"`);
      await js(`window.__deliver([{ id: "r1", item: "m", text: "Done. Said red.", at: Date.now(), status: "new", batch: "z" }]); return 1;`); await sleep(300);
      const m3 = await look("m");
      check(/^Sent .*\. Waiting for the moving chat\.$/.test(m3.said.join("|")), `after "Done." the step isn't said to be open: "${m3.said[0]}"`);
    }
    check(room.now.share > 0.5 && room.done.share > 0.5 && !room.now.out && !room.done.out, `and elsewhere the title keeps its room: ${Math.round(room.now.share * 100)}% and ${Math.round(room.done.share * 100)}%`);
    // A time ahead of the clock, as when Claude guessed it, is never shown as the last change or on its line
    const ahead = await js(`const at = Date.now(), old = at - 3 * 864e5, far = at + 30 * 864e5;
      window.__setItems([{ id: "a", lane: "you", title: "Sign the lease", order: 1, updated: old }, { id: "c", lane: "now", title: "Pack the kitchen", updated: far }, { id: "d", lane: "done", title: "Find a flat", doneAt: far }]);
      await new Promise(r => setTimeout(r, 250)); const day = ms => new Date(ms).toLocaleDateString([], { month: "short", day: "numeric" });
      return { stamp: document.getElementById("stamp").textContent, want: "Last change " + day(old), far: document.body.textContent.includes(day(far)) };`);
    check(ahead.stamp === ahead.want && !ahead.far, `a time ahead of the clock is left out: "${ahead.stamp}"`);
    check((await js("return window.__errors.length;")) === 0, "no script errors on the page");
  }

  // Side by side
  for (const W of [1100, 1440]) {
    console.log("-- side by side, " + W + " wide");
    const size = w => cdp("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false });
    await size(W); await cdp("Emulation.setTouchEmulationEnabled", { enabled: false, maxTouchPoints: 1 });
    await cdp("Page.navigate", { url }); await sleep(900); await js(`localStorage.clear(); sessionStorage.clear(); return 1;`); await cdp("Page.navigate", { url }); await sleep(1200);
    const lines = [{ id: "a", lane: "you", title: "Sign the lease", next: "Sign it at the desk. ".repeat(6), team: "Home", order: 1 }, { id: "b", lane: "you", title: "Choose the paint", next: "Pick one.", team: "Home", order: 2 }, ...Array.from({ length: 14 }, (_, i) => ({ id: "n" + i, lane: "now", title: "Pack box " + i, next: "Tape it shut.", team: "Sam" })),
      { id: "w", lane: "wait", title: "Move the piano", waitingOn: "the movers, Monday", team: "Sam" }, { id: "q", lane: "next", title: "Book the van", team: "Home" }, { id: "r", lane: "auto", title: "Water the plants, daily", team: "Home" }, { id: "d", lane: "done", title: "Find a flat", team: "Home" }];
    await js(`window.__setItems(${JSON.stringify(lines)}); return 1;`); await sleep(300);
    const spots = () => js(`return Object.fromEntries([...document.querySelectorAll("details.lane")].map(l => { const r = l.getBoundingClientRect(); return [l.id.slice(5), { x: Math.round(r.left), y: Math.round(r.top + scrollY), end: Math.round(r.bottom + scrollY), open: l.open }]; }));`);
    const open = p => Object.keys(p).filter(k => p[k].open).join();
    let p = await spots();
    check(open(p) === "you,now,wait,next,auto" && !p.done.open, `every lane is open but Done (${open(p)})`);
    check(p.you.x < p.now.x && p.now.x < p.wait.x && (W < 1400 ? p.next.x === p.wait.x : p.next.x > p.wait.x && p.next.y === p.wait.y) && [p.auto.x, p.done.x].every(x => x === p.next.x) && p.you.y === p.now.y && p.now.y === p.wait.y, W < 1400 ? "what needs you, what is being worked on, and the rest under each other" : "what needs you, what is being worked on, what is waiting, and the rest under each other");
    check(p.next.y - p.wait.end < 20 && p.auto.y - p.next.end < 20 && p.done.y - p.auto.end < 20 && await js("return document.documentElement.scrollWidth <= innerWidth;"), "no gap between the lanes of the third column, however long the second is, and nothing runs off the side");
    const xs = q => Object.keys(q).map(k => k + q[k].x).join();
    const before = xs(p); await js(`document.querySelector('[data-key="row:n3"]').click(); return 1;`); await sleep(300); let s = await state(), q = await spots();
    check(s.rows.join() === "row:n3" && open(q) === open(p) && xs(q) === before, `opening a line closes the other one, and no lane folds or changes its column (${s.rows})`);
    await js(`document.querySelector('[data-key="lane:done"]').click(); return 1;`); await sleep(300); q = await spots();
    check(open(q) === "you,now,wait,next,auto,done", "opening Done closes nothing");
    await js(`document.querySelector('[data-key="tick:b"]').click(); document.querySelector('[data-key="lane:you"]').click(); return 1;`); await sleep(300); q = await spots();
    const held = await js(`return document.querySelector("#lane-you .held").textContent;`);
    check(open(q) === "now,wait,next,auto,done" && held === "1 not sent", `a lane folds by itself, and says what in it isn't sent: ${held}`);
    await js(`window.__setItems(${JSON.stringify(lines)}); return 1;`); await sleep(300); q = await spots(); check(open(q) === "now,wait,next,auto,done", "and stays folded when the board changes");
    // A narrower window has one lane open, and what was typed is still there on the way back
    await js(`document.querySelector('[data-key="lane:you"]').click(); return 1;`); await sleep(250); await js(`const r = document.querySelector('[data-key="row:a"]'); r.click(); return 1;`); await sleep(250); await js(`document.querySelector('textarea[data-draft="a"]').focus(); return 1;`); await cdp("Input.insertText", { text: "On Friday" }); await sleep(150);
    await size(1040); await sleep(400); q = await spots(); const kept = () => js(`const t = document.querySelector('textarea[data-draft="a"]'); return t ? t.value : "";`);
    check(open(q) === "you" && await kept() === "On Friday", `narrower: one lane open (${open(q)}), and the words are kept`);
    await size(W); await sleep(400); q = await spots(); check(open(q).split(",").length >= 5 && await kept() === "On Friday", `wide again: side by side (${open(q)}), and the words are kept`);
    // Lanes that are empty and say nothing leave no hole
    await js(`window.__setItems(${JSON.stringify(lines.filter(l => !["wait", "auto"].includes(l.lane)))}); return 1;`); await sleep(300); q = await spots();
    check(!q.wait && !q.auto && q.next.y === q.you.y && q.done.y - q.next.end < 20, "without Waiting on and Runs on its own, Queued stands at the top of the third column");
    const tag = await js(`const c = getComputedStyle(document.querySelector('[data-key="row:b"] .tag')); return c.textTransform + " " + c.fontSize;`); check(tag === "none 12px", "names and dates: normal case, 12 pixels (" + tag + ")");
    check((await js("return window.__errors.length;")) === 0, "no script errors on the page");
  }
} finally { await web.close(); server.close(); }
console.log(failed ? `${failed} failed` : "ok: one open at a time, or side by side where there is room, and the tick sends exactly Done.");
process.exit(failed ? 1 : 0);
