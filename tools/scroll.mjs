// node tools/scroll.mjs: the card never holds the page behind it. With a mouse wheel and with a finger over the card, up and down, the page moves
// as it does beside the card: at /preview, and in a stand-in chat that shows the card two frames deep, each from another site, as chat apps do.
// At 375 and 1280 wide. A card that is given less height than it needs still scrolls inside itself, and hands on what is left at its end; full
// screen, the chat behind stays where it is. In a recent Chrome or Edge a scroll box marked "contain" keeps the wheel and the finger even when it has
// nothing to scroll, and then nobody could scroll their chat with the pointer over the board (found on 26 December 2026).
//   SITE=https://bridge.hermitsh.ai node tools/scroll.mjs    the same on a site that is up, instead of this folder's files
//   BROWSER=<path>                                           another browser than tools/headless.mjs finds
import { createServer } from "node:http";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-scroll-", SITE = process.env.SITE;
const local = SITE ? null : await connector(ROOT), origin = SITE || local.origin, text = async p => (await fetch(origin + p)).text();
const card = await text("/card.html"), data = await text("/preview-data.js");

// The stand-in chat: long, with the card in the middle. The chat is on 127.0.0.1, its frame on localhost, and the card in a frame inside that one.
const CHAT = `<!doctype html><meta name="viewport" content="width=device-width"><style>body{margin:0;font:16px/1.5 sans-serif}p{height:1500px;margin:0;padding:16px}#f{display:block;width:calc(100% - 80px);margin:0 40px;height:120px;border:0}
#f.full{position:fixed;inset:0;width:100%;height:100%!important;margin:0}</style><p>Before the card</p><iframe id="f"></iframe><p>After the card</p><script src="/data.js"></script><script>
const f = document.getElementById("f"), cap = Number(new URLSearchParams(location.search).get("cap")) || 0, P = window.PREVIEW; f.src = "http://localhost:" + location.port + "/frame";
const send = m => f.contentWindow.postMessage({ jsonrpc: "2.0", ...m }, "*"), full = () => f.classList.contains("full");
const context = () => ({ toolInfo: { id: "t" }, theme: "light", displayMode: full() ? "fullscreen" : "inline", availableDisplayModes: ["inline", "fullscreen"], containerDimensions: cap && !full() ? { maxHeight: cap, width: f.clientWidth } : { width: f.clientWidth } });
scrollTo(0, 1300);   // in sight, or the browser holds the frame still
addEventListener("message", e => { const m = e.data; if (e.source !== f.contentWindow || !m || !m.method) return; const p = m.params || {};
  if (m.method === "ui/initialize") send({ id: m.id, result: { protocolVersion: p.protocolVersion, hostInfo: { name: "stand-in chat", version: "1" }, hostCapabilities: {}, hostContext: context() } });
  if (m.method === "ui/notifications/initialized") { send({ method: "ui/notifications/tool-input", params: { arguments: P.toolInput } }); send({ method: "ui/notifications/tool-result", params: P.toolResult }); }
  if (m.method === "ui/notifications/size-changed" && p.height && !full()) f.style.height = p.height + "px";
  if (m.method === "ui/request-display-mode") { f.classList.toggle("full", p.mode === "fullscreen"); send({ id: m.id, result: { mode: p.mode } }); send({ method: "ui/notifications/host-context-changed", params: context() }); }
});
</script>`;
const FRAME = `<!doctype html><style>html,body{margin:0;height:100%;overflow:hidden}iframe{display:block;width:100%;height:100%;border:0}</style><iframe sandbox="allow-scripts allow-same-origin allow-forms" src="/card"></iframe><script>
const c = document.querySelector("iframe"); addEventListener("message", e => { if (e.source === parent) { if (e.data.ask) parent.postMessage({ inside: Math.round(c.contentDocument.getElementById("app").scrollTop) }, "*"); else c.contentWindow.postMessage(e.data, "*"); } else if (e.source === c.contentWindow) parent.postMessage(e.data, "*"); });
</script>`;
const chat = createServer((req, res) => { const p = req.url.split("?")[0], out = { "/chat": CHAT, "/frame": FRAME, "/card": card, "/data.js": data }[p]; res.writeHead(out ? 200 : 404, { "content-type": p === "/data.js" ? "text/javascript; charset=utf-8" : "text/html; charset=utf-8" }); res.end(out || ""); });
await new Promise(ok => chat.listen(0, "127.0.0.1", ok));
const chatAt = `http://127.0.0.1:${chat.address().port}/chat`;

clearEarlier(PREFIX);
const web = await browser(PREFIX), { cdp } = web, wrong = [];
try {
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const until = async (e, what) => { for (let i = 0; i < 200; i++) { if (await js(`return !!(${e});`).catch(() => false)) return; await sleep(100); } throw new Error("not there: " + what); };
  const at = () => js("return Math.round(scrollY);"), box = q => js(`const b = document.querySelector(${JSON.stringify(q)}).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height };`);
  const settle = async () => { let was = await at(), same = 0; for (let i = 0; i < 40 && same < 4; i++) { await sleep(60); const now = await at(); same = now === was ? same + 1 : 0; was = now; } return was; };
  // How far the card has scrolled inside itself, in the stand-in chat
  const inside = () => js(`return new Promise(ok => { const f = document.getElementById("f"), on = e => { if (e.data?.inside !== undefined) { removeEventListener("message", on); ok(e.data.inside); } }; addEventListener("message", on); f.contentWindow.postMessage({ ask: 1 }, "*"); });`);
  // A finger that rests before it lifts, so the page doesn't glide on
  const swipe = async (x, y, far, dir) => {
    const touch = (type, dy) => cdp("Input.dispatchTouchEvent", { type, touchPoints: dy === undefined ? [] : [{ x, y: y + dy, id: 1 }] });
    await touch("touchStart", far / 2 * dir); for (let d = 10; d <= far; d += 10) { await touch("touchMove", (far / 2 - d) * dir); await sleep(12); } await sleep(150); await touch("touchEnd");
  };
  // How far the page moves for 300 pixels of wheel or finger at a place, down and then up
  const moves = async (x, y, how) => { const out = [];
    for (const dir of [1, -1]) { const from = await settle();
      if (how === "wheel") await cdp("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY: 300 * dir });
      else await swipe(x, y, 300, dir);
      await sleep(150); out.push(await settle() - from); }
    return out; };
  const tell = (ok, where, W, how, what) => { console.log(`${ok ? "ok   " : "WRONG"} ${where}, ${W} wide, ${how}: ${what}`); if (!ok) wrong.push(where); };
  const say = (where, W, how, [down, up], ok) => tell(ok, where, W, how, `${down} down, ${up} up`), free = ([down, up]) => down > 200 && up < -200;
  console.log(`${(await cdp("Browser.getVersion")).product}, ${SITE || "this folder"}`);
  await cdp("Page.enable");
  for (const [W, H] of [[375, 812], [1280, 800]]) {
    const phone = W < 600;
    await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: phone });
    await cdp("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
    const go = async (url, q) => { await cdp("Page.navigate", { url }); await until(`document.querySelector("${q}")?.getBoundingClientRect().height > 200`, "the card at " + url); await sleep(900); };
    // Puts the card's middle in the middle of the window
    const middle = async q => { await js(`const b = document.querySelector("${q}").getBoundingClientRect(); scrollTo(0, scrollY + b.top + b.height / 2 - innerHeight / 2); return 1;`); await settle(); const b = await box(q); return [Math.round(b.x + b.w / 2), Math.round(Math.max(b.y, 0) + (Math.min(b.y + b.h, H) - Math.max(b.y, 0)) / 2)]; };

    // The site's own sample. On a computer it opens over the whole page: made small first
    await go(`${origin}/preview?via=test`, ".frame iframe");
    if (await js(`return document.querySelector(".frame").classList.contains("full");`)) { await js(`const i = document.querySelector(".frame iframe"); i.contentDocument.querySelector('[data-act="full"]').click(); return 1;`); await until(`!document.querySelector(".frame").classList.contains("full") && document.querySelector(".frame iframe").getBoundingClientRect().height > 200`, "the small sample"); await sleep(900); }
    await js(`document.body.style.paddingBottom = "1500px"; document.body.style.paddingTop = "1500px"; return 1;`);
    const beside = async (x, y, how) => { const m = await moves(x, y, how); if (!free(m)) throw new Error(`the page itself doesn't move with the ${how}, beside the card: ${m}`); };
    for (const how of ["wheel", "finger"]) { await js("scrollTo(0, 500); return 1;"); await beside(W / 2, H / 2, how); const [x, y] = await middle(".frame iframe"), m = await moves(x, y, how); say("the sample", W, how, m, free(m)); }

    // In a chat, two frames deep
    await go(chatAt, "#f");
    for (const how of ["wheel", "finger"]) { const [, y] = await middle("#f"); await beside(12, y, how); const [x2, y2] = await middle("#f"), m = await moves(x2, y2, how); say("in a chat", W, how, m, free(m)); }
    // In a chat that gives it 320 pixels: first the card's own content moves and the chat stays, and at the card's end the chat goes on
    for (const how of ["wheel", "finger"]) {
      await go(chatAt + "?cap=320", "#f"); const [x, y] = await middle("#f"), page = await at();
      const push = async dir => { if (how === "wheel") { await cdp("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY: 200 * dir }); await sleep(400); } else await swipe(x, y, 200, dir); await settle(); };
      await push(1); const card = await inside(), moved = await at() - page;
      tell(card > 100 && !moved, "in a chat with little room", W, how, `the card ${card}, the chat ${moved}`);
      for (let n = 0, was = -1; n < 40; n++) { const now = await inside(); if (now === was) break; was = now; await cdp("Input.dispatchMouseEvent", { type: "mouseWheel", x, y, deltaX: 0, deltaY: 1500 }); await sleep(500); }
      const [x2, y2] = await middle("#f"), m = await moves(x2, y2, how); tell(m[0] > 200, "the same, at the card's end", W, how, `the chat ${m[0]}`);
    }
    // Full screen, the chat behind stays where it is
    await go(chatAt, "#f"); await middle("#f"); await js(`const f = document.getElementById("f"); f.classList.add("full"); send({ method: "ui/notifications/host-context-changed", params: context() }); return 1;`); await sleep(900);
    for (const how of ["wheel", "finger"]) { const m = await moves(W / 2, H / 2, how); tell(!m[0] && !m[1], "full screen", W, how, `the chat behind ${m[0]} down, ${m[1]} up`); }
  }
} finally { await web.close(); chat.close(); chat.closeAllConnections?.(); local?.server.close(); local?.server.closeAllConnections?.(); }
if (wrong.length) { console.log(`\n${wrong.length} wrong: the card keeps the page from scrolling, or doesn't scroll itself`); process.exitCode = 1; } else console.log("\nok: the card lets the page scroll");
