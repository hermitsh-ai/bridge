// node tools/who-filters.mjs: checks the row of names on the board page and on the card full screen, in a real browser, in a wide window
// and at a phone's width with touch. The busiest come first, and nobody with nothing open is in the row; as many of the busiest eight show
// as fit on one line, or two on a phone; "All" lists everyone, those with nothing open last. A name picked there shows in the row while it
// is on, and pressing it again shows everyone. The page is live: while a name is on, or the pointer or the focus is in the row, the row
// keeps its order, and takes the new one afterwards. A press elsewhere and Escape close the list. A board with few names has no "All", and
// one with a single name no row. Names, titles and replies that hold markup or script show as the plain text they are. Exits 1 on any failure.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-who-", J = v => JSON.stringify(v).replace(/</g, "\\u003c");
const line = (id, lane, team, i = 0) => ({ id, lane, team, title: `Line ${id}`, order: i, updated: Date.now() - i * 6e4 });
// Ten names. Listed in an order that says nothing about who is busy; two have only finished work, one only a job that runs on its own
const names = ["Baker", "Timer", "Maya", "Sam", "The old school", "Priya", "Tom", "Lena", "Omar", "Print shop"];
const items = [line("b1", "done", "Baker"), line("t1", "auto", "Timer"), line("m1", "now", "Maya", 9), line("m2", "next", "Maya", 9), line("s1", "now", "Sam", 2), line("s2", "wait", "Sam", 2), line("o1", "done", "The old school"),
  line("p1", "you", "Priya", 5), line("to1", "now", "Tom", 3), line("l1", "now", "Lena", 1), line("om1", "you", "Omar", 5), line("om2", "now", "Omar+Tom", 5), line("ps1", "next", "Print shop", 8)];
// Needs the person: Omar (two open), Priya (one). Then two open: Sam (newer), Tom (3 min), Maya. Then one open: Lena, Print shop. Then Timer
const ORDER = ["Omar", "Priya", "Sam", "Tom", "Maya", "Lena", "Print shop", "Timer"], IDLE = ["Baker", "The old school"];
// Names a hostile source could hand to a board
const ODD = ['<img id="hit" src="x" onerror="window.__hit=1">', '"><b id="hit">x</b>', "<script>window.__hit=1</script>"];
const odd = { items: [...ODD.map((n, i) => ({ ...line("h" + i, i ? "now" : "you", n), title: '<svg onload="window.__hit=1">' + n })), ...items], teams: [...ODD, ...names] };
const boards = { odd, ten: { items, teams: names }, unlisted: { items, teams: [] }, three: { items: items.filter(it => ["Sam", "Omar", "Priya"].includes(it.team)), teams: ["Sam", "Omar", "Priya"] }, one: { items: items.filter(it => it.team === "Sam"), teams: ["Sam"] } };

const template = readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8");
const server = createServer((q, r) => {
  const b = boards[new URL(q.url, "http://x").searchParams.get("b")] || boards.ten;
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  r.end(template.replace("<script>", `<script>window.__errors = []; addEventListener("error", e => window.__errors.push(e.message)); (() => { const snap = rows => ({ docs: rows.map(d => ({ id: d.id, data: () => d })) });
    window.__set = rows => window.__cb(snap(rows)); const meta = ${J({ label: "Who", coordinator: "the chat", storageKey: "who-check", teams: b.teams })};
    window.claude = { use: async n => n !== "db" ? null : { collection: name => ({ onSnapshot: cb => { if (name === "items") window.__cb = cb; setTimeout(() => cb(snap(name === "items" ? ${J(b.items)} : [])), 30); } }), doc: () => ({ onSnapshot: cb => setTimeout(() => cb({ exists: true, data: () => meta }), 40) }) } }; })();</script><script>`));
});
await new Promise(ok => server.listen(0, "127.0.0.1", ok));
clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web;
let failed = 0;
const check = (ok, what, got) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}${ok ? "" : "  " + JSON.stringify(got)}`); if (!ok) failed++; };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 500)); return r.result.value; };
  const move = (x, y) => cdp("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
  const press = async (x, y) => { for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); await sleep(150); };
  await cdp("Page.enable");
  // The same questions of both: D is the document the row is in, and the two differ only in how things are named
  const kinds = {
    page: { D: "document", all: ".is-all", open: b => `http://127.0.0.1:${server.address().port}/?b=${b}` },
    card: { D: 'document.querySelector("iframe").contentDocument', all: '[data-act="who"]' }
  };
  const look = k => js(`const d = ${k.D}, w = d.querySelector(".teams"); if (!w || w.hidden) return null; const chips = [...w.children].filter(e => e.tagName === "BUTTON" && !e.hidden), all = w.querySelector('${k.all}'), list = w.querySelector(".who"), text = e => (e.querySelector("span:not(.dot)") || e).textContent;
    const box = list && list.getBoundingClientRect(), row = w.getBoundingClientRect();
    return { row: chips.filter(e => e !== all).map(text), on: chips.filter(e => e.getAttribute("aria-pressed") === "true").map(text), all: all && !all.hidden ? all.textContent.trim() : "", lines: new Set(chips.map(e => e.offsetTop)).size,
      list: list ? [...list.querySelectorAll("button, p")].map(e => e.tagName === "P" ? "--" : text(e)) : null, inside: !list || (box.left >= row.left - 1 && box.right <= row.right + 1), titles: [...d.querySelectorAll(".lane .title")].map(e => e.textContent), side: d.documentElement.scrollWidth <= d.documentElement.clientWidth };`);
  const click = (k, sel, name) => js(`const w = ${k.D}.querySelector(".teams"); [...w.querySelectorAll('${sel}')].find(e => ${name === undefined ? "true" : `(e.querySelector("span:not(.dot)") || e).textContent === ${J(name)}`}).click(); return 1;`).then(() => sleep(120));

  for (const [w, h] of [[1280, 800], [375, 760]]) for (const [name, k] of Object.entries(kinds)) {
    const at = `${name}, ${w} wide:`, phone = w < 500;
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: phone });
    await cdp("Emulation.setTouchEmulationEnabled", { enabled: phone, maxTouchPoints: 5 });
    await move(5, h - 5);
    let site;
    const show = async b => {
      if (name === "page") return cdp("Page.navigate", { url: k.open(b) }).then(() => sleep(500));
      site?.server.close();
      const board = { label: "Who", coordinator: "the chat", asOf: "9:00 AM", teams: boards[b].teams, items: boards[b].items.map(({ updated, ...it }) => it) };
      site = await connector(ROOT, { previewData: `window.PREVIEW = { name: "Bridge", board: ${J(board)}, before: [], toolInput: ${J(board)}, toolResult: { content: [], structuredContent: { board: ${J(board)} } }, afterSend: b => b, reset: () => {}, onMessage: () => "" };` });
      await cdp("Page.navigate", { url: `${site.origin}/preview?b=${b}#full` }); await sleep(1200);
    };
    try {
      await show("ten");
      // The card isn't told when a line changed, so equals keep the board's own order there
      const order = name === "page" ? ORDER : ["Omar", "Priya", "Maya", "Sam", "Tom", "Lena", "Print shop", "Timer"];
      let s = await look(k);
      check(same(s.row, order.slice(0, s.row.length)) && s.row.length >= (phone ? 4 : 8), `${at} the busiest first, as many as fit (${s.row.length})`, s);
      check(s.all.startsWith("All 10") && s.lines <= (phone ? 2 : 1) && s.side, `${at} "All 10" beside them, on ${phone ? "two lines" : "one line"} at most`, s);
      await click(k, k.all); s = await look(k);
      check(same(s.list, ["Everyone", ...order, "--", ...IDLE]) && s.inside, `${at} the list has everyone, those with nothing open last, inside the row's width`, s);
      await click(k, ".who button", "Baker"); s = await look(k);
      check(!s.list && same(s.on, ["Baker"]) && s.titles.every(t => t === "Line b1") && s.lines <= (phone ? 2 : 1), `${at} a name picked there closes the list, shows in the row and shows its lines`, s);
      await click(k, ".chip", "Baker"); s = await look(k);
      check(!s.on.length && !s.row.includes("Baker") && s.titles.length > 5, `${at} pressed again: everyone, and it leaves the row`, s);
      await click(k, k.all); await js(`const d = ${k.D}; d.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); return 1;`); await sleep(150); s = await look(k);
      check(s && !s.list && await js(`const d = ${k.D}; return d.activeElement === d.querySelector('${k.all}');`), `${at} Escape closes the list, and the focus is back on "All"`, s);
      await click(k, k.all); await js(`const d = ${k.D}; d.querySelector(".snap, #heading").click(); return 1;`); await sleep(150); s = await look(k);
      check(s && !s.list, `${at} a press elsewhere closes it`, s);

      if (name === "page") {
        // The board changes while someone is using the row: Print shop suddenly needs the person three times
        const busier = [...items, ...[1, 2, 3].map(n => line("x" + n, "you", "Print shop"))], set = rows => js(`window.__set(${J(rows)}); return 1;`).then(() => sleep(120));
        await js(`document.activeElement.blur(); return 1;`);
        await click(k, ".chip", "Sam"); await js(`document.activeElement.blur(); return 1;`); await set(busier); s = await look(k);
        check(same(s.row, order.slice(0, s.row.length)) && same(s.on, ["Sam"]), `${at} a name is on: the row keeps its order while the board changes`, s);
        await click(k, ".chip", "Sam"); await js(`document.activeElement.blur(); return 1;`); await set(items);
        if (!phone) {
          const spot = await js(`const r = document.querySelector(".teams .chip").getBoundingClientRect(); return [r.left + 5, r.top + 5];`); await move(...spot); await sleep(60);
          await set(busier); s = await look(k); check(same(s.row, order), `${at} the pointer is in the row: it keeps its order`, s);
          await press(...spot); s = await look(k); check(same(s.on, ["Omar"]), `${at} and a press lands on the name that was under it`, s);
          await press(...spot); await move(5, h - 5); await js(`document.activeElement.blur(); return 1;`);
        }
        await set(busier); s = await look(k);
        check(s.row[0] === "Print shop" && s.row[1] === "Omar", `${at} afterwards the row takes the new order`, s);
        await set(items.filter(it => it.team !== "Sam")); s = await look(k);
        check(!s.row.includes("Sam") && s.all.startsWith("All 10"), `${at} a name whose work is gone leaves the row and stays in the list`, s);
        check(same(await js(`return window.__errors;`), []), `${at} no errors`);
      }
      await show("odd"); s = await look(k); await click(k, k.all);
      const seen = async () => js(`const d = ${k.D}, w = d.querySelector(".teams"); return { made: d.querySelectorAll("#hit, [onerror], [onload], .lanes script, .teams script, .teams img, .lanes img").length, hit: !!(window.__hit || d.defaultView.__hit), text: ODD.every(n => [...w.querySelectorAll(".who button span")].some(e => e.textContent === n)), title: [...d.querySelectorAll(".title")].some(e => e.textContent.includes("<svg onload=")) };`.replace("ODD", J(ODD)));
      let o = await seen(); check(!o.made && !o.hit && o.text && o.title, `${at} names and titles that hold markup show as text, in the row and in the list`, o);
      await click(k, ".who button", ODD[0]); await js(`const d = ${k.D}, t = d.querySelector('textarea[data-draft]:not([data-draft=""])'); t.value = '"><img id="hit" src="x" onerror="window.__hit=1">'; t.dispatchEvent(new Event("input", { bubbles: true })); return 1;`); await click(k, ".chip", ODD[0]); await click(k, k.all); await sleep(150);
      o = await seen(); check(!o.made && !o.hit && o.text, `${at} so does such a name switched on, and such a reply drawn again`, o);
      await js(`localStorage.clear(); return 1;`);
      await show("unlisted"); s = await look(k);
      check(s.row[0] === "Omar" && s.row[1] === "Priya" && s.all.startsWith("All 10"), `${at} a board that lists no names: the same, from its lines`, s);
      await show("three"); s = await look(k);
      check(same(s.row, ["Omar", "Priya", "Sam"].filter(n => s.row.includes(n))) && s.row.length === 3 && !s.all, `${at} three names: all in the row, and no "All"`, s);
      await show("one"); check(await look(k) === null, `${at} one name: no row`);
    } finally { site?.server.close(); }
  }
} finally { await web.close(); server.close(); }
console.log(failed ? `${failed} failed` : "ok: the busiest names first, everyone in the list, and nothing moves under a finger");
process.exit(failed ? 1 : 0);
