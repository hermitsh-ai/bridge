// node tools/on-the-bridge.mjs: makes the two pictures of the card that only the "On the Bridge" page (site/on-the-bridge.html) shows, from
// the real card at /preview?bench, light, at three times its size:
//   site/img/phone-3-light.png  the made-up newsletter board as a phone shows it, first seen that morning, so "Since you last saw
//                               it" is true of what it shows. The page's drawing for phones (tools/sky.mjs) is cut to its shape.
//   site/img/move-1-light.png   a made-up house move, as the sentence on the page gives it
// On a computer the page shows the front page's own picture, from tools/pictures.mjs. A picture never changes under a name once
// given out: a new one gets a new number here and on the page.
import { readFileSync, writeFileSync } from "node:fs";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";
import { decodePNG, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-otb-";
const demo = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(demo);
const today = demo.PREVIEW.toolInput;
// That morning: two of today's lines were not there yet, and two were still queued
const morning = { ...today, asOf: "8:05 AM", items: today.items.filter(it => it.id !== "garden-map" && it.id !== "deliver").map(it => it.id === "interview" || it.id === "reader-photos" ? { ...it, lane: "next" } : it) };
const move = { label: "House move", headline: "One thing needs you.", sub: "The lease is waiting for your signature.", coordinator: "Claude", asOf: "9:20 AM", teams: ["Sam", "Movers"], items: [
  { id: "lease", lane: "you", title: "Sign the new lease", next: "It needs your signature.", order: 1 },
  { id: "kitchen", lane: "now", team: "Sam", title: "Pack the kitchen", next: "This week.", order: 1 },
  { id: "movers", lane: "wait", team: "Movers", title: "Move everything out", waitingOn: "the 14th, when the movers are booked", order: 1 }] };
// What the stand-in chat shows: each board in turn, one for each "Start again"
const showing = boards => `(() => { const boards = ${JSON.stringify(boards).replace(/</g, "\\u003c")}; let shown = 0; const now = () => boards[Math.min(shown, boards.length - 1)];
  window.PREVIEW = { name: "Bridge", before: [], get toolInput() { return now(); }, get toolResult() { return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: now() } }; }, reset: () => { shown++; }, onMessage: () => "" }; })();`;

clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cdp("Page.enable");
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  for (const [name, boards, open, w] of [["phone-3-light", [morning, today], "pick-logo", 366], ["move-1-light", [move], "lease", 420]]) {
    const site = await connector(ROOT, { previewData: showing(boards) });
    try {
      await cdp("Emulation.setDeviceMetricsOverride", { width: w + 24, height: 844, deviceScaleFactor: 3, mobile: true });
      await cdp("Page.navigate", { url: `${site.origin}/preview?bench` }); await sleep(1800);
      await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
      // The stand-in chat draws its own rounded frame round the card; it is not the card's, so it is squared off here
      await js(`const st = document.createElement("style"); st.textContent = ".frame{border:0!important;border-radius:0!important;width:${w}px!important;position:absolute;left:12px;top:0;z-index:9}"; document.head.append(st); return 1;`); await sleep(500);
      const m = await js(`const f = document.querySelector("iframe"), d = f.contentDocument, r = f.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, open: [...d.querySelectorAll(".row.open .row-h")].map(e => e.dataset.id).join(), whole: d.documentElement.scrollWidth <= d.documentElement.clientWidth };`);
      if (m.w !== w || m.x % 1 || m.y % 1 || !m.whole || m.open !== open) throw new Error(`${name}: the card is not as it should be: ${JSON.stringify(m)}`);
      const s = await cdp("Page.captureScreenshot", { format: "png", clip: { x: m.x, y: m.y, width: m.w, height: m.h, scale: 1 }, captureBeyondViewport: true });
      writeFileSync(new URL(`site/img/${name}.png`, ROOT), small(decodePNG(Buffer.from(s.data, "base64"))));
      console.log(`site/img/${name}.png  ${m.w * 3} x ${m.h * 3}`);
    } finally { site.server.close(); }
  }
} finally { await web.close(); }
process.exit(0);
