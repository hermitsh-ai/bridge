// What tools/pictures.mjs and directory/tools/shoot.mjs need, and the promise that they leave nothing running and touch
// nothing else: the connector, served from this process on a free port, and a headless Edge or Chrome with a profile
// folder of its own in the temp folder.
//
// A process counts as this script's only when its command line holds --user-data-dir= (bare or in quotes) followed by
// the full path of such a folder. So nothing else on the computer is ever stopped: not a browser that only shows a file
// with the same name in it, not another script's browser, not the person's own browser, and not a program that merely
// mentions the name.
import { execFileSync, spawn } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

export const sleep = ms => new Promise(r => setTimeout(r, ms));
const sleepNow = ms => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);

// ── the connector, in this process ──
// `swap` replaces some of its files for this run only, such as the demo's data with a board shown earlier first.
export async function connector(root, swap = {}) {
  const { handle } = await import(new URL("server/mcp.js", root).href);
  const { readFiles } = await import(new URL("server/files.mjs", root).href);
  const read = p => readFileSync(new URL(p, root)), text = p => read(p).toString("utf8");
  let origin;
  const server = createServer(async (req, res) => {
    try {
      const chunks = []; for await (const c of req) chunks.push(c);
      const body = req.method === "GET" || req.method === "HEAD" ? undefined : Buffer.concat(chunks);
      // Read on every request, as server/local.mjs does, so the pages are the ones on disk
      const assets = { card: text("card/card.html"), preview: text("card/preview.html"), previewData: text("card/preview-data.js"), landing: text("site/landing.html"), logo: text("site/logo.svg"), files: readFiles(root), llms: text("site/llms.txt"), feedback: text("site/feedback.html"), privacy: text("site/privacy.html"), ...swap };
      const out = await handle(new Request(origin + req.url, { method: req.method, headers: req.headers, body }), assets, {});
      res.writeHead(out.status, Object.fromEntries(out.headers)); res.end(Buffer.from(await out.arrayBuffer()));
    } catch (e) { res.writeHead(500); res.end(String(e)); }
  });
  await new Promise((ok, fail) => server.once("error", fail).listen(0, "127.0.0.1", ok));
  origin = `http://127.0.0.1:${server.address().port}`;
  return { server, origin };
}

// ── finding and stopping this script's browsers, and nothing else ──
// The processes whose command line names, after --user-data-dir=, a folder in the temp folder whose name starts with
// `name`. The browser writes the folder bare on its own command line and in quotes on its helpers'; Windows ignores case.
// The processes whose command line names, after --user-data-dir=, a folder in the temp folder whose name starts with
// `name`, each with the name of that folder: [pid, folder name]. The name is as the command line has it, so in lower case
// on Windows.
function browsersOn(name) {
  const out = process.platform === "win32"
    ? execFileSync("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", "Get-CimInstance Win32_Process | ForEach-Object { [string]$_.ProcessId + ' ' + $_.CommandLine }"], { encoding: "utf8", maxBuffer: 64 << 20 })
    : execFileSync("ps", ["-axo", "pid=,command="], { encoding: "utf8", maxBuffer: 64 << 20 });
  const fold = t => process.platform === "win32" ? t.toLowerCase() : t, path = fold(join(tmpdir(), name));
  const found = [];
  for (const l of out.split(/\r?\n/)) {
    const m = l.trim().match(/^(\d+) (.*)$/);
    if (!m || Number(m[1]) === process.pid) continue;
    const cmd = fold(m[2]);
    for (const mark of ["--user-data-dir=" + path, "--user-data-dir=\"" + path]) {
      const at = cmd.indexOf(mark);
      if (at < 0) continue;
      found.push([Number(m[1]), fold(name) + cmd.slice(at + mark.length).match(/^[^\s"\\/]*/)[0]]);
      break;
    }
  }
  return found;
}
const using = name => browsersOn(name).map(([pid]) => pid);
// Stops one process and what it started. Elsewhere than Windows the browser leads its own process group.
function kill(pid) {
  if (process.platform === "win32") { try { execFileSync("taskkill", ["/PID", String(pid), "/T", "/F"], { stdio: "ignore" }); } catch {} return; }
  try { process.kill(-pid, "SIGKILL"); } catch {}
  try { process.kill(pid, "SIGKILL"); } catch {}
}
const remove = folder => { for (let i = 0; i < 20; i++) { try { rmSync(folder, { recursive: true, force: true }); return; } catch { sleepNow(250); } } };

// Whether a profile folder, and the browsers on it, were left behind by an earlier run, rather than in use by the same
// script running now in another chat or copy. `rest` is the folder's name after the script's prefix. A folder names the
// process that made it ("<pid>-" and six characters) and is left behind once that process is gone. A folder without one,
// made before this rule, counts once nothing has changed in it for 15 minutes, or once it is gone. Anything else is
// another script's, whose prefix only starts with this one, and is never touched.
export const QUIET = 15 * 60 * 1000;
export function leftBehind(rest, { alive, age }) {
  const named = /^(\d+)-[A-Za-z0-9]{6}$/.exec(rest);
  if (named) return Number(named[1]) !== process.pid && !alive(Number(named[1]));
  if (/^[A-Za-z0-9]{6}$/.test(rest)) return age === undefined || age > QUIET;
  return false;
}
const alive = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === "EPERM"; } };

// What an earlier run of the same script left behind: its browsers, then its profile folders. Only those: another run of
// the same script, in another chat, keeps its browser.
export function clearEarlier(prefix) {
  const fold = t => process.platform === "win32" ? t.toLowerCase() : t, now = Date.now(), folders = new Map();
  const entry = name => folders.get(fold(name)) || folders.set(fold(name), { name, pids: [] }).get(fold(name));
  for (const name of readdirSync(tmpdir())) if (name.startsWith(prefix)) {
    const e = entry(name); e.name = name; e.here = true;
    try { e.age = now - statSync(join(tmpdir(), name)).mtimeMs; } catch {}
  }
  for (const [pid, folder] of browsersOn(prefix)) entry(folder).pids.push(pid);
  let stopped = 0;
  for (const e of folders.values()) {
    if (!leftBehind(e.name.slice(prefix.length), { alive, age: e.here ? e.age : undefined })) continue;
    for (const pid of e.pids) kill(pid);
    stopped += e.pids.length;
    if (e.here) remove(join(tmpdir(), e.name));
  }
  if (stopped) { sleepNow(500); console.log(`stopped ${stopped} browser processes left by an earlier run`); }
}

// This run's browsers, stopped synchronously, so it also works as the process exits or is interrupted
const running = new Set();
function stop(b) {
  if (!running.delete(b)) return;
  if (b.proc.exitCode === null && b.proc.signalCode === null) kill(b.proc.pid);
  // On Windows Edge starts again under a new process, so the one started here is not enough
  for (const pid of using(basename(b.profile))) kill(pid);
  remove(b.profile);
}
const stopAll = () => { for (const b of [...running]) stop(b); };
process.on("exit", stopAll);
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => { stopAll(); process.exit(130); });

// A headless Edge or Chrome on a new profile folder named `prefix`<this process's id>-..., with the DevTools protocol on a port it picks
export async function browser(prefix) {
  const found = [process.env.BROWSER, "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Microsoft/Edge/Application/msedge.exe", "C:/Program Files/Google/Chrome/Application/chrome.exe", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", "/usr/bin/chromium", "/usr/bin/google-chrome"].find(p => p && existsSync(p));
  if (!found) throw new Error("No Edge or Chrome found: set BROWSER to its path.");
  const profile = mkdtempSync(join(tmpdir(), `${prefix}${process.pid}-`));          // names this process: see leftBehind
  // Port 0: the browser picks a free port and writes it in its profile folder, so a busy port can't send this script
  // to some other browser
  const proc = spawn(found, ["--headless=new", "--remote-debugging-port=0", `--user-data-dir=${profile}`, "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--hide-scrollbars", "about:blank"], { stdio: "ignore", detached: process.platform !== "win32" });
  const b = { proc, profile };
  running.add(b);
  let devtools;
  for (let i = 0; i < 150 && !devtools; i++) { try { devtools = Number(readFileSync(join(profile, "DevToolsActivePort"), "utf8").split("\n")[0]) || undefined; } catch {} if (!devtools) await sleep(100); }
  if (!devtools) { stop(b); throw new Error("The browser did not start."); }
  const target = await (await fetch(`http://127.0.0.1:${devtools}/json/new?about:blank`, { method: "PUT" })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((ok, fail) => { ws.addEventListener("open", ok, { once: true }); ws.addEventListener("error", fail, { once: true }); });
  let id = 0; const waiting = new Map();
  ws.addEventListener("message", e => { const m = JSON.parse(e.data); if (m.id && waiting.has(m.id)) { waiting.get(m.id)(m); waiting.delete(m.id); } });
  const cdp = (method, params = {}) => new Promise((res, rej) => { const i = ++id; waiting.set(i, m => m.error ? rej(new Error(method + ": " + m.error.message)) : res(m.result)); ws.send(JSON.stringify({ id: i, method, params })); });
  // Asks the browser to close, waits up to five seconds, then stop() makes sure
  const close = async () => {
    try {
      ws.close();
      const v = await (await fetch(`http://127.0.0.1:${devtools}/json/version`)).json();
      const top = new WebSocket(v.webSocketDebuggerUrl);
      await new Promise(r => top.addEventListener("open", r, { once: true }));
      top.send(JSON.stringify({ id: 1, method: "Browser.close" }));
    } catch {}
    if (proc.exitCode === null && proc.signalCode === null) await Promise.race([new Promise(r => proc.once("exit", r)), sleep(5000)]);
    stop(b);
  };
  return { cdp, close };
}
