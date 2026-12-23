// node tools/whole-board.mjs: makes the front page's main picture, the whole made-up launch board at once, from the real card at /preview?bench, full screen,
// as it opens: every lane but Done open, and no line, first seen the evening before, so "Since you last saw it" is true of what it shows:
//   site/img/whole-2.png, whole-2-2x.png  1240 and 2480 wide: a window 1,600 wide, where the card sets its lanes in four columns
//   site/img/whole-2-phone.png            1800 wide, for a phone: a window 1,200 wide, three columns, so the whole board is nearly square
//   docs/img/whole-2-light.png, -dark.png 2400 wide, for the README and the Directory listing: the first of them again, light and dark
// Each ends under the card's last sentence; only the Feedback link is below it. A picture never changes under a name once given out.
import { readFileSync, writeFileSync } from "node:fs";
import { evening } from "./evening.mjs";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";
import { decodePNG, half, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-whole-board-";
const demo = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(demo);
const today = demo.PREVIEW.toolInput;
const showing = boards => `(() => { const boards = ${JSON.stringify(boards).replace(/</g, "\\u003c")}; let shown = 0; const now = () => boards[Math.min(shown, boards.length - 1)];
  window.PREVIEW = { name: "Bridge", before: [], get toolInput() { return now(); }, get toolResult() { return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: now() } }; }, reset: () => { shown++; }, onMessage: () => "" }; })();`;

clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web;
let site;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  // Waits for what it names, twenty seconds at most: a busy computer draws the page later
  const until = async (e, what) => { for (let i = 0; i < 200; i++) { if (await js(`return !!(${e});`).catch(() => false)) return; await sleep(100); } throw new Error("not there: " + what); };
  const inCard = q => `document.querySelector("iframe")?.contentDocument?.${q}`, rows = inCard("querySelectorAll('.row').length > 1");
  await cdp("Page.enable");
  site = await connector(ROOT, { previewData: showing([evening(today), today]) });
  for (const [W, H, columns, files] of [[1600, 1000, 4, [["whole-2-2x", 2480], ["docs/img/whole-2-light", 2400], ["docs/img/whole-2-dark", 2400]]], [1200, 1200, 3, [["whole-2-phone", 1800]]]]) {
    for (const [name, px] of files) {
      await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: px / W, mobile: false });
      await cdp("Page.navigate", { url: `${site.origin}/preview?bench` }); await until(rows, "the board of the evening before"); await sleep(500);
      await cdp("Storage.clearDataForOrigin", { origin: site.origin, storageTypes: "all" });
      await cdp("Page.navigate", { url: `${site.origin}/preview?bench&again` }); await until(`location.search.includes("again") && ${rows}`, "the board of the evening before, first seen"); await sleep(800);
      if (name.endsWith("-dark")) { await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(500); }
      await js(`document.getElementById("t-reset").click(); return 1;`); await until(inCard("body.innerText.includes('Since you last saw it')"), "the board now"); await sleep(500);
      const d = `const d = document.querySelector("iframe").contentDocument;`;
      await js(`${d} d.querySelector('[data-act="full"]').click(); return 1;`); await until(inCard("documentElement.dataset.mode === 'fullscreen'"), "full screen"); await sleep(700);
      await js(`${d} for (const b of [...d.querySelectorAll('.row.open [data-act="row"]')]) b.click(); return 1;`); await sleep(300);
      const m = await js(`${d} const lanes = [...d.querySelectorAll(".lane")], box = e => e.getBoundingClientRect();
        return { columns: new Set(lanes.map(l => Math.round(box(l).left))).size, rows: lanes.map(l => [...l.querySelectorAll(".row")].filter(r => r.getClientRects().length).length), open: d.querySelectorAll(".row.open").length, end: Math.ceil(box(d.querySelector(".yes-first")).bottom), lanesEnd: Math.max(...lanes.map(l => box(l).bottom)), since: /Since you last saw it/.test(d.body.innerText) };`);
      const want = ["you", "now", "wait", "next", "auto"].map(l => demo.PREVIEW.board.items.filter(it => it.lane === l).length);
      if (m.columns !== columns || m.open || m.rows.slice(0, 5).join() !== want.join() || m.lanesEnd > m.end || m.end > H || !m.since) throw new Error(`${name}: the whole board is not in view: ${JSON.stringify(m)}`);
      const s = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: W, height: m.end + 14, scale: 1 } }), full = decodePNG(Buffer.from(s.data, "base64"));
      const save = (n, picture) => { const png = small(picture); const at = (n.includes("/") ? n : "site/img/" + n) + ".png"; writeFileSync(new URL(at, ROOT), png); console.log(`${at}  ${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}  ${Math.round(png.length / 1024)} KB`); };
      if (name.endsWith("-2x")) save(name.slice(0, -3), half(full));
      save(name, full);
    }
  }
} finally { await web.close(); site?.server.close(); }
process.exit(0);
