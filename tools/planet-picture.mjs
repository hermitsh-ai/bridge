// node tools/planet-picture.mjs: makes the front page's main picture for other pages and for posts: the whole board, as the real card shows it full screen
// (site/img/whole-1-2x.png and whole-1-phone.png, from tools/whole-board.mjs), in front of the great planet (tools/sky.mjs):
//   site/img/planet-2.png        2080 wide
//   site/img/planet-2-phone.png  1074 wide, for a phone: 358 across there, and 420 high at most
// The board is Bridge's own card with made-up content; the planet is drawn round it. A picture never changes under a name once given out.
import { readFileSync, writeFileSync } from "node:fs";
import { browser, clearEarlier, sleep } from "./headless.mjs";
import { coloursOf, decodePNG, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-planet-", at = f => readFileSync(new URL("site/img/" + f, ROOT)), data = (b, type) => `data:${type};base64,${b.toString("base64")}`;
const globe = data(at("globe-2.svg"), "image/svg+xml"), stars = data(at("sky-4-stars.svg"), "image/svg+xml");
// name, the board, the picture's size, the board's place and width in it, the planet's middle and radius, where the stars begin, and the width in pixels
const PICTURES = [
  ["planet-2", at("whole-1-2x.png"), [1440, 856], [60, 160, 1070], [1000, 428, 385], [-240, -300], 2080],
  ["planet-2-phone", at("whole-1-phone.png"), [358, 412], [10, 84, 318], [212, 160, 140], [-900, -300], 1074],
];
clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web;
try {
  await cdp("Page.enable");
  for (const [name, board, [W, H], [x, y, w], [cx, cy, r], [sx, sy], px] of PICTURES) {
    await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: px / W, mobile: false });
    const { frameTree } = await cdp("Page.getFrameTree"), g = r * 438 / 430;
    await cdp("Page.setDocumentContent", { frameId: frameTree.frame.id, html: `<!DOCTYPE html><style>body{margin:0;height:${H}px;overflow:hidden;background:#efe9dc url("${stars}") ${sx}px ${sy}px/1920px auto}img{display:block}.globe{position:absolute;left:${cx - g}px;top:${cy - g}px;width:${2 * g}px}
      .card{position:absolute;left:${x}px;top:${y}px;width:${w}px;box-sizing:border-box;padding:5px;border:1.4px solid #151515;background:#f4f0e7;box-shadow:5px 5px 0 -1px #cfc8b9,5px 5px 0 0 #151515}.card img{width:100%;box-sizing:border-box;border:1px solid #151515}</style><img class="globe" alt="" src="${globe}"><div class="card"><img alt="" src="${data(board, "image/png")}"></div>` });
    for (let i = 0; i < 50 && !(await cdp("Runtime.evaluate", { expression: "document.images.length === 2 && [...document.images].every(i => i.complete && i.naturalWidth)", returnByValue: true })).result.value; i++) await sleep(100);
    await sleep(500);
    // What tools/sky.mjs leaves out of the planet must be behind the board
    const c = (await cdp("Runtime.evaluate", { expression: "(() => { const b = document.querySelector('.card').getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; })()", returnByValue: true })).result.value;
    if (!(c[0] < cx - r && c[1] < cy - .4 * r && c[2] > cx && c[3] > cy + .68 * r) || c[3] + 12 > H) throw new Error(`${name}: the board doesn't cover what is not drawn, or runs out of the picture: ${c}`);
    const s = await cdp("Page.captureScreenshot", { format: "png" }), png = small(decodePNG(Buffer.from(s.data, "base64")), coloursOf(board, 48));
    writeFileSync(new URL(`site/img/${name}.png`, ROOT), png); console.log(`site/img/${name}.png  ${png.readUInt32BE(16)} x ${png.readUInt32BE(20)}  ${Math.round(png.length / 1024)} KB`);
  }
} finally { await web.close(); }
process.exit(0);
