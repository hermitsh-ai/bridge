// Makes the directory screenshots again: drives headless Edge (or Chrome: change EDGE) over its debugging port
// through /preview, in five states, cropped to the card, at twice the pixel density. Run the connector first with
// `node server/local.mjs 8861`, then: node directory/tools/shoot.mjs directory/screenshots
import { spawn } from "node:child_process";
import { writeFileSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const OUT = process.argv[2];
mkdirSync(OUT, { recursive: true });
const EDGE = "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9334;
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${join(tmpdir(), "bridge-shots-" + Date.now())}`, "--no-first-run", "--disable-extensions", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let targets;
for (let i = 0; i < 50; i++) { try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (targets.some(t => t.type === "page")) break; } catch {} await sleep(200); }
const ws = new WebSocket(targets.find(t => t.type === "page").webSocketDebuggerUrl);
await new Promise(r => ws.addEventListener("open", r));
let id = 0; const waiting = new Map();
ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } });
const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; waiting.set(i, m => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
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
  writeFileSync(`${OUT}/${name}`, Buffer.from(r.data, "base64"));
  console.log(name, box);
};
await go("http://127.0.0.1:8861/preview");
await js(`Object.keys(localStorage).filter(k => k.startsWith("bridge")).forEach(k => localStorage.removeItem(k)); location.reload(); return 1;`).catch(() => {});
await sleep(2000);
// 1. The first showing: what needs you, the first line open with its step, the due date and a reply box
await js(`${card} return d.querySelectorAll(".row").length;`);
await shot("1-needs-you.png");
// 2. Shown again later: what moved since you last saw it
await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
await js(`${card} d.querySelector('[data-act="row"][data-id="pick-logo"]') || true; const now = d.querySelector('[data-act="lane"][data-id="now"]'); if (now && now.getAttribute("aria-expanded") !== "true") now.click(); return 1;`); await sleep(400);
await shot("2-what-moved.png");
// 3. Full screen: the whole board, with the team chips
await cdp("Emulation.setDeviceMetricsOverride", { width: 1100, height: 1000, deviceScaleFactor: 2, mobile: false }); await sleep(400);
await js(`${card} d.querySelector('[data-act="full"]').click(); return 1;`); await sleep(1200);
{ await sleep(500); const h = await js(`${card} return Math.min(innerHeight, Math.ceil(d.querySelector(".hint").getBoundingClientRect().bottom) + 28);`); const r = await cdp("Page.captureScreenshot", { format: "png", clip: { x: 0, y: 0, width: 1100, height: h, scale: 1 } }); writeFileSync(`${OUT}/3-fullscreen.png`, Buffer.from(r.data, "base64")); console.log("3-fullscreen.png", h); }
await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 2, mobile: false });
await js(`${card} d.querySelector('[data-act="inline"]')?.click(); return 1;`); await sleep(800);
// 4. Dark: a reply typed on the line that needs you, with "I've done this"
await js(`Object.keys(localStorage).filter(k => k.startsWith("bridge-seen")).forEach(k => localStorage.removeItem(k)); return 1;`);
await js(`document.getElementById("t-reset").click(); return 1;`); await sleep(1800);
await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(600);
await js(`${card} const row = d.querySelector('[data-act="row"][data-id="sign-in-mailer"]'); if (row.getAttribute("aria-expanded") !== "true") row.click(); return 1;`); await sleep(300);
await js(`${card} const i = d.querySelector('[data-draft="pick-logo"]'); i.focus(); i.value = "The second one, with the darker red."; i.dispatchEvent(new Event("input", { bubbles: true })); i.blur(); return 1;`);
await shot("4-dark-reply.png");
// 5. After Send: the replies handed to the chat
await js(`document.getElementById("t-dark").click(); return 1;`); await sleep(600);
await js(`${card} const i = d.querySelector('[data-draft="pick-logo"]'); if (!i.value) { i.value = "The second one."; i.dispatchEvent(new Event("input", { bubbles: true })); } d.querySelector('[data-act="done"][data-id="sign-in-mailer"]')?.click(); return 1;`); await sleep(300);
await js(`${card} d.querySelector('[data-act="send"]').click(); return 1;`); await sleep(1500);
await shot("5-sent.png");
ws.close();
// End the whole tree this script started, so no Edge is left running
spawn("taskkill", ["/PID", String(edge.pid), "/T", "/F"], { stdio: "ignore" });
