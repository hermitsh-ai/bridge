// node tools/survey-line.mjs: checks a line that carries a survey on the board page, in a real browser, at a phone's
// width with touch and at a computer's. It serves the page from its template with a stand-in database, comments and
// embed, and starts a headless Edge or Chrome (tools/headless.mjs, which stops only what it started):
//  - a line with a survey link says "survey" and has "Answer the survey", which opens the survey over the board as an
//    embed of that link and nothing else, with the keyboard's focus on its close button;
//  - what the survey emits is untrusted: anything but { answered: true } changes nothing; { answered: true } ticks that
//    line, named "Answered", and Send all then sends exactly "Answers are in on the survey page for [id]."
//  - Escape closes it, removes the embed and gives the focus back;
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
const server = createServer((q, r) => {
  if (new URL(q.url, "http://x").pathname !== "/board") { r.writeHead(404); return r.end(); }
  const data = v => JSON.stringify(v).replace(/</g, "\\u003c");
  const mock = `<script>window.__errors = []; addEventListener("error", function (e) { window.__errors.push(String(e.message)); });
  window.__writes = []; window.__rang = []; window.__calls = []; window.__removed = 0; window.__emit = null;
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
      return { tag: s.querySelector(".tag").textContent, btn: b ? b.textContent : "", href: b ? b.href : "", target: b ? b.target : "", sly: !!document.querySelector('[data-key="survey:sly"]'), slyTag: document.querySelector('[data-key="row:sly"] .tag').textContent };`);
    check(/survey/.test(face.tag) && face.btn.includes("Answer the survey") && face.btn.includes("Opens over the board") && face.href === SURVEY && face.target === "_blank", `the line says survey and has "Answer the survey", opening over the board`);
    check(!face.sly && !/survey/.test(face.slyTag), "a link that isn't a claude.ai artifact shows no survey");

    await js(`document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(400);
    const open = await js(`return { shown: !document.getElementById("survey-veil").hidden, calls: window.__calls, title: document.getElementById("survey-title").textContent, focus: document.activeElement.id };`);
    check(open.shown && open.calls.length === 1 && JSON.stringify(open.calls[0]) === JSON.stringify({ server: "Artifacts", tool: "render_artifact", input: { slug: SURVEY } }) && open.title === "Choose the cover photo" && open.focus === "survey-close",
      "it opens over the board, as an embed of its own link only, focus on Close");

    await js(`window.__emit({ answered: "yes" }); window.__emit({ data: { answered: 1 } }); window.__emit("answered"); window.__emit(null); return 1;`); await sleep(300);
    let st = await js(`const t = document.querySelector('[data-key="tick:pick-cover"]'); return { ticked: t.checked, send: document.getElementById("send-all").textContent };`);
    check(!st.ticked && st.send === "Send all (0)", "anything but { answered: true } changes nothing");
    await js(`window.__emit({ answered: true }); return 1;`); await sleep(400);
    st = await js(`const t = document.querySelector('[data-key="tick:pick-cover"]'); return { ticked: t.checked, name: t.getAttribute("aria-label"), send: document.getElementById("send-all").textContent, shown: !document.getElementById("survey-veil").hidden };`);
    check(st.ticked && st.name === "Answered: Choose the cover photo" && st.send === "Send all (1)" && st.shown, `{ answered: true } ticks the line, "${st.name}", and the survey stays open`);

    await key("Escape", "Escape", 27);
    const closed = await js(`return { hidden: document.getElementById("survey-veil").hidden, removed: window.__removed, focus: document.activeElement.getAttribute("data-key"), said: document.querySelector('[data-key="survey:pick-cover"] .sv-d').textContent };`);
    check(closed.hidden && closed.removed === 1 && closed.focus === "survey:pick-cover", "Escape closes it, removes the embed and gives the focus back");
    check(closed.said === "Answered \u00B7 Send all tells the planning chat", "the button says it is answered, in words: " + closed.said);

    await js(`document.getElementById("send-all").click(); return 1;`); await sleep(900);
    const out = await js(`return { writes: window.__writes.map(w => [w.v.item, w.v.text]), rang: window.__rang, name: document.querySelector('[data-key="tick:pick-cover"]').getAttribute("aria-label") };`);
    check(JSON.stringify(out.writes) === JSON.stringify([["pick-cover", "Answers are in on the survey page for [pick-cover]."]]) && out.rang.length === 1 && out.rang[0].includes('- [pick-cover] "Choose the cover photo": Answers are in on the survey page for [pick-cover].'),
      "Send all sends exactly the survey's message, in one ring");
    check(out.name === "Answered, sent: Choose the cover photo", "afterwards the line shows it was sent: " + out.name);
    const after = await js(`return document.querySelector('[data-key="survey:pick-cover"] .sv-d').textContent;`);
    check(after === "Told the planning chat you\u2019ve answered", "and the button says so: " + after);

    // The survey says it is answered each time its last button is pressed: after the message has gone, that is no news
    await js(`document.querySelector('[data-key="survey:pick-cover"]').click(); return 1;`); await sleep(400);
    await js(`window.__emit({ answered: true }); window.__emit({ answered: true }); return 1;`); await sleep(300);
    const again = await js(`const r = { send: document.getElementById("send-all").textContent, title: document.querySelector("#survey-body > div").title }; document.getElementById("survey-close").click(); return r;`); await sleep(200);
    check(again.send === "Send all (0)" && again.title === "Survey for Choose the cover photo", "answered again after it was sent: nothing more to send");

    // A survey shown in the chat: one press asks the chat that keeps the board for it, and nothing else goes
    await js(`document.querySelector('[data-key="row:venue"] summary, [data-key="row:venue"]').click(); return 1;`); await sleep(300);
    const inChat = await js(`const b = document.querySelector('[data-key="survey:venue"]'); return { tag: document.querySelector('[data-key="row:venue"] .tag').textContent, b: b ? b.tagName + " " + b.textContent : "" };`);
    check(/survey/.test(inChat.tag) && inChat.b === "BUTTON Answer the surveyAsks the planning chat to show it", "a survey in the chat: " + inChat.b);
    await js(`document.querySelector('[data-key="survey:venue"]').click(); return 1;`); await sleep(900);
    const asked = await js(`return { last: window.__writes.slice(1).map(w => [w.v.item, w.v.text]), rang: window.__rang.length, said: document.querySelector('[data-key="survey:venue"] .sv-d').textContent, send: document.getElementById("send-all").textContent };`);
    check(JSON.stringify(asked.last) === JSON.stringify([["venue", 'Show the survey for [venue] "Pick the hall".']]) && asked.rang === 2 && asked.send === "Send all (0)", "one press sends just its fixed words, in one ring");
    check(asked.said === "Asked the planning chat to show it", "and the button says so: " + asked.said);

    // A page that can't embed: the button opens the survey in its own tab, and nothing opens over the board
    await cdp("Page.navigate", { url: url + "?noembed=1" }); await sleep(1300);
    const plain = await js(`const b = document.querySelector('[data-key="survey:pick-cover"]'); b.addEventListener("click", e => { window.__prevented = e.defaultPrevented; e.preventDefault(); }); b.click();
      await new Promise(r => setTimeout(r, 200)); return { text: b.textContent, target: b.target, prevented: window.__prevented, shown: !document.getElementById("survey-veil").hidden };`);
    check(plain.text.includes("Opens in its own tab") && plain.target === "_blank" && plain.prevented === false && !plain.shown, "where the page can't embed, it opens in its own tab");
    check((await js("return window.__errors.length;")) === 0, "no script errors on the page");
  }
} finally { await web.close(); server.close(); }
console.log(failed ? `${failed} failed` : "ok: a line's survey opens over the board, and its answers reach Claude as one plain message");
process.exit(failed ? 1 : 0);
