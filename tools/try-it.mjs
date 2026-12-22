// node tools/try-it.mjs: checks /preview, the page every post links to, in a real browser, as a stranger meets it. It
// serves the connector from this process and starts a headless Edge or Chrome (tools/headless.mjs, which stops only what
// it started). At 375 by 700 and 1280 by 800, light and dark as the device says, the page must show the card on the
// landing page's paper and the one line about the demo below it, and nothing of the stand-in chat: no tools, no chat
// messages, nothing for developers. A reply on the open line and Send must show the board again by itself, with that
// line first in Done and the headline one fewer; "I've done this" on the next line and Send, one fewer again. Full screen
// stays full screen. /preview?bench must still be the stand-in chat with its tools. Exits 1 on any failure.
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-try-it-";
const PAPER = { light: "rgb(245, 242, 235)", dark: "rgb(23, 23, 25)" };
const TOOL_WORDS = ["Phone width", "Start again", "For developers", "stand-in", "Card preview", "Claude would"];
clearEarlier(PREFIX);

let site, web, failed = 0;
const check = (ok, what) => { console.log(`${ok ? "ok  " : "FAIL"} ${what}`); if (!ok) failed++; };
try {
  site = await connector(ROOT);
  web = await browser(PREFIX);
  const { cdp } = web;
  const js = async expr => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${expr} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
  await cdp("Page.enable");
  const card = `document.querySelector("iframe").contentDocument`;
  const state = () => js(`const d = ${card};
    return { frames: document.querySelectorAll("iframe").length, full: document.querySelector(".frame").classList.contains("full"),
      headline: d.querySelector(".headline")?.textContent || "", done: d.querySelector("section.lane.done .peek")?.textContent || "",
      moved: d.body.innerText.includes("Since you last saw it"), msgs: document.querySelectorAll(".msg, .tools, .log").length,
      text: document.body.innerText, paper: getComputedStyle(document.body).backgroundColor, cardPaper: getComputedStyle(d.body).backgroundColor,
      demoBelow: document.querySelector(".demo").getBoundingClientRect().top >= document.querySelector(".frame").getBoundingClientRect().bottom };`);
  const type = (id, text) => js(`const d = ${card}, i = d.querySelector('[data-draft="${id}"]'); i.value = ${JSON.stringify(text)}; i.dispatchEvent(new Event("input", { bubbles: true })); return 1;`);
  const press = sel => js(`const b = [...${card}.querySelectorAll('${sel}')].find(b => !b.disabled && b.offsetParent); b.click(); return 1;`);
  const open = url => cdp("Page.navigate", { url }).then(() => sleep(1800));

  for (const [w, h] of [[375, 700], [1280, 800]]) for (const scheme of ["light", "dark"]) {
    const at = `${w} wide, ${scheme}:`;
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
    await open(`${site.origin}/preview?try=${Date.now()}`);
    let s = await state();
    check(s.frames === 1 && s.msgs === 0 && !TOOL_WORDS.some(t => s.text.includes(t)), `${at} the card and nothing of the stand-in chat`);
    check(s.paper === PAPER[scheme] && s.cardPaper === PAPER[scheme], `${at} on the landing page's paper, as the device is (${s.paper}, card ${s.cardPaper})`);
    check(s.demoBelow && s.text.includes("A demo with made-up content."), `${at} the line about the demo, below the card`);
    check(s.headline.startsWith("Four things need you.") && !s.moved, `${at} it starts at four, with nothing marked`);
    await type("pick-logo", "The second one, with the darker red."); await press('[data-act="send"]'); await sleep(2600);
    s = await state();
    check(s.frames === 1 && s.msgs === 0, `${at} after Send, still the card by itself`);
    check(s.headline.startsWith("Three things need you.") && s.done.startsWith("Pick a logo for the newsletter") && s.moved, `${at} after Send, the logo is done and three are left ("${s.headline}"; Done: "${s.done.slice(0, 40)}")`);
    // The card opens the first line that needs you by itself; open it only if it is closed
    await js(`const b = ${card}.querySelector('[data-act="row"][data-id="sign-in-mailer"]'); if (b.getAttribute("aria-expanded") !== "true") b.click(); return 1;`); await sleep(300);
    await press('[data-act="done"][data-id="sign-in-mailer"]'); await sleep(200);
    await press('[data-act="send"]'); await sleep(2600);
    s = await state();
    check(s.headline.startsWith("Two things need you.") && s.done.startsWith("Sign in to the mail service"), `${at} "I've done this" and Send: two left ("${s.headline}")`);
  }

  // Full screen, as the landing page's picture opens it, stays full screen
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
  await open(`${site.origin}/preview?try=${Date.now()}#full`);
  let s = await state();
  check(s.full, "full screen: opened full screen");
  await type("pick-logo", "The second one."); await press('[data-act="send"]'); await sleep(2600);
  s = await state();
  check(s.full && s.frames === 1 && s.headline.startsWith("Three things need you."), "full screen: after Send, the board again, still full screen");

  // The stand-in chat, at the address only hermitsh uses
  await open(`${site.origin}/preview?bench`);
  const b = await js(`return { tools: ["t-phone", "t-dark", "t-reset"].every(id => document.getElementById(id)), log: !!document.querySelector("details.log"), msgs: document.querySelectorAll(".msg").length, robots: document.querySelector('meta[name="robots"]')?.content };`);
  check(b.tools && b.log && b.msgs === 2 && b.robots === "noindex", "/preview?bench: the stand-in chat with its tools, not for search engines");
  await type("pick-logo", "The second one."); await press('[data-act="send"]'); await sleep(1500);
  const sent = await js(`return [...document.querySelectorAll(".msg.me")].map(m => m.textContent).join(" | ");`);
  check(sent.includes("Board replies (1):") && sent.includes("[pick-logo]"), "/preview?bench: Send shows what the card said, as before");
} finally {
  if (web) await web.close();
  site?.server.close();
}
console.log(failed ? `${failed} failed` : "ok: /preview shows the card by itself, and the board moves after Send");
process.exit(failed ? 1 : 0);
