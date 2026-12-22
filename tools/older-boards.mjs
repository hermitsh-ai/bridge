// node tools/older-boards.mjs: older boards and the Waiting on lane, in a real browser. It serves two board pages from this
// process with a stand-in database, and starts a headless Edge or Chrome (tools/headless.mjs, which stops only what it
// started):
//  1. the four-file "Who's on what" page (Bridge's first) with a wait line in its data: it leaves the line out (why the
//     skill checks the page before writing one);
//  2. the new page with that board's old data and no storageKey: it draws no Waiting on lane, and this browser's drafts,
//     open lanes and thread under "whos-on-what" are not found (what is lost without step 5.2);
//  3. the same with storageKey "whos-on-what" merged in: the draft, open lanes and thread are all found;
//  4. the new page with a wait line: it shows the line and what it waits on, as text.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, clearEarlier, sleep } from "./headless.mjs";
const ROOT = new URL("../", import.meta.url);
// The four-file page is Bridge's first, from this repository's history: the version a board made then still runs
const pages = { old: execFileSync("git", ["show", "4c3fe4a:index.html"], { cwd: ROOT, encoding: "utf8" }), now: readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8") };
const oldItems = [{ id: "a", lane: "you", title: "Sign the lease", next: "Reply yes." }, { id: "b", lane: "now", title: "Pack the kitchen", team: "Sam" }, { id: "c", lane: "next", title: "Book the van" }, { id: "d", lane: "done", title: "Find a flat" }];
const waitLine = { id: "w", lane: "wait", title: "Move the piano", waitingOn: "<b>the movers</b>, Monday" };
const cases = {
  old: { page: "old", items: [...oldItems, waitLine], meta: {} },
  bare: { page: "now", items: oldItems, meta: {} },
  kept: { page: "now", items: oldItems, meta: { storageKey: "whos-on-what" } },
  wait: { page: "now", items: [...oldItems, waitLine], meta: { storageKey: "whos-on-what" } }
};
const server = createServer((q, r) => {
  const c = cases[new URL(q.url, "http://x").searchParams.get("c")]; if (!c) { r.writeHead(404); return r.end(); }
  const data = v => JSON.stringify(v).replace(/</g, "\\u003c");
  const mock = `<script>window.__errors = []; addEventListener("error", function (e) { window.__errors.push(String(e.message)); });
  (function () {
    var docs = ${data(c.items)}.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; });
    var meta = ${data(c.meta)};
    window.claude = { use: async function (n) { return n !== "db" ? null : {
      collection: function (name) { return { onSnapshot: function (cb) { setTimeout(function () { cb({ docs: name === "items" ? docs : [] }); }, 40); } }; },
      doc: function () { return { onSnapshot: function (cb) { setTimeout(function () { cb({ exists: true, data: function () { return meta; } }); }, 50); } }; }
    }; } };
  })();</script>`;
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  r.end(pages[c.page].replace("<script>", mock + "<script>"));
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
const origin = `http://127.0.0.1:${server.address().port}`;
clearEarlier("bridge-compat-");
const web = await browser("bridge-compat-");
let failed = 0;
const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) failed++; };
try {
  const { cdp } = web;
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cdp("Page.enable"); await cdp("Runtime.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1200, height: 800, deviceScaleFactor: 1, mobile: false });
  const go = async c => { await cdp("Page.navigate", { url: `${origin}/board?c=${c}` }); await sleep(1500); };
  const titles = () => js(`return [...document.querySelectorAll("details.row summary .title")].map(e => e.textContent);`);

  // 1. the four-file page leaves a wait line out
  await go("old");
  const seenOld = await titles();
  check(seenOld.includes("Sign the lease") && !seenOld.includes("Move the piano"), `the four-file page leaves out a wait line (shows ${seenOld.length} of 5)`);
  // What its browser kept, under its own default key
  await js(`localStorage.clear(); localStorage.setItem("whos-on-what-drafts", JSON.stringify({ c: "Ask about the big van" })); localStorage.setItem("whos-on-what-lanes", JSON.stringify({ you: true, now: true, next: true, auto: true, done: true })); localStorage.setItem("whos-on-what-thread", "thread-1"); return 1;`);

  // 2. the new page, the old data, no storageKey: no Waiting on lane; this browser's things not found
  await go("bare");
  const bare = await js(`return { wait: !!document.getElementById("lane-wait"), lanes: [...document.querySelectorAll(".lane > summary > span:first-child")].map(e => e.textContent), draft: [...document.querySelectorAll("textarea")].some(t => t.value === "Ask about the big van"), doneOpen: document.getElementById("lane-done").open, bar: document.getElementById("bar").textContent };`);
  check(!bare.wait, "the new page draws no Waiting on lane for an old board: " + bare.lanes.join(", "));
  check(bare.lanes.includes("Queued") && !bare.lanes.includes("Up next"), "its queued lane is called Queued");
  check(!/waiting/.test(bare.bar), "no waiting count when nothing waits: " + bare.bar.replace(/\s+/g, " ").trim());
  check(!bare.draft && !bare.doneOpen, "without storageKey, the old key's draft and open lanes are not found (what step 5.2 prevents)");

  // 3. with storageKey "whos-on-what" merged in: everything this browser kept is found
  await go("kept");
  await js(`document.querySelector('details.row summary[data-key="row:c"]').click(); return 1;`); await sleep(300);
  const kept = await js(`return { draft: [...document.querySelectorAll("textarea")].some(t => t.value === "Ask about the big van"), doneOpen: document.getElementById("lane-done").open, thread: localStorage.getItem("whos-on-what-thread") };`);
  check(kept.draft && kept.doneOpen && kept.thread === "thread-1", "with storageKey whos-on-what, the draft, the open lanes and the thread carry over");

  // 4. a wait line on the new page, what it waits on as text
  await go("wait");
  const w = await js(`const s = document.querySelector('#lane-wait summary[data-key="row:w"]'); return { on: s?.querySelector(".on")?.textContent, bold: !!s?.querySelector(".on b"), bar: document.getElementById("bar").textContent };`);
  check(w.on === "on <b>the movers</b>, Monday" && !w.bold, "a wait line says what it waits on, as text: " + w.on);
  check(/1 waiting/.test(w.bar), "the count says 1 waiting");
  check((await js("return window.__errors.length;")) === 0, "no script errors on the page");
} finally { await web.close(); server.close(); }
console.log(failed ? `${failed} failed` : "ok: older boards keep working, and the Waiting on lane shows on the new page");
process.exit(failed ? 1 : 0);
