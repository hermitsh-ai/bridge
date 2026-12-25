// node tools/other-chats.mjs: checks, in a real browser with a stand-in database, how the board page treats lines of the person's other chats:
//  - they are read only from data/users/<the viewer's id>/bridge/, stand in the same lanes, and open like any line;
//  - a line that asks in plain text shows its answers; one whose step is in its chat has no box and no answers, only the chat's link; none has a tick;
//  - a hostile line (another address as its link, a survey, markup, a lane or an id that isn't one) does nothing;
//  - one Send with both kinds: each answer is written once, to its own place, and the ring holds nothing of the other chats but their number;
//  - an answer that was passed on says so;
//  - where the page only asks now and then, a reply just sent stays in sight until the board's own copy arrives;
//  - without the "user" capability, or for a viewer without an id, nothing of them is read, drawn or sent.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, clearEarlier, sleep } from "./headless.mjs";

const template = readFileSync(new URL("../plugin/skills/board/template.html", import.meta.url), "utf8");
const A = "local_aaaaaaaa-0000-4000-8000-000000000001", B = "local_bbbbbbbb-0000-4000-8000-000000000002", C = "local_cccccccc-0000-4000-8000-000000000003", link = id => "claude://claude.ai/epitaxy/" + id;
const own = [{ id: "logo", lane: "you", title: "Pick a logo", next: "The first or the second.", team: "Home" }, { id: "van", lane: "now", title: "Book the van", team: "Home" }, { id: "chat:" + A, lane: "you", title: "A line of the board that wants to pass for a chat's", team: "Home" }];
const chats = [{ id: "chosen", chats: [A, B, C], looked: Date.now() - 25 * 60000 },
  { id: A, lane: "you", title: "Which front page?", team: "Design", next: "One is quicker to book from.", choices: [{ t: "One large picture", pick: 1 }, { t: "Six rooms" }], link: link(A) },
  { id: B, lane: "you", title: "Billing stands at a permission", team: "Billing", must: "Answer this in the Billing chat.", choices: [{ t: "Allow it" }, { t: "Refuse" }], link: link(B) },
  { id: C, lane: "now", title: "<img src=x onerror=\"window.__bad=1\"> Reads the news", team: "News+Release", link: "https://example.com/?q=x", survey: "https://claude.ai/artifact/AAAAAAAAAAAA", by: "x" },
  { id: "local_7f3a", lane: "you", title: "Not a chat's id" }, { id: "local_dddddddd-0000-4000-8000-000000000004", lane: "everywhere", title: "Not a lane" }];

const server = createServer((q, r) => {
  const url = new URL(q.url, "http://x"); if (url.pathname !== "/board") { r.writeHead(404); return r.end(); }
  const data = v => JSON.stringify(v).replace(/</g, "\\u003c"), who = url.searchParams.get("who");
  const mock = `<script>window.__errors = []; addEventListener("error", function (e) { window.__errors.push(String(e.message)); }); window.__writes = []; window.__rang = []; window.__read = []; window.__cb = {};
  (function () { var toDocs = function (rows) { return { docs: rows.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; }) }; };
    var store = { items: ${data(own)}, inbox: [], "data/users/u_me/bridge/chats": ${data(chats)}, "data/users/u_me/bridge/answers": [] };
    var asks = ${who === "asks"}, every = window.setInterval; window.setInterval = function (f, ms) { if (ms === 30000) (window.__pull = window.__pull || []).push(f); return every.apply(window, arguments); };
    var later = function (name) { return new Promise(function (ok) { setTimeout(function () { ok(toDocs(store[name] || [])); }, /inbox|answers/.test(name) ? 500 : 20); }); };
    var db = asks ? { collection: function (name) { return { get: function () { return later(name); } }; }, doc: function (path) { return { get: async function () { return { exists: true, data: function () { return { label: "House move", coordinator: "the moving chat", storageKey: "far-check", teams: ["Home"] }; } }; }, set: function (v) { var p = path.split("/"), id = p.pop(); (store[p.join("/")] = store[p.join("/")] || []).push(Object.assign({ id: id }, v)); return Promise.resolve(); } }; } } : { collection: function (name) { return { onSnapshot: function (cb) { window.__read.push(name); window.__cb[name] = function (rows) { store[name] = rows; cb(toDocs(rows)); }; setTimeout(function () { cb(toDocs(store[name] || [])); }, 40); } }; },
      doc: function (path) { return { onSnapshot: function (cb) { setTimeout(function () { cb({ exists: true, data: function () { return { label: "House move", coordinator: "the moving chat", storageKey: "far-check", teams: ["Home"] }; } }); }, 50); }, set: function (v) { window.__writes.push({ path: path, v: v }); return Promise.resolve(); } }; } };
    var comments = { canSendToClaude: async function () { return "available"; }, anchorFor: async function () { return {}; }, sendToClaude: async function (m) { window.__rang.push(m.text); return { threadId: "t1" }; } };
    var user = { id: async function () { return ${who === "noid" ? "null" : "\"" + (who === "guest" ? "u_guest" : "u_me") + "\""}; } };
    window.claude = { use: async function (n) { return n === "db" ? db : n === "comments" ? comments : n === "user" ? ${who === "old" ? "null" : "user"} : null; } }; })();</script>`;
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" }); r.end(template.replace("<script>", mock + "<script>"));
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
clearEarlier("bridge-far-"); const web = await browser("bridge-far-"), { cdp } = web; let failed = 0;
const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) failed++; };
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const open = async who => { await cdp("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/board?who=${who}` }); await sleep(900); await js(`localStorage.clear(); return 1;`); await cdp("Page.navigate", { url: `http://127.0.0.1:${server.address().port}/board?who=${who}` }); await sleep(900); };
  const row = id => `document.querySelector('[data-key="row:${id}"]')?.closest("details")`;
  await cdp("Page.enable"); await cdp("Emulation.setDeviceMetricsOverride", { width: 1300, height: 900, deviceScaleFactor: 1, mobile: false });

  await open("me");
  check((await js(`return document.querySelectorAll('[data-key^="row:"]').length;`)) === 5, "two lines of the board and three of other chats; the forged, the misnamed and the laneless aren't there");
  check((await js(`return document.querySelector('#lane-now').textContent.includes('<img src=x') && !window.__bad;`)) === true, "markup in another chat's line is only text");
  const seen = await js(`const f = r => ({ links: [...r.querySelectorAll("a")].map(a => a.getAttribute("href")), box: !!r.querySelector("textarea"), answers: r.querySelectorAll(".choice").length, tick: !!r.parentNode.querySelector("input[type=checkbox]"), survey: /survey/i.test(r.textContent) }); return { a: f(${row("chat:" + A)}), b: f(${row("chat:" + B)}), c: f(${row("chat:" + C)}), own: f(${row("logo")}) };`);
  check(seen.a.links.join() === link(A) && seen.a.box && seen.a.answers === 2 && !seen.a.tick, "a question in plain text: its chat's link, its answers and a box, no tick");
  check(seen.b.links.join() === link(B) && !seen.b.box && !seen.b.answers && !seen.b.tick, "a step to take in its chat: the link, and nothing to answer with");
  check(!seen.c.links.length && !seen.c.box && !seen.c.survey, "another address isn't a link, and a survey isn't opened");
  check(seen.own.box && seen.own.tick, "a line of the board is as it was");
  check(/Claude looked at your chats 25 minutes ago/.test(await js(`return document.getElementById("stamp").textContent;`)), "the head says how old the news of the chats is");

  await js(`${row("chat:" + A)}.querySelectorAll(".choice")[1].click(); return 1;`); await sleep(150);
  await js(`const t = ${row("logo")}.querySelector("textarea"); t.value = "The second one."; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("send-all").click(); return 1;`); await sleep(900);
  const sent = await js(`return { writes: window.__writes, rang: window.__rang };`), far = sent.writes.filter(w => w.path.startsWith("data/")), near = sent.writes.filter(w => w.path.startsWith("inbox/"));
  check(sent.writes.length === 2 && far.length === 1 && near.length === 1, "one Send, one write for each answer");
  check(/^data\/users\/u_me\/bridge\/answers\/r[a-z0-9]+$/.test(far[0]?.path) && far[0].v.chat === A && far[0].v.question === "Which front page?" && far[0].v.text === 'Chose "Six rooms".' && far[0].v.status === "new" && far[0].v.batch === near[0]?.v.batch, "the other chat's answer lies in the private place, with its chat, question and batch");
  check(!JSON.stringify(near).includes("rooms") && !JSON.stringify(near).includes(A), "and nothing of it in the inbox");
  check(sent.rang.length === 1 && sent.rang[0].startsWith(`Board replies (1) [batch ${near[0]?.v.batch}], and 1 answer for other chats:\n- [logo] "Pick a logo": The second one.`) && !/front page|rooms|Design|local_/i.test(sent.rang[0]), "the ring names their number and the batch, nothing else");
  await js(`window.__cb["data/users/u_me/bridge/answers"]([Object.assign({ id: ${JSON.stringify(far[0]?.path.split("/").pop())} }, ${JSON.stringify(far[0]?.v)}, { status: "sent" })]); return 1;`); await sleep(200);
  check(/Passed on to the Design chat\./.test(await js(`return ${row("chat:" + A)}.textContent;`)), "once passed on, the line says so");

  await open("asks"); await sleep(400);
  const sentLines = () => js(`return [${row("chat:" + A)}, ${row("logo")}].map(r => (r.textContent.match(/Sent /g) || []).length).join();`);
  await js(`${row("chat:" + A)}.querySelectorAll(".choice")[1].click(); const t = ${row("logo")}.querySelector("textarea"); t.value = "The second one."; t.dispatchEvent(new Event("input", { bubbles: true })); document.getElementById("send-all").click(); return 1;`); await sleep(400);
  const at0 = await sentLines(); await js(`window.__pull.forEach(f => f()); return 1;`); await sleep(200); const at1 = await sentLines(); await sleep(700); const at2 = await sentLines();
  check(at0 === "1,1" && at1 === "1,1" && at2 === "1,1", `a page that only asks now and then: sent stays in sight, and once (${at0}; ${at1}; ${at2})`);

  for (const [who, what] of [["old", "a page that doesn't declare \"user\""], ["noid", "a viewer without an id"]]) { await open(who); const s = await js(`return { rows: document.querySelectorAll('[data-key^="row:"]').length, read: window.__read, stamp: document.getElementById("stamp").textContent };`); check(s.rows === 2 && !s.read.some(p => p.startsWith("data/")) && !/your chats/.test(s.stamp), what + ": nothing of other chats is read or drawn"); }
  await open("guest"); const g = await js(`return { rows: document.querySelectorAll('[data-key^="row:"]').length, read: window.__read.filter(p => p.startsWith("data/")) };`);
  check(g.rows === 2 && g.read.length === 2 && g.read.every(p => p.startsWith("data/users/u_guest/bridge/")), "somebody else asks only for their own place, and sees the board's lines alone");
  check((await js(`return window.__errors.length;`)) === 0, "no script errors on the page");
} finally { await web.close(); server.close(); }
console.log(failed ? failed + " failed" : "ok: other chats' lines are read, answered and kept apart as they should be"); process.exit(failed ? 1 : 0);
