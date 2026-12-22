// node tools/icons.mjs: makes Bridge's icons from site/logo.svg, for the addresses browsers and directories look for:
//   site/favicon.ico            16, 32 and 48 pixels, each a PNG inside
//   site/favicon-32.png         32 pixels
//   site/apple-touch-icon.png   180 pixels
// The browser draws the same SVG at each size, so each is the same mark in the same colours. At 16 pixels its lines are
// drawn heavier (36 in place of 22, in the SVG's units), or they fade to grey under a pixel wide; the shapes, their places
// and the colours are the logo's. It needs Edge or Chrome, started and stopped through tools/headless.mjs, and nothing else.
import { readFileSync, writeFileSync } from "node:fs";
import { crc32, deflateSync, inflateSync } from "node:zlib";
import { browser, clearEarlier, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-icons-";
const logo = readFileSync(new URL("site/logo.svg", ROOT), "utf8");
const svgAt = n => Buffer.from(n <= 16 ? logo.replaceAll('stroke-width="22"', 'stroke-width="36"') : logo);

// The browser leaves out the alpha channel when every pixel is opaque; icon files expect 32-bit pictures, so each PNG
// is written again as RGBA, every pixel opaque
function rgba(png) {
  const chunks = []; for (let at = 8; at < png.length;) { const len = png.readUInt32BE(at), type = png.toString("latin1", at + 4, at + 8); chunks.push([type, png.subarray(at + 8, at + 8 + len)]); at += 12 + len; }
  const head = chunks.find(([t]) => t === "IHDR")[1], w = head.readUInt32BE(0), h = head.readUInt32BE(4), type = head[9];
  if (head[8] !== 8 || (type !== 2 && type !== 6) || head[12]) throw new Error("an 8-bit RGB or RGBA PNG, not interlaced, was expected");
  const bpp = type === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(chunks.filter(([t]) => t === "IDAT").map(([, d]) => d))), line = w * bpp;
  const out = Buffer.alloc(h * (1 + w * 4)), prev = Buffer.alloc(line), cur = Buffer.alloc(line);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (line + 1)], src = raw.subarray(y * (line + 1) + 1, (y + 1) * (line + 1));
    for (let i = 0; i < line; i++) {
      const a = i >= bpp ? cur[i - bpp] : 0, b = prev[i], c = i >= bpp ? prev[i - bpp] : 0, p = a + b - c;
      const pr = Math.abs(p - a) <= Math.abs(p - b) && Math.abs(p - a) <= Math.abs(p - c) ? a : Math.abs(p - b) <= Math.abs(p - c) ? b : c;
      cur[i] = (src[i] + [0, a, b, (a + b) >> 1, pr][f]) & 255;
    }
    for (let x = 0; x < w; x++) { const o = y * (1 + w * 4) + 1 + x * 4; cur.copy(out, o, x * bpp, x * bpp + 3); out[o + 3] = bpp === 4 ? cur[x * bpp + 3] : 255; }
    cur.copy(prev);
  }
  const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, "latin1"); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(w, 0); ihdr.writeUInt32BE(h, 4); ihdr[8] = 8; ihdr[9] = 6;
  return Buffer.concat([png.subarray(0, 8), chunk("IHDR", ihdr), chunk("IDAT", deflateSync(out, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

// An .ico file holding PNG pictures: a six-byte head, sixteen bytes for each picture, then the pictures
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let at = head.length;
  pngs.forEach(([n, png], i) => {
    const e = 6 + 16 * i;
    head[e] = n; head[e + 1] = n;                       // width and height (all under 256)
    head.writeUInt16LE(1, e + 4); head.writeUInt16LE(32, e + 6);
    head.writeUInt32LE(png.length, e + 8); head.writeUInt32LE(at, e + 12);
    at += png.length;
  });
  return Buffer.concat([head, ...pngs.map(([, png]) => png)]);
}

clearEarlier(PREFIX);
const web = await browser(PREFIX);
try {
  const draw = async n => {
    await web.cdp("Emulation.setDeviceMetricsOverride", { width: n, height: n, deviceScaleFactor: 1, mobile: false });
    const page = `<!DOCTYPE html><html><body style="margin:0"><img src="data:image/svg+xml;base64,${svgAt(n).toString("base64")}" width="${n}" height="${n}" style="display:block"></body></html>`;
    await web.cdp("Page.navigate", { url: "data:text/html;base64," + Buffer.from(page).toString("base64") });
    await sleep(600);
    return rgba(Buffer.from((await web.cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: n, height: n, scale: 1 } })).data, "base64"));
  };
  const made = {};
  for (const n of [16, 32, 48, 180]) made[n] = await draw(n);
  const out = [["site/favicon.ico", ico([[16, made[16]], [32, made[32]], [48, made[48]]])], ["site/favicon-32.png", made[32]], ["site/apple-touch-icon.png", made[180]]];
  for (const [file, bytes] of out) { writeFileSync(new URL(file, ROOT), bytes); console.log(`${file}  ${bytes.length} bytes`); }
} finally {
  await web.close();
}
