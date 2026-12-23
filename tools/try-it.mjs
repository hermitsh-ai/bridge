// node tools/try-it.mjs: checks /preview, the page every post links to, in a real browser, as a stranger meets it. It
// serves the connector from this process and starts a headless Edge or Chrome (tools/headless.mjs, which stops only what
// it started). At 375 by 700 and 1280 by 800, light and dark as the device says, the page must show the card on the
// landing page's paper and the one line about the demo below it, and nothing of the stand-in chat: no tools, no chat
// messages, nothing for developers. A reply on the open line and Send must show the board again by itself, with that
// line first in Done and the headline one fewer; "I've done this" on the next line and Send, one fewer again. Full screen
// stays full screen. A line's made-up link opens nothing and says so; Feedback still opens. /preview?bench must still
// be the stand-in chat with its tools. Nothing that needs the person is cut: every title and who has it are whole, in the
// page and full screen, and so is the hint in the box at the foot. The way to a board of one's own shows only after a Send: under the
// card, and in a bar at the foot of the window while that is out of sight or the card is full screen, never over the card there.
// Exits 1 on any failure.
import { readFileSync } from "node:fs";
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PART = process.argv[2] || "", PREFIX = `bridge-try-it-${PART || "all"}-`, does = n => !PART || PART === String(n); // all of it, or one of three parts (1, 2, 3), which can run side by side
const PAPER = { light: "rgb(245, 242, 235)", dark: "rgb(23, 23, 25)" };
const TOOL_WORDS = ["Phone width", "For developers", "stand-in", "Card preview", "Claude would"];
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
  // The end of a finished try: is it there, is the bar, can each Add button be pressed where it is, and is the card clear of the bar
  const end = () => js(`const y = document.querySelector(".yours"), b = document.querySelector(".bar"), f = document.querySelector(".frame").getBoundingClientRect(), shown = e => !!e && e.getClientRects().length > 0;
    const press = e => { if (!shown(e)) return false; const r = e.getBoundingClientRect(), at = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= innerWidth && !!at && e.contains(at); };
    const under = shown(y) && y.getBoundingClientRect().top >= f.bottom, side = document.documentElement.scrollWidth <= document.documentElement.clientWidth;
    return { panel: shown(y), bar: shown(b), barPress: press(b?.querySelector(".go")), panelPress: press(y?.querySelector(".go")), under, side, clear: !shown(b) || f.bottom <= b.getBoundingClientRect().top + 1, to: [...document.querySelectorAll('.go')].map(a => a.getAttribute("href")).join(), one: b ? b.scrollWidth <= b.clientWidth && b.querySelector("span").getClientRects().length === 1 : false };`);
  // A new visit: the sample keeps what is on it for the tab, so that is cleared first
  // On a computer the sample opens as the whole board; most of what follows is about the card in the page, so it is made small first
  const open = async (url, whole = url.includes("#full")) => { await js(`try { sessionStorage.clear(); } catch (e) {} return 1;`); await cdp("Page.navigate", { url }); await sleep(1800);
    if (!whole && await js(`return !!document.querySelector(".frame.full");`)) { await js(`${card}.querySelector('[data-act="inline"]').click(); return 1;`); await sleep(700); } };

  if (does(1)) {
  // Before anything else the page says what this is and what to do; on a computer it opens as the whole board, as its pictures promise, with that line
  // in a strip above it, and Back leaves the page at once. On a phone it opens as the card, under the line
  for (const [w, h] of [[375, 700], [768, 1000], [1280, 800], [1600, 900]]) for (const hash of ["", "#full"]) {
    const at = `${w} wide${hash}:`, whole = !!hash || w >= 1100;
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await cdp("Page.navigate", { url: site.origin + "/help" }); await sleep(500); await js(`try { sessionStorage.clear(); } catch (e) {} return 1;`); await cdp("Page.navigate", { url: site.origin + "/preview" + hash }); await sleep(1900);
    const v = await js(`const line = [...document.querySelectorAll(".top")].filter(e => e.getClientRects().length), full = document.querySelector(".frame.full"), e = full ? line.find(x => full.contains(x)) : line[0], q = e.getBoundingClientRect(), f = document.querySelector("iframe").getBoundingClientRect(), hit = document.elementFromPoint(q.left + q.width / 2, q.top + q.height / 2);
      return { full: !!full, says: e.innerText.replace(/\\s+/g, " "), top: q.top, clear: q.bottom <= f.top + 1, seen: !!hit && e.contains(hit), end: Math.round(innerHeight - f.bottom), side: e.scrollWidth <= e.clientWidth && document.documentElement.scrollWidth <= innerWidth, tall: e.scrollHeight <= e.clientHeight + 1 };`);
    check(v.says.startsWith("A made-up board to try. Reply on a line or choose an answer, then press Send.") && v.top >= 0 && v.top < 30 && v.clear && v.seen && v.side && v.tall, `${at} the first line says what this is and what to do, whole and clear of the card`);
    check(v.full === whole && (!whole || v.end === 0) && (w < 1100 || v.says.includes("This page updates the board, not Claude, and nothing you type is sent anywhere.")), `${at} it opens ${whole ? "as the whole board, to the foot of the window" : "as the card"}`);
    if (!hash) { await js(`history.back(); return 1;`); await sleep(900); check(await js(`return location.pathname;`) === "/help", `${at} Back leaves the page at once`); }
  }
  // Made small, it stays small after a reload; after Send the strip says where the reply would go
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await open(`${site.origin}/preview?try=${Date.now()}`); await cdp("Page.reload"); await sleep(1800); check(await js(`return !document.querySelector(".frame.full");`), "made small on a computer, it is small after a reload");
  await open(`${site.origin}/preview?try=${Date.now()}`, true); await js(`${card}.querySelector('[data-act="done"]').click(); return 1;`); await sleep(800); await js(`${card}.querySelector('[data-act="send"]').click(); return 1;`); await sleep(2500);
  check(await js(`const s = document.querySelector(".frame.full .top"); return !!s && s.innerText.replace(/\\s+/g, " ").includes("In Claude, your reply would go into the chat.") && ${card}.querySelector(".headline").textContent.startsWith("Three things need you.");`), "after Send, still the whole board, and the strip says where the reply would go");

  // A window that was narrow and is made wide shows the whole board after a reload, as a new one does
  await cdp("Emulation.setDeviceMetricsOverride", { width: 390, height: 800, deviceScaleFactor: 1, mobile: false }); await open(`${site.origin}/preview?try=${Date.now()}`);
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false }); await cdp("Page.reload"); await sleep(1800);
  check(await js(`return !!document.querySelector(".frame.full");`), "opened narrow, made wide and loaded again: the whole board");
  // A tab keeps its board through a reload, but not into another sample: one left by an earlier release is dropped, with the card's own notes
  for (const [why, of, keeps] of [["from an earlier sample", '"preview-data.js?v=00000000"', false], ["from before that was noted", "undefined", false], ["of this sample", "was.of", true]]) {
    await open(`${site.origin}/preview?try=${Date.now()}`);
    await js(`const was = JSON.parse(sessionStorage.getItem("bridge-sample")); localStorage.setItem("bridge-seen:old", "{}"); sessionStorage.setItem("bridge-sample", JSON.stringify({ ...was, of: ${of}, sends: 2, cur: { ...was.cur, headline: "A board left in this tab.", sub: "" } })); return 1;`);
    await cdp("Page.reload"); await sleep(1800);
    const h = await js(`return { line: ${card}.querySelector(".headline").textContent, note: localStorage.getItem("bridge-seen:old") };`);
    check(keeps ? h.line.startsWith("A board left in this tab.") : h.line.startsWith("Your sign-in at the payment company") && !h.note, `a board left in this tab ${why} is ${keeps ? "kept" : "dropped"}: "${h.line.slice(0, 40)}"`);
  }

  for (const [w, h] of [[375, 700], [1280, 800]]) for (const scheme of ["light", "dark"]) {
    const at = `${w} wide, ${scheme}:`;
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: scheme }] });
    await open(`${site.origin}/preview?try=${Date.now()}`);
    let s = await state();
    check(s.frames === 1 && s.msgs === 0 && !TOOL_WORDS.some(t => s.text.includes(t)), `${at} the card and nothing of the stand-in chat`);
    check(s.paper === PAPER[scheme] && s.cardPaper === PAPER[scheme], `${at} on the landing page's paper, as the device is (${s.paper}, card ${s.cardPaper})`);
    check(s.demoBelow && s.text.includes("A demo with made-up content."), `${at} the line about the demo, below the card`);
    check(s.headline.startsWith("Your sign-in at the payment company is due tomorrow") && !s.moved, `${at} it starts at the first board, with nothing marked`);
    let e = await end();
    check(!e.panel && !e.bar, `${at} nothing about adding it before a try is finished, but the line under the card`);
    const cut = () => js(`const d = ${card}, i = d.querySelector('[data-draft=""]'), p = d.createElement("span"); p.style.cssText = "position:absolute;visibility:hidden;white-space:nowrap;font:" + getComputedStyle(i).font; p.textContent = i.placeholder; d.body.append(p);
      const hint = p.offsetWidth <= i.clientWidth - 4; p.remove(); const all = [...d.querySelectorAll(".lane.you .title, .lane.you .tag")]; return { n: all.length, cut: all.filter(e => e.scrollWidth > e.clientWidth + 1 || getComputedStyle(e).textOverflow === "ellipsis" && e.scrollWidth > e.clientWidth).length, hint };`);
    let whole = await cut();
    check(whole.n === 8 && !whole.cut && whole.hint, `${at} what needs you is whole, and so is the hint at the foot`);
    await press('[data-act="full"]'); await sleep(700); whole = await cut();
    check(whole.n === 8 && !whole.cut && whole.hint, `${at} and full screen too`);
    await press('[data-act="inline"]'); await sleep(700);
    await type("payment-sign-in", "Signed in, just now."); await sleep(700);
    // Each Send that is lit has words that can be read on it, whatever the device's light
    const lit = await js(`const lum = c => { const [r, g, b] = c.match(/[\\d.]+/g).slice(0, 3).map(v => (v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
      return [...${card}.querySelectorAll('[data-act="send"]')].filter(b => !b.disabled).map(b => { const c = getComputedStyle(b), [x, y] = [lum(c.color), lum(c.backgroundColor)].sort((a, b) => b - a); return Math.round((x + 0.05) / (y + 0.05) * 10) / 10; });`);
    check(lit.length === 2 && lit.every(c => c >= 7), `${at} both Send buttons can be read (${lit.join(", ")} to 1)`);
    await press('[data-act="send"]'); await sleep(2600);
    s = await state();
    check(s.frames === 1 && s.msgs === 0, `${at} after Send, still the card by itself`);
    check(s.headline.startsWith("Three things need you.") && s.done.startsWith("Sign in at the payment company") && s.moved, `${at} after Send, the sign-in is done and three are left ("${s.headline}"; Done: "${s.done.slice(0, 40)}")`);
    await sleep(700); e = await end();   // after the scroll back to the top of the card
    check(e.panel && e.under && e.side && e.to === "/add/tried,/add/tried", `${at} the way to your own board, under the card`);
    check(e.panelPress !== e.bar && (e.bar ? e.barPress && e.one : true), `${at} and its button in sight: ${e.bar ? "in the bar" : "under the card"}`);
    await js(`document.querySelector(".yours .go").scrollIntoView({ block: "center", behavior: "instant" }); return 1;`); await sleep(500); e = await end();
    check(e.panelPress && !e.bar, `${at} with the button under the card in view, no bar`);
    await js(`scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); return 1;`); await sleep(500);
    check(await js(`const d = document.querySelector(".demo").getBoundingClientRect(), b = document.querySelector(".bar").getBoundingClientRect(); return d.bottom <= (b.height ? b.top : innerHeight) + 1;`), `${at} the last line of the page is clear of the bar`);
    // The card opens the first line that needs you by itself; open it only if it is closed
    await js(`const b = ${card}.querySelector('[data-act="row"][data-id="double-booking-emails"]'); if (b.getAttribute("aria-expanded") !== "true") b.click(); return 1;`); await sleep(300);
    await press('[data-act="done"][data-id="double-booking-emails"]'); await sleep(200);
    await press('[data-act="send"]'); await sleep(2600);
    s = await state();
    check(s.headline.startsWith("Two things need you.") && s.done.startsWith("Read two emails about a double booking"), `${at} "I've done this" and Send: two left ("${s.headline}")`);
  }

  }
  if (does(2)) {
  // Nothing typed is lost or hidden: a long reply is all in sight or scrolls in its own box, a folded lane says it holds one, a reload keeps it,
  // and a full box says so. After Send, what went into the chat is there to read, and a question isn't made a line. Start again starts again
  for (const [w, h] of [[375, 700], [1280, 800]]) {
    const at = `${w} wide:`, LONG = "Signed in, but it asks for a second person to confirm the account, and I am away until noon. ".repeat(4).trim();
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
    await open(`${site.origin}/preview?try=${Date.now()}`);
    const one = await js(`return ${card}.querySelector('[data-draft="payment-sign-in"]').offsetHeight;`);
    await type("payment-sign-in", LONG); await sleep(200);
    const box = await js(`const t = ${card}.querySelector('[data-draft="payment-sign-in"]'), d = ${card}; return { h: t.offsetHeight, all: t.scrollHeight <= t.clientHeight + 1 || t.offsetHeight >= 200, side: d.documentElement.scrollWidth <= d.documentElement.clientWidth, w: t.offsetWidth, row: t.parentElement.offsetWidth };`);
    check(one <= 46 && box.h > one * 1.5 && box.all && box.side && box.w > box.row * 0.9, `${at} the box is one line, grows with the words, and a long reply gets the whole width`);
    // Send is where the reply is, on the line itself
    const by = await js(`const d = ${card}, b = d.querySelector('[data-on="line"]'), t = d.querySelector('[data-draft="payment-sign-in"]'), r = b.getBoundingClientRect(), q = t.getBoundingClientRect(); return { text: b.textContent, near: r.top - q.bottom, h: r.height, off: b.disabled };`);
    check(by.text === "Send (1)" && by.near >= 0 && by.near < 80 && by.h >= 44 && !by.off, `${at} Send is right under the words being typed`);
    await press('[data-act="lane"][data-id="now"]'); await sleep(250);
    const folded = () => js(`const b = ${card}.querySelector('.lane.you .lane-h'); return b.getAttribute("aria-expanded") + " " + (b.querySelector(".held")?.textContent || "");`);
    check(await folded() === "false 1 not sent", `${at} a folded lane says that it holds a reply not sent (${await folded()})`);
    await cdp("Page.reload"); await sleep(1800);
    check(await js(`const d = ${card}; if (!d.querySelector('[data-draft="payment-sign-in"]')) d.querySelector('[data-act="row"][data-id="payment-sign-in"]').click(); return d.querySelector('[data-draft="payment-sign-in"]').value === ${JSON.stringify(LONG)};`), `${at} a reload keeps words not sent yet`);
    // Nothing is ever cut: a reply that is too long stays whole, says by how much, and doesn't go
    await type("", "x".repeat(2275)); const longer = await js(`const d = ${card}; return [d.querySelector('[data-room=""]').textContent, d.querySelector('[data-draft=""]').value.length];`);
    check(longer[0].startsWith("275 characters too many to send. It's all still here:") && longer[1] === 2275, `${at} 2,275 characters are all kept, and the box says how many are too many`);
    await press('[data-act="send"]'); await sleep(1300); const held = await js(`return [${card}.querySelector(".said").textContent, !!document.querySelector(".went")];`);
    check(held[0] === "Not sent: what you wrote at the foot is too long. Shorten it, then press Send." && !held[1], `${at} and it isn't sent`);
    await type("", "Also, are we on time?"); await press('[data-act="send"]'); await sleep(2800);
    const seen = () => js(`return { went: document.querySelector(".went .said")?.textContent || "", says: document.querySelector(".went")?.textContent || "", lines: [...${card}.querySelectorAll(".title, .peek")].map(e => e.textContent).join(" "), headline: ${card}.querySelector(".headline").textContent, top: Math.round(document.querySelector(".went")?.getBoundingClientRect().top ?? -1), panel: !document.querySelector(".yours").hidden };`);
    let v = await seen();
    check(v.went.startsWith("Board replies (2):") && v.went.includes(LONG) && v.went.includes("- New: Also, are we on time?") && v.top >= 0 && v.top < h / 2, `${at} what went into the chat is shown, word for word, at the top`);
    check(v.says.includes("In Claude, your question would be answered here, in the chat.") && !v.lines.includes("on time"), `${at} a question is not made a line, and the page says who would answer it`);
    await cdp("Page.reload"); await sleep(1800); v = await seen();
    check(v.went && v.headline.startsWith("Three things need you.") && v.panel, `${at} a reload keeps the board as it stands`);
    await js(`document.querySelector(".demo .again").click(); return 1;`); await sleep(1500); v = await seen();
    check(!v.went && v.headline.startsWith("Your sign-in at the payment company is due tomorrow") && !v.panel, `${at} "Start again" starts from the first board, with nothing kept`);
  }

  // Full screen: Send stays in view from the first draft, and the browser's Back closes full screen before it leaves the page
  for (const [w, h] of [[375, 700], [1280, 700]]) {
    const at = `full screen, ${w} wide:`; await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await cdp("Page.navigate", { url: site.origin + "/help" }); await sleep(600); await js(`try { sessionStorage.clear(); localStorage.clear(); } catch (e) {} return 1;`); await cdp("Page.navigate", { url: site.origin + "/preview#full" }); await sleep(2000);
    const spot = () => js(`const d = ${card}, b = d.querySelector('[data-on="foot"]').getBoundingClientRect(), a = d.getElementById("app"); return { top: Math.round(b.top), bottom: Math.round(b.bottom), h: innerHeight, line: !!d.querySelector('[data-on="line"]'), scroll: a.scrollTop };`);
    await type("payment-sign-in", "Signed in"); await sleep(200); await js(`${card}.getElementById("app").scrollTop = 0; return 1;`); await sleep(150); const p = await spot();
    check(p.bottom <= p.h && p.top > 0 && !p.line, `${at} Send is in view with the board at its top (${JSON.stringify(p)})`);
    await js(`history.back(); return 1;`); await sleep(700); const b1 = await js(`return { path: location.pathname, full: !!document.querySelector(".frame.full") };`);
    check(b1.path === "/preview" && !b1.full && await js(`return ${card}.querySelector('[data-draft="payment-sign-in"]').value;`) === "Signed in", `${at} Back closes full screen, stays on the page and keeps the words`);
    await js(`${card}.querySelector('[data-act="full"]').click(); return 1;`); await sleep(700); await js(`${card}.querySelector('[data-act="inline"]').click(); return 1;`); await sleep(700);
    await js(`history.back(); return 1;`); await sleep(900); check(await js(`return location.pathname;`) === "/help", `${at} the next Back leaves the page`);
  }

  // Full screen, as the landing page's picture opens it, stays full screen
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await cdp("Emulation.setEmulatedMedia", { features: [{ name: "prefers-color-scheme", value: "light" }] });
  await open(`${site.origin}/preview?try=${Date.now()}#full`);
  let s = await state();
  check(s.full, "full screen: opened full screen");
  await type("payment-sign-in", "Signed in."); await press('[data-act="send"]'); await sleep(2600);
  s = await state();
  check(s.full && s.frames === 1 && s.headline.startsWith("Three things need you."), "full screen: after Send, the board again, still full screen");
  for (const [w, h] of [[1280, 800], [375, 700]]) {
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }); await sleep(700);
    const e = await end(), foot = await js(`const d = ${card}, f = document.querySelector("iframe").getBoundingClientRect(), b = [...d.querySelectorAll('[data-act="send"]')].pop(); b.scrollIntoView({ block: "end" }); const r = b.getBoundingClientRect(); return f.top + r.bottom <= document.querySelector(".bar").getBoundingClientRect().top + 1;`);
    check(e.bar && e.barPress && e.one && e.clear && foot, `full screen, ${w} wide: the bar at the foot, and the card and its Send clear of it`);
  }
  await cdp("Emulation.setDeviceMetricsOverride", { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false });
  await press('[data-act="inline"]'); await sleep(900);
  check((await end()).panel, "full screen: back in the page, the way to your own board is under the card");

  // A line's made-up link (pay.example.com) opens nothing and says so, under the card or, full screen, over it; Feedback
  // still opens
  for (const [w, h] of [[1280, 800], [375, 700]]) for (const hash of ["", "#full"]) {
    const at = `${w} wide, ${hash ? "full screen" : "in the page"}:`;
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 });
    await open(`${site.origin}/preview?try=${Date.now()}${hash}`);
    await js(`window.__opened = []; window.open = u => { window.__opened.push(String(u)); return null; }; return 1;`);
    await js(`const b = ${card}.querySelector('[data-act="row"][data-id="payment-sign-in"]'); if (b.getAttribute("aria-expanded") !== "true") b.click(); return 1;`); await sleep(300);
    await press('[data-act="go"][data-id="payment-sign-in"]'); await sleep(400);
    const link = await js(`const n = document.querySelector(".made-up"), r = n?.getBoundingClientRect();
      const f = document.querySelector("iframe"), fr = f.getBoundingClientRect(), y = f.contentDocument.querySelector(".yes-first").getBoundingClientRect();
      const clear = !r || r.bottom <= fr.top + y.top || r.top >= fr.top + y.bottom || r.right <= fr.left + y.left || r.left >= fr.left + y.right;
      return { opened: window.__opened.slice(), said: n?.textContent || "", clear, seen: !!r && r.height > 0 && r.top >= 0 && r.bottom <= innerHeight + (${hash ? 0 : "document.body.scrollHeight"}) && getComputedStyle(n).visibility === "visible" };`);
    check(link.opened.length === 0 && link.said === "That link is made up for this demo, so it opens nothing here." && link.seen, `${at} a made-up link opens nothing and says so${link.opened.length ? " (opened " + link.opened.join(", ") + ")" : ""}`);
    check(link.clear, `${at} the line about it leaves the sentence beside Send clear`);
    if (hash) { await sleep(6300); check(await js(`return !document.querySelector(".made-up");`), `${at} the line goes after six seconds`); }
    await press('[data-act="feedback"]'); await sleep(400);
    const opened = await js(`return window.__opened.slice();`);
    check(opened.length === 1 && opened[0] === "https://bridge.hermitsh.ai/feedback", `${at} Feedback still opens`);
  }

  }
  if (does(3)) {
  // "Answer the survey" shows what went into the chat and where that card can be seen, moves nothing on the board, and counts no finished try
  for (const [w, h] of [[1280, 800], [375, 700]]) for (const hash of ["", "#full"]) {
    const at = `${w} wide, ${hash ? "full screen" : "in the page"}:`;
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 1, mobile: w < 500 }); await open(`${site.origin}/preview?try=${Date.now()}${hash}`);
    await js(`${card}.querySelector('[data-act="row"][data-id="eight-questions"]').click(); return 1;`); await sleep(400); await press('[data-act="survey"]'); await sleep(2200);
    const v = await js(`const w = document.querySelector(".went"), a = w?.querySelector("a"); return { said: w?.querySelector(".said").textContent || "", says: w?.textContent || "", to: a?.href, tab: a?.target, rel: a?.rel, seen: !!w && w.getBoundingClientRect().top >= -1 && w.getBoundingClientRect().top < innerHeight / 2, full: !!document.querySelector(".frame.full"), headline: ${card}.querySelector(".headline").textContent, panel: !document.querySelector(".yours").hidden, side: document.documentElement.scrollWidth <= innerWidth };`);
    check(v.said.startsWith("Show the survey for [eight-questions]") && v.says.includes("put the eight questions on one card") && v.to === "https://answers.hermitsh.ai/preview" && v.tab === "_blank" && v.rel === "noopener", `${at} the survey's button shows what went, and links to that card's own sample`);
    check(v.seen && !v.full && v.side && !v.panel && v.headline.startsWith("Your sign-in at the payment company"), `${at} in sight, with the board as it was and no try counted`);
  }

  // Two quick taps on a closed line whose survey is asked for in the chat: the first opens it, and "Answer the survey" comes up under the finger. The second
  // is not taken for a press on it, however it is timed, and says so; once the button has stood still, a tap counts. Whether the button comes up there hangs on how long the line's text is, so this part has a copy of the sample with a long one
  let under = 0;
  const data = readFileSync(new URL("card/preview-data.js", ROOT), "utf8"), long = data.replace(/(id: "eight-questions", [^\n]*? next: ")[^"]*"/, (_, a) => a + 'Two each from Release, Code, Design and Pricing, all on one card in this chat. The launch date and the old bookings both wait until all of them are answered."');
  check(long !== data, "the sample's survey line was given a long text for this part");
  const siteL = await connector(ROOT, { previewData: long });
  try {
  for (const w of [375, 390, 430]) for (const taps of [[100], [450], [100, 460]]) {
    await cdp("Emulation.setDeviceMetricsOverride", { width: w, height: 800, deviceScaleFactor: 1, mobile: true }); await open(`${siteL.origin}/preview?try=${Date.now()}`);
    const place = sel => js(`const f = document.querySelector("iframe").getBoundingClientRect(), r = ${card}.querySelector(${JSON.stringify(sel)})?.getBoundingClientRect(); return r ? { l: f.left + r.left, r: f.left + r.right, t: f.top + scrollY + r.top, b: f.top + scrollY + r.bottom } : null;`), row = '[data-act="row"][data-id="eight-questions"]', sv = '[data-act="survey"]';
    const a = await place(row); await js(`${card}.querySelector(${JSON.stringify(row)}).click(); return 1;`); await sleep(300); const b = await place(sv); await open(`${siteL.origin}/preview?try=${Date.now()}`);
    const top = Math.max(a.t, b.t), end = Math.min(a.b, b.b); if (end - top < 6) continue; under++;
    const y = await js(`scrollTo(0, ${Math.round(top)} - 400); return ${(top + end) / 2} - scrollY;`), x = (Math.max(a.l, b.l) + Math.min(a.r, b.r)) / 2;
    const tap = async () => { for (const type of ["mousePressed", "mouseReleased"]) await cdp("Input.dispatchMouseEvent", { type, x, y, button: "left", clickCount: 1 }); };
    // Each tap takes a moment to arrive. When the last one came too late to be a quick one, that is the machine's doing: the case is played again
    for (let go = 1; go < 6; go++) {
      await js(`window.__at = []; ${card}.addEventListener("click", () => window.__at.push(performance.now()), true); return 1;`);
      await sleep(700); await tap(); const from = Date.now(); for (const t of taps) { await sleep(Math.max(0, t - (Date.now() - from))); await tap(); }
      const [ms, gap] = await js(`const a = window.__at; return [a.at(-1) - a[0], a.at(-1) - a.at(-2)];`); if (ms < 580 || gap < 440) break;
      await open(`${siteL.origin}/preview?try=${Date.now()}`); await js(`scrollTo(0, ${Math.round(top)} - 400); return 1;`);
    }
    await sleep(150); const said = await js(`return ${card}.querySelector(".row.open .go.sv .label")?.textContent;`); await sleep(1500);
    check(await js(`return !document.querySelector(".went") && ${card}.querySelector(".row.open .row-h").dataset.id === "eight-questions";`) && said === "That tap didn't count. Tap again.", `${w} wide, taps at 0, ${taps.join(" and ")} ms: the line opens, nothing goes into the chat, and it says so (${said})`);
    await tap(); await sleep(1700); check(await js(`return !!document.querySelector(".went");`), `${w} wide: a tap once it has stood still counts`);
  }
  } finally { siteL.server.close(); }
  check(under > 0, `the button really did come up under the finger (${under} times)`);

  // The stand-in chat, which nothing links to
  await open(`${site.origin}/preview?bench`);
  const b = await js(`return { tools: ["t-phone", "t-dark", "t-reset"].every(id => document.getElementById(id)), log: !!document.querySelector("details.log"), msgs: document.querySelectorAll(".msg").length, robots: document.querySelector('meta[name="robots"]')?.content, ending: document.querySelectorAll(".yours, .bar").length };`);
  check(b.tools && b.log && b.msgs === 2 && b.robots === "noindex" && !b.ending, "/preview?bench: the stand-in chat with its tools, not for search engines");
  await type("payment-sign-in", "Signed in."); await press('[data-act="send"]'); await sleep(1500);
  const sent = await js(`return [...document.querySelectorAll(".msg.me")].map(m => m.textContent).join(" | ");`);
  check(sent.includes("Board replies (1):") && sent.includes("[payment-sign-in]"), "/preview?bench: Send shows what the card said, as before");
  }
} finally {
  if (web) await web.close();
  site?.server.close();
}
console.log(failed ? `${failed} failed` : "ok: /preview shows the card by itself, and the board moves after Send");
process.exit(failed ? 1 : 0);
