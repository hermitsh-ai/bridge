// node tools/post.mjs: makes site/img/post-1.png, 1080 x 1350, for a post people see on a phone: the first lines that need the person, large enough
// to read there, and under them the whole board, full screen, with every lane but the finished one open. Both are the real card at /preview?bench
// with the made-up launch, as it is first shown. No page shows it; it is served so that a post can fetch it. A changed one gets a new number.
import { readFileSync, writeFileSync } from "node:fs";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";
import { decodePNG, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-post-", OUT = new URL("site/img/post-1.png", ROOT);
const mark = readFileSync(new URL("site/logo.svg", ROOT)).toString("base64");
clearEarlier(PREFIX);
const site = await connector(ROOT), web = await browser(PREFIX), { cdp } = web;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  const view = (width, height, deviceScaleFactor) => cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile: false });
  const shot = async clip => (await cdp("Page.captureScreenshot", { format: "png", clip: { ...clip, scale: 1 }, captureBeyondViewport: true })).data;
  const card = `const f = document.querySelector("iframe"), d = f.contentDocument, at = f.getBoundingClientRect();`, fresh = () => cdp("Storage.clearDataForOrigin", { origin: site.origin, storageTypes: "all" });
  await cdp("Page.enable");
  // The lane that needs the person, on a narrow card, its first two lines closed: 2.5 times the size, so a title is 40 pixels high
  await view(444, 900, 2.5); await fresh(); await cdp("Page.navigate", { url: site.origin + "/preview?bench" }); await sleep(1800);
  await js(`${card} d.querySelector('.row.open .row-h').click(); return 1;`); await sleep(500);
  const top = await js(`${card} const lane = d.querySelector(".lane.you").getBoundingClientRect(), second = d.querySelectorAll(".lane.you .row")[1].getBoundingClientRect(); return { x: at.left + lane.left, y: at.top + scrollY + lane.top + 8, width: lane.width, height: second.bottom - lane.top - 8 };`);
  const first = await shot(top);
  // The whole board, full screen on a computer
  const W = 1200, H = 1160; await view(W, H, 1.6); await fresh(); await cdp("Page.navigate", { url: site.origin + "/preview?bench" }); await sleep(1800);
  await js(`${card} d.querySelector('[data-act="full"]').click(); return 1;`); await sleep(1200);
  await js(`${card} d.querySelector('[data-act="row"][data-id="cancel-cutoff"]').click(); return 1;`); await sleep(500);
  const end = await js(`${card} return { bottom: Math.ceil(d.querySelector(".ask").getBoundingClientRect().bottom) + 1, shut: [...d.querySelectorAll('.lane-h[aria-expanded="false"]')].map(e => e.dataset.id).join() };`);
  if (end.shut !== "done" || end.bottom > H) throw new Error("the whole board isn't in view: " + JSON.stringify(end));
  const whole = await shot({ x: 0, y: 0, width: W, height: end.bottom });
  const page = `<!DOCTYPE html><meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;width:1080px;height:1350px;overflow:hidden;background:#efe9dc;color:#151515;font-family:Georgia,serif}
    main{height:100%;padding:30px 30px 0;display:flex;flex-direction:column;align-items:center}img{display:block}.first{padding:0 16px 16px;border:2px solid #151515;background:#f5f2eb;box-shadow:8px 8px 0 rgba(21,21,21,.18)}.first img{width:${Math.round(top.width * 2.5)}px}
    .frame{margin-top:26px;padding:7px;border:2px solid #151515;background:#f4f0e7;box-shadow:8px 8px 0 rgba(21,21,21,.18)}.frame img{border:1px solid #151515;height:${1350 - 30 - Math.round(top.height * 2.5) - 18 - 26 - 18 - 82}px;width:auto}
    footer{width:1008px;margin-top:auto;height:70px;display:flex;align-items:center;gap:14px;font-size:27px}footer img{width:38px;height:38px;border-radius:9px;border:1px solid rgba(0,0,0,.25)}footer span:last-child{margin-left:auto;color:#4d483e;font-size:23px}</style>
    <main><div class="first"><img src="data:image/png;base64,${first}"></div><div class="frame"><img src="data:image/png;base64,${whole}"></div><footer><img src="data:image/svg+xml;base64,${mark}"><span>bridge.hermitsh.ai</span><span>Made-up example</span></footer></main>`;
  await view(1080, 1350, 1); await cdp("Page.navigate", { url: "about:blank" }); await sleep(200); const { frameTree } = await cdp("Page.getFrameTree"); await cdp("Page.setDocumentContent", { frameId: frameTree.frame.id, html: page }); await sleep(900);
  const fits = await js(`return { over: document.querySelector("main").scrollHeight, foot: document.querySelector("footer").getBoundingClientRect().top - document.querySelector(".frame").getBoundingClientRect().bottom, frame: document.querySelector(".frame").offsetWidth };`);
  if (fits.over > 1350 || fits.foot < 6 || fits.frame > 1040) throw new Error("it doesn't fit: " + JSON.stringify(fits));
  const bytes = small(decodePNG(Buffer.from(await shot({ x: 0, y: 0, width: 1080, height: 1350 }), "base64"))); writeFileSync(OUT, bytes);
  console.log(`site/img/post-1.png  1080 x 1350  ${bytes.length} bytes  ${JSON.stringify({ ...fits, title: 16 * 2.5 })}`);
} finally { await web.close(); site.server.close(); }
process.exit(0);
