// node tools/survey-card.mjs: checks a line that carries a survey on the card in the chat, in a real browser, at a
// phone's width and at a computer's. It serves the connector from this process with its /preview stand-in chat, and
// starts a headless Edge or Chrome (tools/headless.mjs, which stops only what it started):
//  - a line with a survey page says "survey"; "Answer the survey" asks the chat app to open that page, and nothing else;
//  - its "I've answered" puts "Answers are in on the survey page for [id]." in front of the reply, and takes it off
//    again, keeping what was typed; Send sends it as part of the replies;
//  - a survey shown in the chat (survey: true) is asked for with one press, which sends exactly
//    'Show the survey for [id] "title".' as the person's message, and that line keeps "I've done this";
//  - a survey that isn't true or a claude.ai artifact link shows nothing.
import { browser, clearEarlier, connector, sleep } from "./headless.mjs";

const ROOT = new URL("../", import.meta.url), PREFIX = "bridge-survey-card-";
const SURVEY = "https://claude.ai/artifact/EFuX8J3jEHYvT2ypUZ9hTX";
const board = {
  label: "Spring market newsletter", coordinator: "the planning chat", teams: ["Design", "Writing"],
  items: [
    { id: "pick-cover", lane: "you", team: "Design", title: "Choose the cover photo", next: "Three photos from the market shoot.", survey: SURVEY, order: 1 },
    { id: "venue", lane: "you", team: "Design", title: "Pick the hall", survey: true, order: 2 },
    { id: "sly", lane: "you", team: "Design", title: "A line with a bad survey", survey: "javascript:alert(1)", order: 3 },
    { id: "lead", lane: "now", team: "Writing", title: "Draft the lead story", order: 4 }
  ]
};
const j = v => JSON.stringify(v).replace(/</g, "\\u003c");
const data = `window.PREVIEW = { name: "Bridge", before: [["me", "Where are we?"], ["ai", "Here is the board."]], toolInput: ${j(board)},
  toolResult: { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: ${j(board)} } }, reset: () => {}, onMessage: () => "" };`;

clearEarlier(PREFIX);
let site, web, failed = 0;
const check = (ok, what) => { console.log((ok ? "ok   " : "FAIL ") + what); if (!ok) failed++; };
try {
  site = await connector(ROOT, { previewData: data });
  web = await browser(PREFIX);
  const { cdp } = web;
  const js = async e => { const r = await cdp("Runtime.evaluate", { expression: `(async () => { ${e} })()`, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result.value; };
  const card = `document.querySelector("iframe").contentDocument`;
  const press = async sel => { await js(`${card}.querySelector(${JSON.stringify(sel)}).click(); return 1;`); await sleep(500); };
  const chat = () => js(`return [...document.querySelectorAll(".msg")].map(m => [m.className.replace("msg ", ""), m.textContent]);`);
  await cdp("Page.enable");
  for (const [label, W, H, touch] of [["phone, 390 wide", 390, 844, true], ["computer, 1200 wide", 1200, 800, false]]) {
    console.log("-- " + label);
    await cdp("Emulation.setDeviceMetricsOverride", { width: W, height: H, deviceScaleFactor: 1, mobile: touch });
    await cdp("Page.navigate", { url: `${site.origin}/preview?bench&survey=${Date.now()}` }); await sleep(1800);
    await js(`${card}.defaultView.localStorage.clear(); return 1;`);
    const before = (await chat()).length;

    // The first line that needs you is open: it carries a survey page
    const face = await js(`const d = ${card}, b = d.querySelector('[data-act="survey"][data-id="pick-cover"]');
      return { tag: d.querySelector('[data-tag="pick-cover"]').textContent, b: b ? b.textContent + " | " + b.nextElementSibling.textContent : "", done: d.querySelector('[data-act="done"][data-id="pick-cover"]').textContent };`);
    check(/survey/.test(face.tag) && face.b === "Answer the survey | Opens the survey page" && face.done === "I've answered", `a survey page: "${face.b}", "${face.done}"`);
    await press('[data-act="survey"][data-id="pick-cover"]');
    let c = (await chat()).slice(before);
    check(c.length === 1 && c[0][0] === "note" && c[0][1] === "The card asked to open " + SURVEY, "Answer the survey asks to open the survey page, and nothing else");

    // I've answered: in front of what is typed, and off again
    await js(`const i = ${card}.querySelector('[data-draft="pick-cover"]'); i.value = "The first one."; i.dispatchEvent(new Event("input", { bubbles: true })); return 1;`);
    await press('[data-act="done"][data-id="pick-cover"]');
    let v = await js(`const d = ${card}; return [d.querySelector('[data-draft="pick-cover"]').value, d.querySelector('[data-act="done"][data-id="pick-cover"]').getAttribute("aria-pressed")];`);
    check(v[0] === "Answers are in on the survey page for [pick-cover]. The first one." && v[1] === "true", "I've answered goes in front of the words: " + v[0]);
    await press('[data-act="done"][data-id="pick-cover"]');
    v = await js(`const d = ${card}; return [d.querySelector('[data-draft="pick-cover"]').value, d.querySelector('[data-act="done"][data-id="pick-cover"]').getAttribute("aria-pressed")];`);
    check(v[0] === "The first one." && v[1] === "false", "and comes off again, keeping them: " + v[0]);
    await press('[data-act="done"][data-id="pick-cover"]');

    // A survey shown in the chat: one press sends its fixed words
    await press('[data-act="row"][data-id="venue"]');
    const inChat = await js(`const d = ${card}, b = d.querySelector('[data-act="survey"][data-id="venue"]');
      return { tag: d.querySelector('[data-tag="venue"]').textContent, b: b ? b.textContent + " | " + b.nextElementSibling.textContent : "", done: d.querySelector('[data-act="done"][data-id="venue"]').textContent };`);
    check(/survey/.test(inChat.tag) && inChat.b === "Answer the survey | Shows it in this chat" && inChat.done === "I've done this", `a survey in the chat: "${inChat.b}", "${inChat.done}"`);
    const n0 = (await chat()).length;
    await press('[data-act="survey"][data-id="venue"]'); await sleep(400);
    c = (await chat()).slice(n0).filter(m => m[0] === "me");
    check(c.length === 1 && c[0][1] === 'Show the survey for [venue] "Pick the hall".', "one press sends exactly: " + (c[0] || [])[1]);
    const said = await js(`return ${card}.querySelector(".said").textContent;`);
    check(said === "Asked the chat to show the survey. If it is waiting in your message box, send it there.", "the card says so");

    // A survey that isn't a claude.ai artifact shows nothing
    await press('[data-act="row"][data-id="sly"]');
    const sly = await js(`const d = ${card}; return { tag: d.querySelector('[data-tag="sly"]').textContent, b: !!d.querySelector('[data-act="survey"][data-id="sly"]'), done: d.querySelector('[data-act="done"][data-id="sly"]').textContent };`);
    check(!/survey/.test(sly.tag) && !sly.b && sly.done === "I've done this", "a bad survey link shows no survey");

    // Send: the survey page's reply goes with the replies
    const n1 = (await chat()).length;
    await press('[data-act="send"]'); await sleep(400);
    c = (await chat()).slice(n1).filter(m => m[0] === "me");
    check(c.length === 1 && c[0][1] === 'Board replies (1):\n- [pick-cover] "Choose the cover photo": Answers are in on the survey page for [pick-cover]. The first one.', "Send sends it as a reply: " + JSON.stringify((c[0] || [])[1]));
  }
} finally {
  if (web) await web.close();
  site?.server.close();
}
console.log(failed ? `${failed} failed` : "ok: on the card a survey page opens, a survey in the chat is asked for, and answers go as a reply");
process.exit(failed ? 1 : 0);
