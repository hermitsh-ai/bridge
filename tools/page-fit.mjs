// node tools/page-fit.mjs: checks the front page (site/landing.html) and "On the Bridge" (site/on-the-bridge.html) in a real browser at every size of
// window. On "On the Bridge" the words, the card and the drawing (tools/sky.mjs) are placed by hand for three widths, so a longer sentence can run into the card's frame. From 320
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
  // The front page: its words keep their size, and stand clear of the card and of the planet, whose place goes by the card's. The part of the planet that
  // is not drawn (tools/sky.mjs: left of .08 of its radius past the middle, and below .06 above it) stays behind the card
  { const least = {}; let sizes = "";
    await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
    await cdp("Page.navigate", { url: `${site.origin}/` }); await sleep(1500);
    for (const w of [320, 340, 360, 375, 390, 412, 430, 480, 540, 599, 600, 640, 700, 768, 820, 900, 1000, 1099, 1100, 1180, 1280, 1440, 1680, 1920, 2560]) {
      await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(120);
      const r = await js(`const box = e => e.getBoundingClientRect(), card = box(document.querySelector(".card")), g = box(document.querySelector(".globe")), cx = g.left + g.width / 2, cy = g.top + g.height / 2, R = g.width * 430 / 876;
        const words = [...document.querySelectorAll(".words h1, .words p:not(.go), .go a")].flatMap(e => { if (e.tagName === "A") return [box(e)]; const range = document.createRange(); range.selectNodeContents(e); return [...range.getClientRects()]; });
        const far = b => Math.hypot(cx - Math.max(b.left, Math.min(cx, b.right)), cy - Math.max(b.top, Math.min(cy, b.bottom))) - R, px = s => parseFloat(getComputedStyle(document.querySelector(s)).fontSize);
        return { card: Math.round(card.top - Math.max(...words.map(b => b.bottom))), planet: Math.round(Math.min(...words.map(far))), over: document.documentElement.scrollWidth - innerWidth, hidden: card.right - (cx + .08 * R) > 0 && cy - .06 * R - card.top > 0 && card.bottom > cy + R, size: [px("h1"), px("body"), px("h2")] };`);
      for (const k of ["card", "planet"]) if (!(k in least) || r[k] < least[k][0]) least[k] = [r[k], w];
      if (w === 390 || w === 1440) sizes += ` ${w} wide: headline ${r.size[0]}, words ${r.size[1]}, headings ${r.size[2]}.`;
      if (r.card < 10 || r.planet < 3 || r.over > 0 || !r.hidden || r.size[0] > (w < 600 ? 28 : 40) || r.size[1] > 16) { failed++; console.log(`FAIL / ${w} wide: ${JSON.stringify(r)}`); }
    }
    console.log(`/: least room, in pixels: ${Object.entries(least).map(([k, [g, w]]) => `to the ${k} ${g} (at ${w})`).join(", ")}.${sizes}`); }
  for (const path of ["/", "/on-the-bridge"]) {
  const least = {};
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: `${site.origin}${path}` }); await sleep(1500);
  const widths = []; for (let w = 320; w <= 1920; w += w < 1120 ? 13 : 40) widths.push(w);
  if (path !== "/") for (const w of [...widths, 375, 390, 599, 600, 1099, 1100, 1440].sort((a, b) => a - b)) {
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
    const top = document.querySelector(".scene, .window").getBoundingClientRect().bottom, end = document.querySelector("footer").getBoundingClientRect().top; return { screens: Math.round((end - top) / 84.4) / 10, blank: [...document.images].filter(i => i.hasAttribute("src") && !i.naturalWidth).map(i => i.src) }; })()` });
  console.log(`${path}: below the first screen on a phone: ${low.result.value.screens} screens`);
  if (low.result.value.screens > 3.2 || low.result.value.blank.length) { failed++; console.log("FAIL " + JSON.stringify(low.result.value)); }
  if (path !== "/") console.log(`${path}: least room between the words and the card, in units of the drawing: ` + Object.entries(least).map(([k, [g, w]]) => `${k} ${g} (at ${w})`).join(", "));
  }
} finally { await web.close(); site.server.close(); }
console.log(failed ? `${failed} failed` : "ok: the words are clear of the card at every width");
process.exit(failed ? 1 : 0);
