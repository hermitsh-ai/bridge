// node tools/post.mjs: makes site/img/post-3.png, 1080 wide and as tall as it needs, for a post people see on a phone, 305 pixels wide in a feed: the real
// card at /preview?bench with the made-up launch, from Needs you down to Done, its four lines closed and every other lane one row with its number. The card
// fills the whole width, so a title is about 13 pixels high there; above it a strip says whose card it is, and that its content is made up. No page shows it; it is served so that a post can fetch it. A changed one gets a new number.
import { readFileSync, writeFileSync } from "node:fs";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";
import { decodePNG, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-post-", OUT = new URL("site/img/post-3.png", ROOT);
const mark = readFileSync(new URL("site/logo.svg", ROOT)).toString("base64");
clearEarlier(PREFIX);
const site = await connector(ROOT), web = await browser(PREFIX), { cdp } = web;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  // Waits for the card itself, twenty seconds at most: a busy computer draws it later
  const until = async e => { for (let i = 0; i < 200; i++) { if (await js(`return !!(${e});`).catch(() => false)) return; await sleep(100); } throw new Error("not there: " + e); }, ready = () => until('document.querySelector("iframe")?.contentDocument?.querySelectorAll(".row").length > 1');
  const view = (width, height, deviceScaleFactor) => cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: false });
  const shot = async clip => (await cdp("Page.captureScreenshot", { format: "png", clip: { ...clip, scale: 1 }, captureBeyondViewport: true })).data;
  const card = `const f = document.querySelector("iframe"), d = f.contentDocument, at = f.getBoundingClientRect();`, fresh = () => cdp("Storage.clearDataForOrigin", { origin: site.origin, storageTypes: "all" });
  await cdp("Page.enable");
  // The card 400 wide: there every title takes one line, but for the longest, and the letters come out largest. Its first line closed, as a tap does
  const PAD = 11, FOOT = 74, load = async s => { await view(460, 900, s); await fresh(); await cdp("Page.navigate", { url: site.origin + "/preview?bench" }); await ready(); await js(`${card} f.style.width = "400px"; return 1;`); await sleep(900); await js(`${card} d.querySelector('.row.open .row-h').click(); return 1;`); await sleep(500);
    return js(`${card} const ls = [...d.querySelectorAll(".lane")], a = ls[0].getBoundingClientRect(), z = ls.at(-1).getBoundingClientRect(); return { x: at.left + a.left, y: at.top + scrollY + a.top, width: a.width, height: z.bottom - a.top, lanes: ls.map(l => l.className.replace("lane ", "") + " " + l.querySelector(".lane-h").getAttribute("aria-expanded") + " " + l.querySelectorAll(".row").length).join(", "), open: d.querySelectorAll(".row.open").length };`); };
  const one = await load(1), scale = 1080 / (one.width + 2 * PAD), at2 = await load(scale);
  if (at2.open || !/^you true 4, now false/.test(at2.lanes)) throw new Error("not the card as it should be: " + JSON.stringify(at2));
  // cut along the lanes, so that nothing of what stands above or below them hangs in; the margin is the card's own paper
  const whole = await shot({ x: at2.x, y: at2.y + 8, width: at2.width, height: at2.height - 8 }), w = Math.round(at2.width * scale), pad = Math.round(PAD * scale);
  const high = Math.round((at2.height - 8) * scale), H = Math.round(pad * .5) + high + pad + FOOT;
  const page = `<!DOCTYPE html><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:1080px;height:${H}px;overflow:hidden;background:#f5f2eb;color:#151515;font-family:Georgia,serif}
    main{height:100%;padding-top:${FOOT + Math.round(pad * .5)}px}img{display:block}.card{width:${w}px;height:${high}px;margin:0 auto}
    header{position:absolute;left:0;right:0;top:0;height:${FOOT}px;padding:0 ${pad}px;display:flex;align-items:center;gap:14px;font-size:38px;background:#efe9dc;border-bottom:2px solid #151515}header img{width:46px;height:46px;border-radius:10px;border:1px solid rgba(0,0,0,.25)}header span:last-child{margin-left:auto;color:#4d483e}</style>
    <header><img src="data:image/svg+xml;base64,${mark}"><span>Bridge</span><span>Made-up example: a booking site</span></header><main><img class="card" src="data:image/png;base64,${whole}"></main>`;
  await view(1080, H, 1); await cdp("Page.navigate", { url: "about:blank" }); await sleep(200); const { frameTree } = await cdp("Page.getFrameTree"); await cdp("Page.setDocumentContent", { frameId: frameTree.frame.id, html: page }); await sleep(900);
  const fits = await js(`return { over: document.documentElement.scrollHeight, top: Math.round(document.querySelector(".card").getBoundingClientRect().top - document.querySelector("header").getBoundingClientRect().bottom), foot: Math.round(innerHeight - document.querySelector(".card").getBoundingClientRect().bottom), room: Math.round(document.querySelector("header span:last-child").getBoundingClientRect().left - document.querySelector("header span").getBoundingClientRect().right) };`);
  if (fits.over > H || fits.foot < 6 || fits.room < 60) throw new Error("it doesn't fit: " + JSON.stringify(fits));
  const bytes = small(decodePNG(Buffer.from(await shot({ x: 0, y: 0, width: 1080, height: H }), "base64"))); writeFileSync(OUT, bytes);
  console.log(`site/img/post-3.png  1080 x ${H}  ${bytes.length} bytes  ${JSON.stringify({ ...fits, scale: +scale.toFixed(2), lanes: at2.lanes })}`);
} finally { await web.close(); site.server.close(); }
process.exit(0);
