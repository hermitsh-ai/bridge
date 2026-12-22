// node tools/pictures.mjs — makes the README's pictures and the link-preview card, all from made-up content: the card in
// /preview (a stand-in chat with the made-up "Spring newsletter" board in card/preview-data.js), and the board page from
// its template with a stand-in database. None of it is a real board.
//
// It serves the connector from its own process and starts a headless Edge or Chrome (tools/headless.mjs, which also
// makes sure it stops, and touches no other process), drives them over the DevTools protocol, and writes:
//   docs/img/hero-light.png, hero-dark.png     the top of the card, cut after the first line's step
//   docs/img/reply-*.png                       that line with a reply typed, not sent
//   docs/img/since-*.png                       the board shown again later, saying what moved
//   docs/img/using-the-card-2-*.gif            a reply typed and sent, then the next showing; loops
//   site/img/card-*.png, loop-*.gif, loop-still-*.png   the landing page's own: the card at most 1,040 wide, and the
//                                              loop on the page's paper colour (ONLY=site)
//   docs/img/board-*.png, site/img/board-*.png   the main picture: the whole board in the card's full-screen view at 1280
//                                              by 800, with what moved since it was shown earlier that day (ONLY=main)
//   docs/img/board-page.png                    the plugin's board page
//   site/img/og-board.png                      the 1280 x 640 card for link previews, also the GitHub social preview, made
//                                              from tools/social.html; site/og.png is the one before it, kept as it is
// The close-ups show the card 480 pixels wide at 3.43 density (hermitsh's README standard), with the card's own corners
// and edge drawn by the browser around the cut, and clear outside them. PNGs are cut to 256 colours and the GIF is
// encoded here (both from Answers Are In's tools/pictures.mjs, with transparency added), so nothing needs installing.
// Set BROWSER to the browser's path if Edge or Chrome is somewhere else. ONLY=stills,board,loop,site,main,og picks parts (all by default):
// the whole run takes several minutes, most of it the browser drawing at 3.43 density. With ONLY=main, three more can be
// asked for, none of them part of this repository: ORG_OUT=<file>, the whole board for the hermitsh organisation page
// (900 x 507); PHONE_OUT=<folder>, the board as a phone shows it, one column; LOOP_OUT=<folder>, the loop whose first frame
// is the whole board.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { deflateSync, inflateSync } from "node:zlib";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url);
const OUT = new URL("docs/img/", ROOT);
const PREFIX = "bridge-pictures-"; // this script's browser profile folders, in the temp folder
const WIDTH = 504, DENSITY = 3.43; // the card comes out 480 wide on screen, about 1,646 pixels in the picture
const only = (process.env.ONLY || "").split(",").filter(Boolean), want = part => !only.length || only.includes(part);

// ── PNG in and out, and 256 colours (with how clear each is) ──
const CRC = new Int32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c; });
const crc32 = buf => { let c = -1; for (const b of buf) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ -1) >>> 0; };
function decodePNG(buf) {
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
function encodePNG({ width, height }, indices, palette) {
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
function palette(images) {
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
function mapTo(pal, { rgba }) {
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
const small = img => { const pal = palette([img]); return encodePNG(img, mapTo(pal, img), pal); };

// ── GIF: one shared palette, LZW, looping forever ──
function lzw(indices) {
  const out = [], CLEAR = 256, END = 257;
  let bits = 9, next = 258, dict = new Map(), acc = 0, n = 0;
  const put = code => { acc |= code << n; n += bits; while (n >= 8) { out.push(acc & 255); acc >>>= 8; n -= 8; } };
  put(CLEAR);
  let w = indices[0];
  for (let i = 1; i < indices.length; i++) {
    const k = indices[i], key = (w << 8) | k, hit = dict.get(key);
    if (hit !== undefined) { w = hit; continue; }
    put(w);
    if (next < 4096) { dict.set(key, next++); if (next > (1 << bits) && bits < 12) bits++; }
    else { put(CLEAR); dict = new Map(); next = 258; bits = 9; }
    w = k;
  }
  put(w); put(END);
  if (n > 0) out.push(acc & 255);
  return Buffer.from(out);
}
function encodeGIF(frames) {
  const { width, height } = frames[0], pal = palette(frames);
  while (pal.length < 256) pal.push([0, 0, 0, 255]);
  const head = Buffer.alloc(13); head.write("GIF89a", "latin1"); head.writeUInt16LE(width, 6); head.writeUInt16LE(height, 8); head[10] = 0xf7;
  const parts = [head, Buffer.from(pal.flatMap(([r, g, b]) => [r, g, b])), Buffer.from([0x21, 0xff, 0x0b, ...Buffer.from("NETSCAPE2.0"), 3, 1, 0, 0, 0])];
  for (const f of frames) {
    const gce = Buffer.from([0x21, 0xf9, 4, 4, 0, 0, 0, 0]); gce.writeUInt16LE(Math.round(f.ms / 10), 4);
    const desc = Buffer.alloc(10); desc[0] = 0x2c; desc.writeUInt16LE(width, 5); desc.writeUInt16LE(height, 7);
    const data = lzw(mapTo(pal, f)), blocks = [];
    for (let i = 0; i < data.length; i += 255) { const piece = data.subarray(i, i + 255); blocks.push(Buffer.from([piece.length]), piece); }
    parts.push(gce, desc, Buffer.from([8]), ...blocks, Buffer.from([0]));
  }
  parts.push(Buffer.from([0x3b]));
  return Buffer.concat(parts);
}

// Pads every frame to the tallest, with the page's own background, so the loop keeps one size (from Answers Are In).
function padTo(frames, bg) {
  const width = frames[0].width, height = Math.max(...frames.map(f => f.height));
  return frames.map(f => {
    const rgba = Buffer.alloc(width * height * 4);
    for (let i = 0; i < rgba.length; i += 4) { rgba[i] = bg[0]; rgba[i + 1] = bg[1]; rgba[i + 2] = bg[2]; rgba[i + 3] = 255; }
    f.rgba.copy(rgba, 0, 0, Math.min(f.rgba.length, rgba.length));
    return { width, height, rgba, ms: f.ms };
  });
}

// ── the board page, from its template, with a stand-in database and a made-up board ──
const day = 864e5, now = Date.now();
const meta = { label: "Spring newsletter", headline: "One thing needs you.", sub: "The mailing service sign-in.", coordinator: "the planning chat", storageKey: "docs-newsletter",
  teams: [{ name: "Planning", short: "Plan", chat: "planning" }, { name: "Design" }, { name: "Writing", short: "Write" }, { name: "Research", short: "Res" }, { name: "Mailing", short: "Mail", chat: "mailing" }] };
const visit1 = [
  { id: "pick-logo", lane: "you", team: "Design", title: "Pick a logo for the newsletter", next: "Three choices are in the design chat. Reply with the one you like.", by: "Planning", updated: now - 3 * day },
  { id: "sign-in-mailer", lane: "you", team: "Mailing", title: "Sign in to the mailing service", next: "It needs your sign-in once before the first send.", must: "Open the mailing service and sign in.", updated: now - day },
  { id: "draft-lead-story", lane: "now", team: "Writing", title: "Draft the lead story", next: "First draft by tomorrow noon.", updated: now - day },
  { id: "check-dates", lane: "now", team: "Research", title: "Check the dates in the events list", next: "Two dates still to confirm.", updated: now - day },
  { id: "layout", lane: "next", team: "Design", title: "Lay out the newsletter", next: "Once the lead story is in." },
  { id: "weekly-backup", lane: "auto", team: "Planning", title: "Copy the drafts folder", next: "Every Sunday night" },
  { id: "name", lane: "done", team: "Planning", title: "Settle the newsletter's name", doneAt: now - 4 * day }
];
const visit2 = [
  { ...visit1[0], lane: "done", next: "The second one.", doneAt: now - 3600e3 },
  { ...visit1[1], due: "Fri 14 May", link: "https://mail.example.com/sign-in", updated: now - 7200e3 },
  { ...visit1[2], lane: "done", next: "Drafted.", doneAt: now - 5400e3 },
  visit1[3],
  { id: "proofread", lane: "now", team: "Writing", title: "Proofread the lead story", next: "By the end of the day.", updated: now - 3600e3 },
  { ...visit1[4], lane: "now", next: "The lead story is in.", updated: now - 1800e3 },
  visit1[5], visit1[6]
];
const replies = [{ id: "r1", item: "pick-logo", title: "Pick a logo for the newsletter", text: "The second one.", at: now - 4000e3, status: "done", answer: "Noted: the second logo. It's on Design's line now." }];
async function boardServer() {
  const template = readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8");
  const server = createServer((q, r) => {
    const items = new URL(q.url, "http://x").searchParams.get("v") === "2" ? visit2 : visit1;
    const data = v => JSON.stringify(v).replace(/</g, "\\u003c");
    const mock = `<script>(function () {
      var docs = ${data(items)}.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; });
      var replies = ${data(replies)}.map(function (d) { return { id: d.id, data: function () { var o = Object.assign({}, d); delete o.id; return o; } }; });
      var meta = ${data(meta)};
      window.claude = { use: async function () { return {
        collection: function (name) { return { onSnapshot: function (cb) { setTimeout(function () { cb({ docs: name === "items" ? docs : name === "inbox" ? replies : [] }); }, 40); } }; },
        doc: function () { return { onSnapshot: function (cb) { setTimeout(function () { cb({ exists: true, data: function () { return meta; } }); }, 50); } }; }
      }; } };
    })();</script>`;
    r.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    r.end(template.replace("<script>", mock + "<script>"));
  });
  await new Promise((ok, fail) => server.once("error", fail).listen(0, "127.0.0.1", ok));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

async function main() {
  mkdirSync(OUT, { recursive: true });
  clearEarlier(PREFIX);
  const made = [];
  let site, board, web;
  try {
    site = await connector(ROOT);
    board = await boardServer();
    web = await browser(PREFIX);
    const { cdp } = web;
    const js = async expr => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
    await cdp("Page.enable"); await cdp("Network.enable"); await cdp("Network.setCacheDisabled", { cacheDisabled: true });
    const view = (width, height, scale) => cdp("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: scale, mobile: false });
    const clear = on => cdp("Emulation.setDefaultBackgroundColorOverride", on ? { color: { r: 0, g: 0, b: 0, a: 0 } } : {});
    const go = async url => { await cdp("Page.navigate", { url }); await sleep(1600); };
    const shot = async clip => decodePNG(Buffer.from((await cdp("Page.captureScreenshot", { format: "png", clip: { ...clip, scale: 1 }, captureBeyondViewport: true })).data, "base64"));
    const save = (url, bytes, extra) => { writeFileSync(url, bytes); made.push([fileURLToPath(url), bytes.length, bytes.readUInt32BE(16), bytes.readUInt32BE(20), extra]); };
    const preview = `${site.origin}/preview`;
    const fresh = async dark => {
      await go(preview);
      await js(`Object.keys(localStorage).filter(k => k.startsWith("bridge")).forEach(k => localStorage.removeItem(k)); return 1;`);
      await go(preview);
      if (dark) { await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(500); }
    };
    // Where things are inside the card, in the card's own coordinates
    const inCard = `const f = document.querySelector(".frame"), ifr = f.querySelector("iframe"), d = ifr.contentDocument;
      const at = el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom }; };
      const row = id => d.querySelector('[data-act="row"][data-id="' + id + '"]').closest(".row");
      const between = (a, b) => (at(a).bottom + at(b).top) / 2;`;
    // A piece of the card from one height to another: the frame is made that tall and the card moved up inside it, so the
    // browser draws the card's own rounded corners and edge around the piece. The page behind is made clear.
    const piece = async range => {
      await clear(true);
      const clip = await js(`${inCard} const [from, to] = (() => { ${range} })();
        document.documentElement.style.background = document.body.style.background = "transparent";
        ifr.style.marginTop = -Math.round(from) + "px"; f.style.boxSizing = "content-box"; f.style.height = Math.round(to - from) + "px";
        const r = f.getBoundingClientRect(); return { x: r.left, y: r.top + scrollY, width: r.width, height: r.height };`);
      await sleep(200);
      const img = await shot(clip);
      await js(`${inCard} ifr.style.marginTop = ""; f.style.boxSizing = ""; f.style.height = ""; document.documentElement.style.background = document.body.style.background = ""; return 1;`);
      await clear(false);
      return img;
    };

    for (const theme of want("stills") ? ["light", "dark"] : []) {
      const dark = theme === "dark";
      await view(WIDTH, 1600, DENSITY);
      await fresh(dark);
      // The hero: the top of the card, cut after the first line's step. Taken before anything is typed.
      save(new URL(`hero-${theme}.png`, OUT), small(await piece(`const r = row("pick-logo"); return [0, between(r.querySelector(".step"), r.querySelector(".by"))];`)));
      // A reply typed on that line, not sent: the whole line, with a little of the card above it
      await js(`${inCard} const i = d.querySelector('[data-draft="pick-logo"]'); i.focus(); i.value = "The second one, with the darker red."; i.dispatchEvent(new Event("input", { bubbles: true })); i.blur(); return 1;`);
      await sleep(400);
      save(new URL(`reply-${theme}.png`, OUT), small(await piece(`const r = at(row("pick-logo")); return [r.top - 14, r.bottom];`)));
      // Shown again later: what moved since you last saw it
      await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
      save(new URL(`since-${theme}.png`, OUT), small(await piece(`const s = row("sign-in-mailer").querySelector(".step"); return [0, between(s, s.nextElementSibling)];`)));
    }

    // The board page, on its second visit, so it shows what moved
    if (want("board")) {
    await view(1000, 900, 1.6);
    await go(`${board.origin}/board?v=1`);
    await js(`Object.keys(localStorage).forEach(k => localStorage.removeItem(k)); location.reload(); return 1;`).catch(() => {});
    await sleep(1600);
    await go(`${board.origin}/board?v=2`);
    await js(`document.querySelectorAll("details.lane").forEach(l => { if (l.id !== "lane-done" && l.id !== "lane-auto") l.open = true; }); const r = document.querySelector('[data-key="row:sign-in-mailer"]'); if (r) r.parentElement.open = true; return 1;`);
    await sleep(400);
    save(new URL("board-page.png", OUT), small(await shot(await js(`return { x: 0, y: 0, width: innerWidth, height: Math.ceil(document.querySelector(".foot").getBoundingClientRect().bottom + 16) };`))));
    }

    // The loop, light and dark, at the same narrow width: a reply typed and sent, then the next showing, held two seconds.
    // The first frame is the card complete on its own. The stand-in chat's own toolbar and notes are hidden.
    const makeLoop = async (theme, dir, name, paper) => {
      const W = WIDTH, H = 560, frames = [];
      await view(W, H, 2);
      await fresh(theme === "dark");
      await js(`const st = document.createElement("style"); st.textContent = ".tools, .demo, .log { display: none !important; }"; document.head.appendChild(st); ${paper ? `document.documentElement.style.background = document.body.style.background = "${paper}";` : ""} scrollTo(0, 0); return 1;`); await sleep(400);
      // Each frame ends between two lines, never through one: halfway between the lowest message, line or lane that fits
      // and whatever comes next
      const edge = () => js(`${inCard} const ir = ifr.getBoundingClientRect();
        const boxes = [...document.querySelectorAll(".msg, .frame")].map(e => e.getBoundingClientRect())
          .concat([...d.querySelectorAll(".row, .row-h, .more > *, .lane-h, .bar, .snap, .headline, .ask, .hint")].map(e => { const r = e.getBoundingClientRect(); return { top: ir.top + r.top, bottom: ir.top + r.bottom }; }));
        const end = Math.max(...boxes.map(r => r.bottom).filter(b => b > 40 && b <= ${H} - 2));
        const next = Math.min(${H}, ...boxes.map(r => r.top).filter(t => t >= end - 0.5));
        return Math.ceil(Math.min((end + next) / 2, end + 12));`);
      const frame = async ms => frames.push({ ...await shot({ x: 0, y: await js("return scrollY;"), width: W, height: await edge() }), ms });
      const type = text => js(`${inCard} const i = d.querySelector('[data-draft="pick-logo"]'); i.value = ${JSON.stringify(text)}; i.dispatchEvent(new Event("input", { bubbles: true })); return 1;`);
      await frame(1000);
      await type("The second one"); await sleep(150); await frame(250);
      await type("The second one, with the darker red."); await sleep(150); await frame(800);
      await js(`${inCard} d.querySelector('[data-act="send"]').click(); return 1;`); await sleep(900);
      // The stand-in chat's own reply, in brackets, is a note for /preview's visitors, not part of the product: not in the loop
      await js(`document.querySelectorAll(".msg.ai").forEach(m => { if (m.textContent.trim().startsWith("(")) m.remove(); }); return 1;`);
      // Down to the chat's new message, starting just above the top of a line or lane, so no line is cut at the top either:
      // the lowest such start from which the rest of the page still fits
      await js(`${inCard} const ir = ifr.getBoundingClientRect(), low = document.documentElement.scrollHeight - ${H};
        const starts = [...d.querySelectorAll(".row, .lane-h")].map(e => ir.top + scrollY + e.getBoundingClientRect().top - 8).filter(t => t <= low);
        scrollTo(0, Math.floor(starts.length ? Math.max(...starts) : low)); return 1;`); await sleep(300); await frame(1500);
      await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
      await js(`scrollTo(0, 0); return 1;`); await sleep(300); await frame(2000);
      const bg = (await js(`return getComputedStyle(document.body).backgroundColor;`)).match(/\d+/g).map(Number);
      const padded = padTo(frames, bg);
      // For the site: its first frame as a still, the same size, for anyone who asks for less motion or before it moves
      if (paper) save(new URL(`${name}-still-${theme}.png`, dir), small(padded[0]));
      const gif = encodeGIF(padded), url = new URL(`${name}-${theme}.gif`, dir);
      writeFileSync(url, gif);
      made.push([fileURLToPath(url), gif.length, gif.readUInt16LE(6), gif.readUInt16LE(8), `${frames.length} frames, ${frames.reduce((s, f) => s + f.ms, 0) / 1000} s, loops`]);
    };
    for (const theme of want("loop") ? ["light", "dark"] : []) await makeLoop(theme, OUT, "using-the-card-2", null);


    // The site's own pictures, for its landing page: the card close up at most 1,040 pixels wide (a phone's column at three
    // times its pixels), and the loop and its still with the landing page's paper colour behind the chat, not the demo's grey
    const SITE = new URL("site/img/", ROOT), PAPER = { light: "#f5f2eb", dark: "#171719" };
    for (const theme of want("site") ? ["light", "dark"] : []) {
      mkdirSync(SITE, { recursive: true });
      await view(WIDTH, 1600, 1);
      await fresh(theme === "dark");
      const across = await js(`return document.querySelector(".frame").getBoundingClientRect().width;`);
      await view(WIDTH, 1600, 1040 / across);
      await fresh(theme === "dark");
      save(new URL(`card-${theme}.png`, SITE), small(await piece(`const r = row("pick-logo"); return [0, between(r.querySelector(".step"), r.querySelector(".by"))];`)));
      await makeLoop(theme, SITE, "loop", PAPER[theme]);
    }

    // The main picture: the whole board in the card's full-screen view, as /preview shows it, with what moved since the
    // same board was shown earlier that day. The earlier board is the demo's, a few hours before: two lines not there yet,
    // two a lane further back. It is served for this run only, so the marks are true of what the picture shows.
    if (want("main")) {
      const demo = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(demo);
      const board = demo.PREVIEW.toolInput; demo.PREVIEW.reset(); const later = demo.PREVIEW.toolInput;
      const earlier = { ...board, asOf: "8:05 AM", items: board.items.filter(it => it.id !== "garden-map" && it.id !== "print-run")
        .map(it => it.id === "interview" || it.id === "reader-photos" ? { ...it, lane: "next" } : it) };
      const history = `(() => { const boards = ${JSON.stringify([earlier, board, later]).replace(/</g, "\\u003c")}; let shown = 0;
        window.PREVIEW = { name: "Bridge", before: [["me", "Where are we on the newsletter?"], ["ai", "Two things are waiting on you; everything else is moving."]],
          get toolInput() { return boards[Math.min(shown, 2)]; }, get toolResult() { return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: boards[Math.min(shown, 2)] } }; },
          reset: () => { shown++; }, onMessage: () => "(Claude would answer here.)" }; })();`;
      const story = await connector(ROOT, { previewData: history });
      const wholeBoard = async (w, h, scale, dark) => {
        await view(w, h, scale);
        await go(`${story.origin}/preview`);
        await js(`Object.keys(localStorage).filter(k => k.startsWith("bridge")).forEach(k => localStorage.removeItem(k)); return 1;`);
        await go(`${story.origin}/preview`);                                   // the earlier board, seen first
        if (dark) { await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(400); }
        await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);   // the board now
        await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="full"]').click(); return 1;`); await sleep(1200);
        // Both lines that need you open, so their titles are whole and their steps show
        await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="row"][data-id="sign-in-mailer"]').click(); return 1;`); await sleep(500);
      };
      mkdirSync(new URL("site/img/", ROOT), { recursive: true });
      for (const theme of ["light", "dark"]) {
        const dark = theme === "dark";
        // At 1280 by 800 the whole board is on one screen, in three columns: for the README, twice the pixels
        await wholeBoard(1280, 800, 2, dark);
        // The whole board: its last line inside the picture, and nothing cut short with "…"
        const fit = await js(`const d = document.querySelector("iframe").contentDocument, app = d.getElementById("app");
          const shown = [...app.querySelectorAll("*")].filter(e => !e.children.length && e.getClientRects().length && (e.textContent.trim() || e.matches("input, textarea, button")));
          return { tall: Math.ceil(Math.max(...shown.map(e => e.getBoundingClientRect().bottom))), cut: [...d.querySelectorAll(".title, .tag, .lane-h .peek, .stamp, .bar .label")].filter(e => e.scrollWidth > e.clientWidth + 1).map(e => e.textContent) };`);
        if (fit.tall > 800 || fit.cut.length) throw new Error(`The main picture would not show the whole board: ${fit.tall} tall; cut: ${fit.cut.join(" | ")}`);
        save(new URL(`board-${theme}.png`, OUT), small(await shot({ x: 0, y: 0, width: 1280, height: 800 })));
        // The site's copies: 1,040 pixels wide, and twice that for fine screens, as the page shows it at up to 1,024
        for (const [name, width] of [["", 1040], ["-2x", 2080]]) {
          await wholeBoard(1280, 800, width / 1280, dark);
          save(new URL(`site/img/board-${theme}${name}.png`, ROOT), small(await shot({ x: 0, y: 0, width: 1280, height: 800 })));
        }
        // For the organisation page, only when asked (ORG_OUT=<file>, outside this repository): the same whole board, 811 by
        // 507, centred in its 900 by 507 frame with clear sides, never cut
        if (process.env.ORG_OUT && !dark) {
          await wholeBoard(1280, 800, 811 / 1280, dark);
          const b = await shot({ x: 0, y: 0, width: 1280, height: 800 }), out = { width: 900, height: 507, rgba: Buffer.alloc(900 * 507 * 4) };
          for (let y = 0; y < Math.min(b.height, 507); y++) b.rgba.copy(out.rgba, (y * 900 + 44) * 4, y * b.width * 4, (y * b.width + Math.min(b.width, 811)) * 4);
          save(pathToFileURL(process.env.ORG_OUT), small(out), "not in this repository");
        }
        // On a phone the card shows the same board as one column. Made at its full height only when asked, into a folder
        // outside this repository: PHONE_OUT=<folder>
        if (process.env.PHONE_OUT) {
          await wholeBoard(390, 844, 2, dark);
          const tall = await js(`return document.querySelector("iframe").contentDocument.getElementById("app").scrollHeight;`);
          await wholeBoard(390, tall, 2, dark);
          save(pathToFileURL(join(process.env.PHONE_OUT, `board-phone-${theme}.png`)), small(await shot({ x: 0, y: 0, width: 390, height: tall })), "not in this repository");
        }
      }
      // The loop whose first frame is the whole board, at 1280 by 800 and density 1: the board held; a reply typed on its
      // first line; Send, after which the chat app leaves full screen, so the reply is seen arriving in the chat under the
      // card's status line; then the board shown again later, full screen, saying what moved. Made only when asked, into
      // a folder outside this repository until it has a place: LOOP_OUT=<folder>
      for (const theme of process.env.LOOP_OUT ? ["light", "dark"] : []) {
        const frames = [], frame = async ms => frames.push({ ...await shot({ x: 0, y: await js("return scrollY;"), width: 1280, height: 800 }), ms });
        await wholeBoard(1280, 800, 1, theme === "dark");
        await js(`const st = document.createElement("style"); st.textContent = ".tools, .demo, .log { display: none !important; }"; document.head.appendChild(st); return 1;`);
        await frame(2500);
        const type = text => js(`${inCard} const i = d.querySelector('[data-draft="pick-logo"]'); i.value = ${JSON.stringify(text)}; i.dispatchEvent(new Event("input", { bubbles: true })); return 1;`);
        await type("The second one"); await sleep(150); await frame(250);
        await type("The second one, with the darker red."); await sleep(150); await frame(1200);
        await js(`${inCard} d.querySelector('[data-act="send"]').click(); return 1;`); await sleep(1200);
        await js(`document.querySelectorAll(".msg.ai").forEach(m => { if (m.textContent.trim().startsWith("(")) m.remove(); }); return 1;`);
        // From just above the line that still needs you, so no line is cut, down past the reply in the chat
        await js(`${inCard} const r = d.querySelector('[data-act="row"][data-id="sign-in-mailer"]').getBoundingClientRect(); scrollTo(0, Math.floor(ifr.getBoundingClientRect().top + scrollY + r.top - 10)); return 1;`); await sleep(400);
        await frame(2000);
        await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
        await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="full"]').click(); return 1;`); await sleep(1200);
        await frame(3000);
        const gif = encodeGIF(frames), url = pathToFileURL(join(process.env.LOOP_OUT, `board-loop-${theme}.gif`));
        writeFileSync(url, gif);
        made.push([fileURLToPath(url), gif.length, 1280, 800, `${frames.length} frames, ${frames.reduce((a, f) => a + f.ms, 0) / 1000} s, loops, not in this repository`]);
        frames.forEach((f, i) => writeFileSync(pathToFileURL(join(process.env.LOOP_OUT, `board-loop-${theme}-${i + 1}.png`)), small(f)));
      }
      story.server.close();
    }

    // The link-preview card, 1280 x 640, in full colour: its soft shadow bands at 256 colours
    if (want("og")) {
    await view(1280, 640, 1);
    await go(pathToFileURL(fileURLToPath(new URL("tools/social.html", ROOT))).href);
    await sleep(600);
    save(new URL("site/img/og-board.png", ROOT), Buffer.from((await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1280, height: 640, scale: 1 } })).data, "base64"));
    }

  } finally {
    if (web) await web.close();
    board?.server.close(); site?.server.close();
  }
  for (const [file, bytes, w, h, extra] of made) console.log(`${file.replace(fileURLToPath(ROOT), "")}  ${w} x ${h}  ${Math.round(bytes / 1024)} KB${extra ? "  " + extra : ""}`);
}

await main();
