// node tools/pictures.mjs — makes the README's pictures and the link-preview card, all from made-up content: the card in
// /preview?bench (the stand-in chat with the made-up "New booking site" board in card/preview-data.js), and the board page from
// its template with a stand-in database. None of it is a real board.
//
// It serves the connector from its own process and starts a headless Edge or Chrome (tools/headless.mjs, which also
// makes sure it stops, and touches no other process), drives them over the DevTools protocol, and writes:
//   docs/img/main-5-*.png, site/img/main-5-light*.png  the main picture: the card full screen, compact, with the whole board and
//                                              its foot, 1,200 wide, with what moved since the evening before (ONLY=main)
//   docs/img/board-7-*.png   the board page's own picture, its lanes side by side in a window 1,200 by 1,046 (ONLY=page)
//   docs/img/since-6-*.png                     the card shown again later, saying what moved (ONLY=stills)
//   docs/img/using-the-card-7-*.gif            an answer marked and sent, then the next showing; loops (ONLY=loop)
//   site/img/loop-6-light.gif, loop-6-still-light.png  the landing page's own: that loop on the page's paper colour, and its
//                                              first frame as a still (ONLY=site)
//   site/img/two-card-1.png, two-page-2.png    the front page's pair: the card in a chat, and the board page, each 560 wide on screen (ONLY=two)
//   site/img/og-main-6.png                     the 1280 x 640 card for link previews, saying "Made-up content", also the GitHub social preview, made
//                                              from tools/social.html after the main picture (ONLY=og)
// Pictures made before these are no longer made; the README's last set stays one release for caches, then goes.
// The close-ups show the card 480 pixels wide at 3.43 density (hermitsh's README standard), with the card's own corners
// and edge drawn by the browser around the cut, and clear outside them. PNGs are cut to 256 colours (tools/png.mjs) and the GIF is
// encoded here (both from Answers Are In's tools/pictures.mjs, with transparency added), so nothing needs installing.
// Set BROWSER to the browser's path if Edge or Chrome is somewhere else. ONLY=stills,loop,site,main,page,two,og picks parts (all by default):
// the whole run takes several minutes, most of it the browser drawing at 3.43 density. With ONLY=main, ORG_OUT=<file> also
// makes the main picture for the hermitsh organisation page (1200 x 676), outside this repository.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { fileURLToPath, pathToFileURL } from "node:url";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";
import { evening } from "./evening.mjs";
import { decodePNG, encodePNG, mapTo, palette, small } from "./png.mjs";

const ROOT = new URL("../", import.meta.url);
const OUT = new URL("docs/img/", ROOT);
const PREFIX = "bridge-pictures-"; // this script's browser profile folders, in the temp folder
const WIDTH = 504, DENSITY = 3.43;
// The main picture's frame: 1,200 wide and as tall as the card full screen with the demo board and its foot needs. MAIN_2X is
// the width of the site's high-density copy.
const MAIN_W = 1200, MAIN_H = 976, MAIN_2X = 2080; // the card comes out 480 wide on screen, about 1,646 pixels in the picture
const only = (process.env.ONLY || "").split(",").filter(Boolean), want = part => !only.length || only.includes(part);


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
// The page's clock is held at one moment (a Tuesday in May, 8:34 in the morning), so a rerun draws the same picture and
// the page's own words for time ("yesterday", "done today") are the same each time.
const day = 864e5, now = new Date(2027, 4, 11, 8, 34).getTime(), hour = 3600e3;
// The demo's own board, so the board page holds the same one: the evening before, as /preview shows it, and as "Start again"
// shows it later, each with what moved since the one before
const [demoNow, demoLater] = (() => { const w = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(w); const b = w.PREVIEW.toolInput; w.PREVIEW.reset(); return [b, w.PREVIEW.toolInput]; })();
const demoBefore = evening(demoNow);
const metaOf = b => ({ label: b.label, headline: b.headline, sub: b.sub, coordinator: b.coordinator, storageKey: "docs-launch", teams: b.teams });
// Lines that moved since the last visit were touched within the hour; the rest earlier that morning. Done lines were finished
// over the last days, some of them this morning.
const asPage = (items, moved) => items.map((it, i) => ({ ...it, updated: now - (moved.includes(it.id) ? 0.4 * hour : 1.5 * hour), ...(it.lane === "done" ? { doneAt: now - (moved.includes(it.id) ? hour : i % 4 === 0 ? 2 * hour : (1 + i % 4) * day) } : {}) }));
const changed = (from, to) => to.items.filter(it => { const was = from.items.find(x => x.id === it.id); return !was || was.lane !== it.lane; }).map(it => it.id);
const visits = {
  e: { items: asPage(demoBefore.items, []), meta: metaOf(demoNow), replies: [] },
  1: { items: asPage(demoNow.items, changed(demoBefore, demoNow)), meta: metaOf(demoNow), replies: [] },
  2: { items: asPage(demoLater.items, changed(demoNow, demoLater)), meta: metaOf(demoLater),
    replies: [{ id: "r1", item: "payment-sign-in", title: "Sign in at the payment company", text: "Done.", at: now - 1.1 * hour, status: "done", answer: "Thank you. Billing is finishing the account now." }] }
};
async function boardServer() {
  const template = readFileSync(new URL("plugin/skills/board/template.html", ROOT), "utf8");
  const server = createServer((q, r) => {
    const { items, meta, replies } = visits[new URL(q.url, "http://x").searchParams.get("v")] || visits[1];
    const data = v => JSON.stringify(v).replace(/</g, "\\u003c");
    const mock = `<script>(function () {
      var T = ${now}, D = Date;
      function F() { return arguments.length ? new (Function.prototype.bind.apply(D, [null].concat([].slice.call(arguments)))) : new D(T); }
      F.now = function () { return T; }; F.UTC = D.UTC; F.parse = D.parse; F.prototype = D.prototype; window.Date = F;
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
    const preview = `${site.origin}/preview?bench`;               // the stand-in chat, with its tools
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
      // Shown again later: what moved since you last saw it
      await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
      save(new URL(`since-6-${theme}.png`, OUT), small(await piece(`const r = row("double-booking-emails"); return [0, at(r).bottom];`)));
    }

    // The loop, light and dark, at the same narrow width: the board, the line with a choice on it, an answer marked and sent, then the next
    // showing, held two seconds. The first frame is the card's top, complete on its own. The stand-in chat's own toolbar and notes are hidden. The
    // next board is the sample's own after that answer, served for this run only.
    const looped = (() => { const w = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(w); const P = w.PREVIEW, first = P.toolInput, line = first.items.find(it => it.id === "cancel-cutoff");
      const boards = [first, P.afterSend(first, `Board replies (1):\n- [${line.id}] ${JSON.stringify(line.title)}: Chose ${JSON.stringify(line.choices[0].t)}.`, 1)];
      return `(() => { const boards = ${JSON.stringify(boards).replace(/</g, "\\u003c")}; let shown = 0; const now = () => boards[Math.min(shown, 1)];
        window.PREVIEW = { name: "Bridge", get before() { return shown ? [] : ${JSON.stringify(P.before).replace(/</g, "\\u003c")}; }, get toolInput() { return now(); }, get toolResult() { return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: now() } }; }, reset: () => { shown++; }, onMessage: () => "" }; })();`; })();
    const makeLoop = async (theme, dir, name, paper) => {
      const W = WIDTH, H = 640, frames = [], loop = await connector(ROOT, { previewData: looped });
      try {
      await view(W, H, 2);
      await cdp("Storage.clearDataForOrigin", { origin: loop.origin, storageTypes: "all" });
      await go(loop.origin + "/preview?bench");
      if (theme === "dark") { await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(500); }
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
      // A line at the top of the frame, with a little of the space above it
      const top = id => js(`${inCard} scrollTo(0, Math.floor(ifr.getBoundingClientRect().top + scrollY + at(row("${id}")).top)); return 1;`);
      await frame(1600);
      await js(`${inCard} row("cancel-cutoff").querySelector(".row-h").click(); return 1;`); await sleep(400); await top("cancel-cutoff"); await sleep(200); await frame(1500);
      await js(`${inCard} d.querySelector(".choice").click(); return 1;`); await sleep(300); await frame(1200);
      await js(`${inCard} d.querySelector('[data-act="send"][data-on="line"]').click(); return 1;`); await sleep(900);
      // Down to the chat's new message, starting at the top of a line or lane, so no line is cut at the top either: the lowest
      // such start from which the rest of the page still fits
      await js(`${inCard} const ir = ifr.getBoundingClientRect(), low = document.documentElement.scrollHeight - ${H};
        const starts = [...d.querySelectorAll(".row, .lane-h")].map(e => ir.top + scrollY + e.getBoundingClientRect().top - 8).filter(t => t <= low);
        scrollTo(0, Math.floor(starts.length ? Math.max(...starts) : low)); return 1;`); await sleep(300); await frame(1600);
      await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
      await js(`scrollTo(0, 0); return 1;`); await sleep(300); await frame(2200);
      const bg = (await js(`return getComputedStyle(document.body).backgroundColor;`)).match(/\d+/g).map(Number);
      const padded = padTo(frames, bg);
      // For the site: its first frame as a still, the same size, for anyone who asks for less motion or before it moves
      if (paper) save(new URL(`${name}-still-${theme}.png`, dir), small(padded[0]));
      const gif = encodeGIF(padded), url = new URL(`${name}-${theme}.gif`, dir);
      writeFileSync(url, gif);
      made.push([fileURLToPath(url), gif.length, gif.readUInt16LE(6), gif.readUInt16LE(8), `${frames.length} frames, ${frames.reduce((s, f) => s + f.ms, 0) / 1000} s, loops`]);
      } finally { loop.server.close(); }
    };
    for (const theme of want("loop") ? ["light", "dark"] : []) await makeLoop(theme, OUT, "using-the-card-7", null);


    // The site's own pictures, for its landing page: the loop and its still with the landing page's paper colour behind the
    // chat, not the demo's grey
    const SITE = new URL("site/img/", ROOT), PAPER = { light: "#f4f0e7" };
    for (const theme of want("site") ? ["light"] : []) {
      mkdirSync(SITE, { recursive: true });
      await makeLoop(theme, SITE, "loop-6", PAPER[theme]);
    }

    // The main picture: the card itself, full screen, as the connector shows it on a screen 1,200 wide with a mouse, where
    // it draws compact: the demo's whole board, the line with a choice on it open and every other line closed, what runs on its own folded as the finished work is, the team
    // chips and counts, and at its foot Send with the sentence beside it. The same board was shown first as it stood the
    // evening before, served for this run only, so "Since you last saw it" is true of what the picture shows. As tall as the board
    // and its foot need, so nothing is cut.
    if (want("main")) {
      const W = MAIN_W, H = MAIN_H;
      const demo = {}; new Function("window", readFileSync(new URL("card/preview-data.js", ROOT), "utf8"))(demo);
      const today = demo.PREVIEW.toolInput, before = demo.PREVIEW.before;
      
      const history = `(() => { const boards = ${JSON.stringify([evening(today), today]).replace(/</g, "\\u003c")}; let shown = 0;
        window.PREVIEW = { name: "Bridge", before: ${JSON.stringify(before).replace(/</g, "\\u003c")},
          get toolInput() { return boards[Math.min(shown, 1)]; }, get toolResult() { return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: boards[Math.min(shown, 1)] } }; },
          reset: () => { shown++; }, onMessage: () => "" }; })();`;
      const story = await connector(ROOT, { previewData: history });
      const card = async (dark, scale) => {
        await view(W, H, scale);
        await cdp("Storage.clearDataForOrigin", { origin: story.origin, storageTypes: "all" });
        await go(`${story.origin}/preview?bench`);                                            // the evening before, seen first
        if (dark) { await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(400); }
        await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);   // the board now
        await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="full"]').click(); return 1;`); await sleep(1200);
        await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="row"][data-id="cancel-cutoff"]').click(); return 1;`); await sleep(400);
        await js(`document.querySelector("iframe").contentDocument.querySelector('[data-act="lane"][data-id="auto"]').click(); return 1;`); await sleep(400);
        const m = await js(`const d = document.querySelector("iframe").contentDocument, app = d.getElementById("app");
          const shown = [...app.querySelectorAll("*")].filter(e => !e.children.length && e.getClientRects().length && (e.textContent.trim() || e.matches("input, button")));
          return { bottom: Math.ceil(Math.max(...shown.map(e => e.getBoundingClientRect().bottom))), open: [...d.querySelectorAll(".row.open .row-h")].map(e => e.dataset.id),
            compact: getComputedStyle(d.querySelector(".counts")).display === "flex", foot: Math.ceil(d.querySelector(".yes-first").getBoundingClientRect().bottom) };`);
        if (m.bottom > H || m.foot > H || !m.compact || m.open.join() !== "cancel-cutoff") throw new Error(`The main picture would not show the card as it should: ends at ${m.bottom} of ${H}, sentence at ${m.foot}, compact ${m.compact}, open ${m.open}`);
      };
      mkdirSync(new URL("site/img/", ROOT), { recursive: true });
      for (const theme of ["light", "dark"]) {
        const dark = theme === "dark";
        // For the README: twice the pixels
        await card(dark, 2400 / W);
        save(new URL(`main-5-${theme}.png`, OUT), small(await shot({ x: 0, y: 0, width: W, height: H })));
        // The site's copies: 1,040 pixels wide, and the high-density one
        if (!dark) for (const [name, width] of [["", 1040], ["-2x", MAIN_2X]]) {
          await card(dark, width / W);
          save(new URL(`site/img/main-5-${theme}${name}.png`, ROOT), small(await shot({ x: 0, y: 0, width: W, height: H })));
        }
        // For the organisation page, only when asked (ORG_OUT=<file>, outside this repository): the same picture, fitted with a
        // clear margin into its 1200 by 676 frame, centred
        if (process.env.ORG_OUT && !dark) {
          const h = 660, w = Math.round(W * h / H);
          await card(dark, w / W);
          const b = await shot({ x: 0, y: 0, width: W, height: H }), out = { width: 1200, height: 676, rgba: Buffer.alloc(1200 * 676 * 4) }, left = Math.floor((1200 - b.width) / 2);
          for (let y = 0; y < Math.min(b.height, 660); y++) b.rgba.copy(out.rgba, ((y + 8) * 1200 + left) * 4, y * b.width * 4, (y + 1) * b.width * 4);
          save(pathToFileURL(process.env.ORG_OUT), small(out), "not in this repository");
        }
      }
      story.server.close();
    }

    // The board page's own picture, lower on the landing page and in the README beside the way to get it: the page holding
    // the demo's whole board, as a person sees it in a window 1,200 wide: the lanes side by side, all but Done open, at the page's own type size, the
    // line with a choice on it open and every other line closed, and what moved since it was last opened, the evening before.
    // The page's clock is held at one moment, so a rerun draws the same picture.
    if (want("page")) {
      const W = 1200, H = 1046;               // as tall as the page with every lane but Done open
      const fit = async () => {
        const m = await js(`const f = document.querySelector(".foot").getBoundingClientRect();
          return { bottom: Math.ceil(f.bottom), open: document.querySelectorAll("details.row[open]").length, lanes: [...document.querySelectorAll("details.lane[open]")].map(l => l.id.slice(5)).join(), first: document.querySelector("details.row[open] summary")?.dataset.key || "" };`);
        if (m.bottom > H || m.open !== 1 || m.first !== "row:cancel-cutoff" || m.lanes !== "you,now,wait,next,auto") throw new Error(`The main picture would not show the board as the page first shows it: ends at ${m.bottom}, ${m.open} lines open (${m.first})`);
      };
      const page = async (dark, scale) => {
        await view(W, H, scale);
        await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: dark ? "dark" : "light" }] });
        await go(`${board.origin}/board?v=e`);
        await js(`Object.keys(localStorage).forEach(k => localStorage.removeItem(k)); return 1;`);
        await go(`${board.origin}/board?v=e`);                                   // the evening before, seen first
        await go(`${board.origin}/board?v=1`); await sleep(400);                 // the board now
        await js(`document.querySelector('summary[data-key="row:cancel-cutoff"]').click(); return 1;`); await sleep(400);
        await fit();
      };
      // For the README and docs only, at twice the pixels: the landing page links to the plugin's instructions instead
      for (const theme of ["light", "dark"]) {
        await page(theme === "dark", 2);
        save(new URL(`board-7-${theme}.png`, OUT), small(await shot({ x: 0, y: 0, width: W, height: H })));
      }
      await cdp("Emulation.setEmulatedMedia", { features: [] });
    }

    // The front page's pair: the card as it comes in a chat, under the message that asks for it, and the board page in a window as narrow. Both
    // at the same size on screen, cut at the same height, so they can be told apart at a glance
    if (want("two")) {
      const W = 560, H = 620, S = new URL("site/img/", ROOT);
      await view(W, 1400, 2); await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
      await fresh(false);
      await js(`const st = document.createElement("style"); st.textContent = ".tools, .demo, .log { display: none !important; }"; document.head.appendChild(st); document.documentElement.style.background = document.body.style.background = "#f4f0e7"; scrollTo(0, 0); return 1;`); await sleep(400);
      save(new URL("two-card-1.png", S), small(await shot({ x: 0, y: 0, width: W, height: H })));
      await go(`${board.origin}/board?v=e`); await js(`Object.keys(localStorage).forEach(k => localStorage.removeItem(k)); return 1;`);
      await go(`${board.origin}/board?v=e`); await go(`${board.origin}/board?v=1`); await sleep(400); await js(`document.querySelector('summary[data-key="row:cancel-cutoff"]').click(); return 1;`); await sleep(400);
      save(new URL("two-page-2.png", S), small(await shot({ x: 0, y: 0, width: W, height: H })));
      await cdp("Emulation.setEmulatedMedia", { features: [] });
    }

    // The link-preview card, 1280 x 640, in full colour: its soft shadow bands at 256 colours
    if (want("og")) {
    await view(1280, 640, 1);
    await go(pathToFileURL(fileURLToPath(new URL("tools/social.html", ROOT))).href);
    await sleep(600);
    save(new URL("site/img/og-main-6.png", ROOT), Buffer.from((await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1280, height: 640, scale: 1 } })).data, "base64"));
    }

  } finally {
    if (web) await web.close();
    board?.server.close(); site?.server.close();
  }
  for (const [file, bytes, w, h, extra] of made) console.log(`${file.replace(fileURLToPath(ROOT), "")}  ${w} x ${h}  ${Math.round(bytes / 1024)} KB${extra ? "  " + extra : ""}`);
}

await main();
