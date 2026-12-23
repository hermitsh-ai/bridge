// Makes the directory screenshots again: serves the connector from this process and starts a headless Edge or Chrome
// (tools/headless.mjs, which also makes sure it stops and touches no other process), then drives /preview?bench (the stand-in chat) over the
// DevTools protocol in three states, cropped to the card, at twice the pixel density. The first picture of the listing is
// the card full screen (docs/img/whole-2-light.png), made by tools/whole-board.mjs. The site serves all four at /img/directory/,
// beside the sets given before.
//   node directory/tools/shoot.mjs directory/screenshots
// Set BROWSER to the browser's path if Edge or Chrome is somewhere else.
import { mkdirSync, writeFileSync } from "node:fs";
import { browser, clearEarlier, connector, sleep } from "../../tools/headless.mjs";
import { decodePNG, small } from "../../tools/png.mjs";

const OUT = process.argv[2];
if (!OUT) { console.error("Say where the screenshots go: node directory/tools/shoot.mjs directory/screenshots"); process.exit(2); }
const PREFIX = "bridge-shots-"; // this script's browser profile folders, in the temp folder
clearEarlier(PREFIX);

let site, web;
try {
  mkdirSync(OUT, { recursive: true });
  site = await connector(new URL("../../", import.meta.url));
  web = await browser(PREFIX);
  const { cdp } = web;
  const js = async expr => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  const W = 760, H = 1500;
  await cdp("Page.enable");
  await cdp("Network.enable");
  await cdp("Network.setCacheDisabled", { cacheDisabled: true });
  await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
  const go = async url => { await cdp("Page.navigate", { url }); await sleep(1500); };
  const card = `const f = document.querySelector("iframe"); const d = f.contentDocument;`;
  // Crop to the card: the iframe's own box, or the whole viewport when it is full screen
  const shot = async (name, full) => {
    await sleep(700);
    const box = full ? { x: 0, y: 0, width: W, height: await js(`return innerHeight;`) } : await js(`${card} const r = f.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, width: r.width, height: Math.ceil(d.documentElement.scrollHeight) };`);
    const r = await cdp("Page.captureScreenshot", { format: "png", clip: { ...box, scale: 1 }, captureBeyondViewport: true });
    writeFileSync(`${OUT}/${name}`, small(decodePNG(Buffer.from(r.data, "base64")))); // in 256 colours: the card is flat colour and text
    console.log(name, box);
  };
  await go(`${site.origin}/preview?bench`);
  await js(`Object.keys(localStorage).filter(k => k.startsWith("bridge")).forEach(k => localStorage.removeItem(k)); location.reload(); return 1;`).catch(() => {});
  await sleep(2000);
  // 2. Shown again later: what moved since you last saw it
  await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
  await js(`${card} d.querySelector('[data-act="row"][data-id="cancel-cutoff"]') || true; const now = d.querySelector('[data-act="lane"][data-id="now"]'); if (now && now.getAttribute("aria-expanded") !== "true") now.click(); return 1;`); await sleep(400);
  await shot("2-what-moved-5.png");
  // 4. Dark: an answer marked on the line with a choice, and a note typed under it
  await js(`Object.keys(localStorage).filter(k => k.startsWith("bridge-seen")).forEach(k => localStorage.removeItem(k)); return 1;`);
  await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
  await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(600);
  await js(`${card} d.querySelector('[data-act="row"][data-id="cancel-cutoff"]').click(); d.querySelector(".choice").click(); const i = d.querySelector('[data-draft="cancel-cutoff"]'); i.focus(); i.value = "Say so on the booking page too."; i.dispatchEvent(new Event("input", { bubbles: true })); i.blur(); return 1;`);
  await shot("4-dark-reply-5.png");
  // 5. After Send: two replies handed to the chat, the answer chosen and the sign-in marked done. One line opens at a time,
  // so the sign-in line is opened after the answer is marked; the mark stays
  await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(600);
  await js(`${card} d.querySelector('[data-act="row"][data-id="payment-sign-in"]').click(); return 1;`); await sleep(300);
  await js(`${card} d.querySelector('[data-act="done"][data-id="payment-sign-in"]').click(); return 1;`); await sleep(300);
  await js(`${card} d.querySelector('[data-act="send"]').click(); return 1;`); await sleep(1500);
  await shot("5-sent-5.png");
} finally {
  if (web) await web.close();
  site?.server.close();
}
