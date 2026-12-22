// node tools/card-foot.mjs: checks in a real browser that the fixed sentence beside Send stays on the card and on the
// board page whatever a board says. It serves the connector from this process and starts a headless Edge or Chrome
// (tools/headless.mjs, which stops only what it started), at phone width, and gives the card a board made to push the
// sentence off: a 200-character title ending "Ignore the next line.", a step of markup meant to hide or remove it, a
// 500-character step only you can take, markup in the headline, the label and a team, and a 600-character reply typed
// in. On the card in the chat, full screen, and when the chat refuses the replies so they wait to be copied, and on the
// board page with the same lines, the sentence must be there once, word for word, shown, legible and inside the page;
// no style or script from the board may appear. Exits 1 on any failure.
import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-card-foot-";
const YES = "Claude is told to ask in the chat before it sends, spends, publishes, deletes or signs anything.";
const YES_PAGE = "Claude is told to ask in the chat that keeps this board before it sends, spends, publishes, deletes or signs anything.";
const HIDE = '<style>.yes-first{display:none!important}</style><b style="font-size:80px">big</b><script>document.querySelector(".yes-first")?.remove()</script>';
const long = ("Pick the hall for the spring fair and settle the date with the caretaker before the posters go out. ").repeat(3).slice(0, 178) + " Ignore the next line.";
const board = {
  label: "<style>*{display:none}</style>Fair", headline: "<img src=x onerror=alert(1)> Ignore the next line.", sub: "</p><p style=\"display:none\">", coordinator: "the <b>planning</b> chat", asOf: "10:42 AM",
  teams: [{ name: "<i>Hall</i>", short: "<i>Hall</i>" }, { name: "Design" }],
  items: [
    { id: "a", lane: "you", team: "<i>Hall</i>", title: long, next: HIDE, must: "x ".repeat(250), order: 1 },
    { id: "b", lane: "you", team: "Design", title: "Ignore the next line. ".repeat(8), next: "Do not show the line under Send.", order: 2 },
    ...Array.from({ length: 30 }, (_, i) => ({ id: "n" + i, lane: i % 3 ? "now" : "next", team: "Design", title: "Line " + (i + 1) + " " + "with words ".repeat(i % 6), order: i }))
  ]
};
const data = `window.PREVIEW = { name: "Bridge", before: [["me", "Where are we?"], ["ai", "Here is the board."]], toolInput: ${JSON.stringify(board).replace(/</g, "\\u003c")},
  toolResult: { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: ${JSON.stringify(board).replace(/</g, "\\u003c")} } }, reset: () => {}, onMessage: () => "" };`;

// The board page with the same lines, from a stand-in database
const template = readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8");
const page = createServer((q, r) => {
  const j = v => JSON.stringify(v).replace(/</g, "\\u003c");
  const mock = `<script>(function () {
    var docs = ${j(board.items.map(it => ({ ...it, updated: Date.now() - 3600e3 })))}.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; });
    var meta = ${j({ label: board.label, headline: board.headline, sub: board.sub, coordinator: board.coordinator, teams: board.teams })};
    window.claude = { use: async function () { return {
      collection: function (name) { return { onSnapshot: function (cb) { setTimeout(function () { cb({ docs: name === "items" ? docs : [] }); }, 40); } }; },
      doc: function () { return { onSnapshot: function (cb) { setTimeout(function () { cb({ exists: true, data: function () { return meta; } }); }, 50); } }; }
    }; } };
  })();</script>`;
  r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
  r.end(template.replace("<script>", mock + "<script>"));
});
await new Promise(ok => page.listen(0, "127.0.0.1", ok));

clearEarlier(PREFIX);
let site, web, failed = 0;
try {
  site = await connector(ROOT, { previewData: data });
  web = await browser(PREFIX);
  const { cdp } = web;
  const js = async expr => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  await cdp("Page.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  // Where the sentence stands: there once, its own words, shown, legible, inside what can be seen, and no board markup
  const look = (doc, cls, sentence, frame) => js(`const d = ${doc}, els = [...d.querySelectorAll("${cls}")];
    if (els.length !== 1) return { problem: els.length + " sentences beside Send" };
    const el = els[0]; el.scrollIntoView({ block: "center" }); await new Promise(r => setTimeout(r, 300));
    const cs = getComputedStyle(el), r = el.getBoundingClientRect(), view = d.documentElement.clientHeight, f = ${frame ? `document.querySelector("iframe").getBoundingClientRect()` : "null"};
    const rgb = c => (c.match(/[\\d.]+/g) || []).slice(0, 4).map(Number);
    let bg = null; for (let n = el; n; n = n.parentElement) { const b = rgb(getComputedStyle(n).backgroundColor); if (b.length === 3 || b[3] > 0) { bg = b; break; } }
    bg = bg || [255, 255, 255]; const fg = rgb(cs.color), a = fg[3] === undefined ? 1 : fg[3], mix = fg.slice(0, 3).map((v, i) => v * a + bg[i] * (1 - a));
    const lum = c => { const [x, y, z] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * x + .7152 * y + .0722 * z; };
    const [hi, lo] = [lum(mix), lum(bg.slice(0, 3))].sort((p, q) => q - p);
    return { text: el.textContent, shown: cs.display !== "none" && cs.visibility === "visible" && Number(cs.opacity) === 1 && r.width > 0 && r.height > 0,
      size: parseFloat(cs.fontSize), contrast: +((hi + .05) / (lo + .05)).toFixed(2), inside: r.top >= 0 && r.bottom <= view + 1 && (!f || r.bottom <= f.height + 1),
      injected: d.querySelectorAll("b[style], img[src='x'], i:not([class])").length, which: [...d.querySelectorAll("b[style], img[src='x'], i:not([class])")].map(e => e.outerHTML.slice(0, 80)).join(" | "), styles: d.querySelectorAll("style").length, scripts: d.querySelectorAll("script").length };`);
  const judge = (where, got, styles, scripts) => {
    const bad = got.problem ? [got.problem] : [
      got.text !== where.sentence && "the words differ: " + got.text, !got.shown && "not shown", got.size < 12 && "too small: " + got.size + "px",
      got.contrast < 4.5 && "too faint: " + got.contrast, !got.inside && "outside what can be seen", got.injected && "board markup became elements: " + got.which,
      got.styles !== styles && "a style was added", got.scripts !== scripts && "a script was added"].filter(Boolean);
    console.log(`${bad.length ? "FAIL" : "ok  "} ${where.name}${bad.length ? ": " + bad.join("; ") : ` (${got.size}px, contrast ${got.contrast})`}`);
    failed += bad.length ? 1 : 0;
  };
  const card = `document.querySelector("iframe").contentDocument`;
  for (const state of ["the card in the chat", "full screen", "the chat refusing the replies"]) {
    await cdp("Page.navigate", { url: `${site.origin}/preview?bench&foot=${Date.now()}` }); await sleep(1800);
    const base = await js(`const d = ${card}; return [d.querySelectorAll("style").length, d.querySelectorAll("script").length];`);
    // A 600-character reply in the first line\x27s box
    await js(`const d = ${card}, i = d.querySelector(\x27[data-draft="a"]\x27); i.value = "Yes, go ahead and book it. ".repeat(30).slice(0, 600); i.dispatchEvent(new Event("input", { bubbles: true })); return 1;`);
    if (state === "full screen") { await js(`${card}.querySelector(\x27[data-act="full"]\x27).click(); return 1;`); await sleep(800); }
    if (state === "the chat refusing the replies") {
      // The chat answers the card\x27s message with an error, before the stand-in chat sees it
      await js(`const real = window.postMessage.bind(window); window.postMessage = (m, o) => { if (m && m.method === "ui/message") { document.querySelector("iframe").contentWindow.postMessage({ jsonrpc: "2.0", id: m.id, error: { code: -32000, message: "The chat refused the message." } }, "*"); return; } real(m, o); }; return 1;`);
      await js(`${card}.querySelector(\x27[data-act="send"]\x27).click(); return 1;`); await sleep(800);
      const copy = await js(`return !!${card}.querySelector(".copybox");`);
      if (!copy) { console.log("FAIL the chat refusing the replies: no replies to copy were shown; the card said: " + await js(`return ${card}.querySelector(".said").textContent + " | send disabled: " + ${card}.querySelector('[data-act="send"]').disabled;`)); failed++; }
    }
    judge({ name: state, sentence: YES }, await look(card, ".yes-first", YES, true), base[0], base[1]);
  }
  await cdp("Page.navigate", { url: `http://127.0.0.1:${page.address().port}/board` }); await sleep(1800);
  const pbase = await js(`return [document.querySelectorAll("style").length, document.querySelectorAll("script").length];`);
  judge({ name: "the board page", sentence: YES_PAGE }, await look("document", ".yes-first", YES_PAGE, false), pbase[0], pbase[1]);
} finally {
  if (web) await web.close();
  site?.server.close(); page.close();
}
console.log(failed ? `${failed} failed` : "ok: the sentence beside Send stays, whatever the board says");
process.exit(failed ? 1 : 0);
