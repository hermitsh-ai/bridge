// node tools/page-fit.mjs: checks the front page (site/landing.html) and "On the Bridge" (site/on-the-bridge.html) in a real browser at every size of
// window. In the scene both share, the words, the card and the drawing (tools/sky.mjs) are placed by hand for three widths, so a longer sentence can run into the card's frame. From 320
// to 1,920 wide the words must stay clear of the frame, nothing may be wider than the window, one drawing may load, and both links
// must be whole. Below its first screen a phone (390 by 844) shows at most three screens and a bit, down to the foot, and every picture
// loads. Exits 1 on any failure.
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-page-fit-", FRAME = { wide: 9, middle: 7, phone: 6 }, SKY = { wide: "sky-1-wide.svg", middle: "sky-1-middle.svg", phone: "sky-2-phone.svg" };
clearEarlier(PREFIX);
const site = await connector(ROOT), web = await browser(PREFIX), { cdp } = web;
let failed = 0;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(() => { ${e} })()`, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cdp("Page.enable");
  for (const path of ["/", "/on-the-bridge"]) {
  const least = {};
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: `${site.origin}${path}` }); await sleep(1500);
  const widths = []; for (let w = 320; w <= 1920; w += w < 1120 ? 13 : 40) widths.push(w);
  for (const w of [...widths, 375, 390, 599, 600, 1099, 1100, 1440].sort((a, b) => a - b)) {
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(50);
    const kind = w < 600 ? "phone" : w < 1100 ? "middle" : "wide";
    // The browser changes to this width's drawing a moment after the window changes: wait for it, three seconds at most
    for (let i = 0; i < 60 && !(await js(`return innerWidth === ${w} && document.querySelector(".art img").currentSrc.endsWith("${SKY[kind]}");`)); i++) await sleep(50);
    // Distances are in units of the drawing, as in the page's own --u
    const r = await js(`const card = document.querySelector(".card").getBoundingClientRect(), u = innerWidth / ${{ phone: 390, middle: 720, wide: 1440 }[kind]};
      const boxes = [...document.querySelectorAll(".words h1, .words p, .words a")].map(e => { if (e.tagName === "A") return e.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); });
      const gap = ${kind === "wide"} ? card.left - Math.max(...boxes.map(b => b.right)) : card.top - Math.max(...boxes.map(b => b.bottom));
      return { gap: gap / u, over: document.documentElement.scrollWidth - innerWidth, right: Math.max(...boxes.map(b => b.right)) <= innerWidth, art: document.querySelector(".art img").currentSrc.split("/").pop() };`);
    if (!(kind in least) || r.gap < least[kind][0]) least[kind] = [Math.round(r.gap * 10) / 10, w];
    if (r.gap < FRAME[kind] + 6 || r.over > 0 || !r.right || r.art !== SKY[kind]) { failed++; console.log(`FAIL ${path} ${w} wide: ${JSON.stringify(r)}`); }
  }
  await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 844, deviceScaleFactor: 1, mobile: true }); await sleep(300);
  const low = await cdp("Runtime.evaluate", { awaitPromise: true, returnByValue: true, expression: `(async () => { for (const i of document.images) i.loading = "eager"; await Promise.all([...document.images].map(i => i.decode().catch(() => 0)));
    const top = document.querySelector(".scene").getBoundingClientRect().bottom, end = document.querySelector("footer").getBoundingClientRect().top; return { screens: Math.round((end - top) / 84.4) / 10, blank: [...document.images].filter(i => i.hasAttribute("src") && !i.naturalWidth).map(i => i.src) }; })()` });
  console.log(`${path}: below the first screen on a phone: ${low.result.value.screens} screens`);
  if (low.result.value.screens > 3.2 || low.result.value.blank.length) { failed++; console.log("FAIL " + JSON.stringify(low.result.value)); }
  console.log(`${path}: least room between the words and the card, in units of the drawing: ` + Object.entries(least).map(([k, [g, w]]) => `${k} ${g} (at ${w})`).join(", "));
  }
} finally { await web.close(); site.server.close(); }
console.log(failed ? `${failed} failed` : "ok: the words are clear of the card at every width");
process.exit(failed ? 1 : 0);
