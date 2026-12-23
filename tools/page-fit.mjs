// node tools/page-fit.mjs: checks "On the Bridge" (site/on-the-bridge.html) in a real browser at every size of window. Its words, its card
// and its drawing (tools/sky.mjs) are placed by hand for three widths, so a longer sentence can run into the card's frame. From 320
// to 1,920 wide the words must stay clear of the frame, nothing may be wider than the window, one drawing may load, and both links
// must be whole. Exits 1 on any failure.
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-page-fit-", FRAME = { wide: 9, middle: 7, phone: 6 };
clearEarlier(PREFIX);
const site = await connector(ROOT), web = await browser(PREFIX), { cdp } = web, least = {};
let failed = 0;
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(() => { ${e} })()`, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cdp("Page.enable");
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false });
  await cdp("Page.navigate", { url: `${site.origin}/on-the-bridge` }); await sleep(1500);
  const widths = []; for (let w = 320; w <= 1920; w += w < 1120 ? 13 : 40) widths.push(w);
  for (const w of [...widths, 375, 390, 599, 600, 1099, 1100, 1440].sort((a, b) => a - b)) {
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: 900, deviceScaleFactor: 1, mobile: false }); await sleep(50);
    const kind = w < 600 ? "phone" : w < 1100 ? "middle" : "wide";
    // Distances are in units of the drawing, as in the page's own --u
    const r = await js(`const card = document.querySelector(".card").getBoundingClientRect(), u = innerWidth / ${{ phone: 390, middle: 720, wide: 1440 }[kind]};
      const boxes = [...document.querySelectorAll(".words h1, .words p, .words a")].map(e => { if (e.tagName === "A") return e.getBoundingClientRect(); const g = document.createRange(); g.selectNodeContents(e); return g.getBoundingClientRect(); });
      const gap = ${kind === "wide"} ? card.left - Math.max(...boxes.map(b => b.right)) : card.top - Math.max(...boxes.map(b => b.bottom));
      return { gap: gap / u, over: document.documentElement.scrollWidth - innerWidth, right: Math.max(...boxes.map(b => b.right)) <= innerWidth, art: document.querySelector(".art img").currentSrc.split("/").pop() };`);
    if (!(kind in least) || r.gap < least[kind][0]) least[kind] = [Math.round(r.gap * 10) / 10, w];
    if (r.gap < FRAME[kind] + 6 || r.over > 0 || !r.right || r.art !== `sky-1-${kind}.svg`) { failed++; console.log(`FAIL ${w} wide: ${JSON.stringify(r)}`); }
  }
} finally { await web.close(); site.server.close(); }
console.log("least room between the words and the card, in units of the drawing: " + Object.entries(least).map(([k, [g, w]]) => `${k} ${g} (at ${w})`).join(", "));
console.log(failed ? `${failed} failed` : "ok: the words are clear of the card at every width");
process.exit(failed ? 1 : 0);
