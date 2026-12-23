// node tools/on-the-bridge.mjs: makes the picture of the card on a phone, for the front page (site/landing.html) and the "On the Bridge" page
// (site/on-the-bridge.html), from the real card at /preview?bench, at three times its size:
//   site/img/phone-5-light.png  the made-up launch board as a phone shows it, down to the last lane, with the line that has a choice on it
//                               open, first seen the evening before, so "Since you last saw it" is true of what it shows. The pages' drawing for phones
//                               (tools/sky.mjs) is cut to its shape: if the script says another height, draw that again too.
// On a computer both pages show the main picture, from tools/pictures.mjs. A picture never changes under a name once given out: a new one
// gets a new number here and on the pages.
import { readFileSync, writeFileSync } from "node:fs";
import { evening } from "./evening.mjs";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";
import { decodePNG, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-otb-", NAME = "phone-5-light", OPEN = "cancel-cutoff", W = 366;
const demo = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(demo);
const today = demo.PREVIEW.toolInput;
// What the stand-in chat shows: each board in turn, one for each "Start again"
const showing = boards => `(() => { const boards = ${JSON.stringify(boards).replace(/</g, "\\u003c")}; let shown = 0; const now = () => boards[Math.min(shown, boards.length - 1)];
  window.PREVIEW = { name: "Bridge", before: [], get toolInput() { return now(); }, get toolResult() { return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: now() } }; }, reset: () => { shown++; }, onMessage: () => "" }; })();`;

clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web;
let site;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cdp("Page.enable");
  await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
  site = await connector(ROOT, { previewData: showing([evening(today), today]) });
  await cdp("Emulation.setDeviceMetricsOverride", { width: W + 24, height: 844, deviceScaleFactor: 3, mobile: true });
  await cdp("Page.navigate", { url: `${site.origin}/preview?bench` }); await sleep(1800);
  await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
  // The stand-in chat draws its own rounded frame round the card; it is not the card's, so it is squared off here
  await js(`const st = document.createElement("style"); st.textContent = ".frame{border:0!important;border-radius:0!important;width:${W}px!important;position:absolute;left:12px;top:0;z-index:9}"; document.head.append(st); return 1;`); await sleep(500);
  await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="row"][data-id="${OPEN}"]').click(); return 1;`); await sleep(600);
  const m = await js(`const f = document.querySelector("iframe"), d = f.contentDocument, r = f.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, w: r.width, h: Math.ceil(d.querySelector(".lanes").getBoundingClientRect().bottom) + 8, open: [...d.querySelectorAll(".row.open .row-h")].map(e => e.dataset.id).join(), whole: d.documentElement.scrollWidth <= d.documentElement.clientWidth };`);
  if (m.w !== W || m.x % 1 || m.y % 1 || !m.whole || m.open !== OPEN) throw new Error(`${NAME}: the card is not as it should be: ${JSON.stringify(m)}`);
  const s = await cdp("Page.captureScreenshot", { format: "png", clip: { x: m.x, y: m.y, width: m.w, height: m.h, scale: 1 }, captureBeyondViewport: true });
  writeFileSync(new URL(`site/img/${NAME}.png`, ROOT), small(decodePNG(Buffer.from(s.data, "base64"))));
  console.log(`site/img/${NAME}.png  ${m.w * 3} x ${m.h * 3}`);
} finally { await web.close(); site?.server.close(); }
process.exit(0);
