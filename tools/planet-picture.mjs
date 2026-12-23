// node tools/planet-picture.mjs: makes the front page's main picture for other pages and for posts: the real card, as its own pictures show it
// (site/img/main-5-light-2x.png and phone-5-light.png), in front of the great planet drawn by tools/sky.mjs:
//   site/img/planet-1.png        2080 wide, the whole board
//   site/img/planet-1-phone.png  1040 wide, the card on a phone, down to the third line that needs you
// The board is Bridge's own card with made-up content; the planet is drawn round it. A picture never changes under a name once given out.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { browser, clearEarlier, sleep } from "./headless.mjs";
import { decodePNG, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-planet-", at = f => readFileSync(new URL(f, ROOT)), data = (f, type) => `data:${type};base64,${at(f).toString("base64")}`;
const dir = mkdtempSync(join(tmpdir(), PREFIX + "svg-"));
execFileSync(process.execPath, [fileURLToPath(new URL("sky.mjs", import.meta.url)), "picture", dir]);
const wide = readFileSync(join(dir, "wide.svg"), "utf8"), phone = readFileSync(join(dir, "phone.svg"), "utf8"); rmSync(dir, { recursive: true });
// name, the drawing, the card, the card's place in it, the part shown, the width in pixels
const PICTURES = [
  ["planet-1", wide, data("site/img/main-5-light-2x.png", "image/png"), [62, 112, 1040], [0, 0, 1440, +wide.match(/viewBox="0 0 1440 (\d+)"/)[1]], 2080],
  ["planet-1-phone", phone, data("site/img/phone-5-light.png", "image/png"), [14, 592, 362], [0, 416, 390, 658], 1040],
];
clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web;
try {
  await cdp("Page.enable");
  for (const [name, svg, card, [x, y, w], [cx, cy, cw, ch], px] of PICTURES) {
    const [, W, H] = svg.match(/viewBox="0 0 (\d+) (\d+)"/).map(Number), scale = px / cw;
    await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: false });
    const { frameTree } = await cdp("Page.getFrameTree");
    await cdp("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<!DOCTYPE html><style>body{margin:0}svg,img{position:absolute;display:block}svg{left:0;top:0;width:${W}px;height:${H}px}img{left:${x}px;top:${y}px;width:${w}px}</style>${svg}<img alt="" src="${card}">` });
    for (let i = 0; i < 50 && !(await cdp("Runtime.evaluate", { expression: "document.images[0]?.complete && document.images[0].naturalWidth > 0", returnByValue: true })).result.value; i++) await sleep(100);
    await sleep(400);
    const s = await cdp("Page.captureScreenshot", { format: "png", clip: { x: cx, y: cy, width: cw, height: ch, scale }, captureBeyondViewport: true }), png = small(decodePNG(Buffer.from(s.data, "base64")));
    writeFileSync(new URL(`site/img/${name}.png`, ROOT), png); console.log(`site/img/${name}.png  ${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}  ${Math.round(png.length / 1024)} KB`);
  }
} finally { await web.close(); }
process.exit(0);
