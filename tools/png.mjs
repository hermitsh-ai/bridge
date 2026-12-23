// PNG in and out, and pictures in 256 colours, for tools/pictures.mjs and directory/tools/shoot.mjs. Nothing to install.
import { deflateSync, inflateSync } from "node:zlib";

// ── PNG in and out, and 256 colours (with how clear each is) ──
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = buf => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
export function decodePNG(buf) {
  let at = 8, width, height, type, idat = [];
  while (at < buf.length) {
    const len = buf.readUInt32BE(at), kind = buf.toString("latin1", at + 4, at + 8), data = buf.subarray(at + 8, at + 8 + len);
    if (kind === "IHDR") { width = data.readUInt32BE(0); height = data.readUInt32BE(4); type = data[9]; if (data[8] !== 8 || data[12]) throw new Error("only 8-bit, non-interlaced PNGs"); }
    if (kind === "IDAT") idat.push(data);
    at += 12 + len;
  }
  const bpp = type === 6 ? 4 : type === 2 ? 3 : 0;
  if (!bpp) throw new Error("only RGB or RGBA PNGs");
  const raw = inflateSync(Buffer.concat(idat)), stride = width * bpp, out = Buffer.alloc(width * height * 4);
  let prev = Buffer.alloc(stride);
  for (let y = 0; y < height; y++) {
    const f = raw[y * (stride + 1)], line = Buffer.from(raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1)));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? line[x - bpp] : 0, b = prev[x], c = x >= bpp ? prev[x - bpp] : 0;
      const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
      line[x] = (line[x] + [0, a, b, (a + b) >> 1, pa <= pb && pa <= pc ? a : pb <= pc ? b : c][f]) & 255;
    }
    for (let x = 0; x < width; x++) { const s = x * bpp, d = (y * width + x) * 4; out[d] = line[s]; out[d + 1] = line[s + 1]; out[d + 2] = line[s + 2]; out[d + 3] = bpp === 4 ? line[s + 3] : 255; }
    prev = line;
  }
  return { width, height, rgba: out };
}
const chunk = (kind, data) => { const head = Buffer.alloc(8); head.writeUInt32BE(data.length); head.write(kind, 4, "latin1"); const tail = Buffer.alloc(4); tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data]))); return Buffer.concat([head, data, tail]); };
// The same picture at half its size, four pixels to one. Drawn at a small size, the browser would colour the edges of the letters
export function half({ width, rgba, height }) { const w = width >> 1, h = height >> 1, out = Buffer.alloc(w * h * 4), row = width * 4; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let c = 0; c < 4; c++) { const at = (y * 2 * width + x * 2) * 4 + c; out[(y * w + x) * 4 + c] = (rgba[at] + rgba[at + 4] + rgba[at + row] + rgba[at + row + 4] + 2) >> 2; } return { width: w, height: h, rgba: out }; }
// The first n colours of a picture this file made, the most used first
export function coloursOf(png, n) { const i = png.indexOf("PLTE", 0, "latin1"), len = png.readUInt32BE(i - 4); return Array.from({ length: Math.min(n, len / 3) }, (_, k) => [...png.subarray(i + 4 + k * 3, i + 7 + k * 3), 255]); }
export function encodePNG({ width, height }, indices, palette) {
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(width); ihdr.writeUInt32BE(height, 4); ihdr[8] = 8; ihdr[9] = 3;
  const raw = Buffer.alloc((width + 1) * height);
  for (let y = 0; y < height; y++) { raw[y * (width + 1)] = 0; indices.copy(raw, y * (width + 1) + 1, y * width, (y + 1) * width); }
  const plte = Buffer.alloc(palette.length * 3); palette.forEach((c, i) => { plte[i * 3] = c[0]; plte[i * 3 + 1] = c[1]; plte[i * 3 + 2] = c[2]; });
  // How clear each colour is, up to the last that is not solid
  let last = -1; palette.forEach((c, i) => { if (c[3] < 255) last = i; });
  const trns = last < 0 ? [] : [chunk("tRNS", Buffer.from(palette.slice(0, last + 1).map(c => c[3])))];
  return Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), chunk("IHDR", ihdr), chunk("PLTE", plte), ...trns, chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
// The most-used colours (counted in 5-bit buckets, each bucket's mean taken), and every pixel mapped to the nearest. A card
// is flat colour and anti-aliased text, so this keeps it sharp. Clear and half-clear pixels (the corners' edge) get up to
// 48 places of their own, so the corners stay smooth.
const bucket = (rgba, i) => rgba[i + 3] === 0 ? -1 : ((((rgba[i] >> 3) << 10) | ((rgba[i + 1] >> 3) << 5) | (rgba[i + 2] >> 3)) << 3) | (rgba[i + 3] >> 5);
export function palette(images) {
  const sum = new Map();
  for (const { rgba } of images) for (let i = 0; i < rgba.length; i += 4) {
    const k = bucket(rgba, i), s = sum.get(k);
    if (s) { s[0] += rgba[i]; s[1] += rgba[i + 1]; s[2] += rgba[i + 2]; s[3] += rgba[i + 3]; s[4]++; } else sum.set(k, [rgba[i], rgba[i + 1], rgba[i + 2], rgba[i + 3], 1]);
  }
  const mean = ([r, g, b, a, n]) => [Math.round(r / n), Math.round(g / n), Math.round(b / n), Math.round(a / n)];
  const all = [...sum.entries()].sort((a, b) => b[1][4] - a[1][4]);
  const clear = all.filter(([k, s]) => k === -1 || s[3] / s[4] < 255).slice(0, 48), solid = all.filter(([k, s]) => k !== -1 && s[3] / s[4] === 255);
  return [...clear, ...solid].slice(0, 256).map(([k, s]) => k === -1 ? [0, 0, 0, 0] : mean(s));
}
export function mapTo(pal, { rgba }) {
  const out = Buffer.alloc(rgba.length / 4), seen = new Map();
  for (let i = 0, p = 0; i < rgba.length; i += 4, p++) {
    const key = rgba[i + 3] === 0 ? -1 : rgba.readUInt32BE(i);
    let best = seen.get(key);
    if (best === undefined) {
      let d = Infinity;
      pal.forEach(([r, g, b, a], j) => { const e = key === -1 ? a * a * 4 : (r - rgba[i]) ** 2 + (g - rgba[i + 1]) ** 2 + (b - rgba[i + 2]) ** 2 + 4 * (a - rgba[i + 3]) ** 2; if (e < d) { d = e; best = j; } });
      seen.set(key, best);
    }
    out[p] = best;
  }
  return out;
}
// keep: colours that must come out as they are, such as a board's own where a drawing round it has many near them
export const small = (img, keep = []) => { const pal = [...keep, ...palette([img])].slice(0, 256); return encodePNG(img, mapTo(pal, img), pal); };
