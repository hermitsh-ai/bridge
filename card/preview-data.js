// What the stand-in chat (preview.html) sends the card: a made-up board, as Claude would have sent it. "Start again"
// shows it again a little later, so the card can mark what moved since it was last seen. It is a whole season's work
// on a neighbourhood newsletter, as full as a board in daily use: a dozen people, places and Claude chats, four lines that need you,
// fifteen in hand, four waiting on something, four queued, and thirty done. Its dates are weekdays, so none of it goes out of date.
(() => {
  const t = (id, lane, team, title, next, order, more = {}) => ({ id, lane, team, title, ...(next ? { next } : {}), order, ...more });
  const board = {
    label: "Spring newsletter",
    headline: "Four things need you.",
    sub: "Picking the logo takes a minute.",
    coordinator: "the planning chat",
    asOf: "10:42 AM",
    teams: [
      { name: "Planning chat", chat: "planning" }, { name: "Design chat", chat: "design" },
      { name: "Mailing chat", chat: "mailing" },
      { name: "Maya" }, { name: "Sam" }, { name: "Priya" }, { name: "Tom" }, { name: "Lena" }, { name: "Omar" },
      { name: "Printer" }, { name: "Café" }, { name: "Library" }
    ],
    items: [
      t("pick-logo", "you", "Design chat", "Pick a logo for the newsletter", "Three choices are in the design chat. Reply with the one you like.", 1, { by: "Maya", since: "Monday", due: "Friday" }),
      t("sign-in-mailer", "you", "Mailing chat", "Sign in to the mail service", "It needs your sign-in once before the first send.", 2, { must: "Open the mail service and sign in.", link: "https://mail.example.com/sign-in" }),
      t("cover-paper", "you", "Printer", "Choose the paper for the cover", "Matt or gloss: both samples are at the library desk.", 3, { due: "Thursday" }),
      t("cafe-offer", "you", "Omar", "Say whether the café's back-page offer can run in this issue", "They would like the back page; the bakery had it last time.", 4),
      t("draft-lead-story", "now", "Maya", "Draft the lead story", "First draft by tomorrow noon.", 1),
      t("interview", "now", "Maya", "Write up the gardener interview from Saturday's recording", "Half done.", 2),
      t("check-dates", "now", "Sam", "Check the dates in the events list", "Two dates still to confirm.", 3),
      t("reader-photos", "now", "Lena+Sam", "Choose the reader photos", "Twelve sent in; four will fit.", 4),
      t("garden-map", "now", "Design chat", "Draw the map of the new paths through the park", "A first sketch by Thursday.", 5),
      t("adverts", "now", "Omar", "Collect the two adverts", "The bakery's is in; the library's is due Friday.", 6),
      t("recipe", "now", "Sam", "Test the rhubarb recipe before it goes in", "Photos on Sunday.", 7),
      t("cafe-copies", "now", "Café", "Keep copies of the last issue by the till", "Until the new one is out.", 8),
      t("reading-list", "now", "Library", "Write the summer reading list for the children's corner", "Ten books, a line each.", 9),
      t("welcome", "now", "Priya", "Write the welcome note for new neighbours", "Short, with the meeting days.", 10),
      t("links", "now", "Tom", "Fix the broken links on last issue's web page", "Three left.", 12),
      t("subscribers", "now", "Mailing chat", "Add the new names from the sign-up sheet", "Twenty-two so far.", 13),
      t("resize", "now", "Lena", "Resize the photos for print and for the email", "At the printer's sizes.", 14),
      t("letters", "now", "Priya", "Pick two letters for the readers' corner", "Five came in.", 15),
      t("hours", "now", "Priya", "Check the surgery's new opening hours", "Their sign and their website disagree.", 17),
      t("sports-day", "wait", "Tom", "Put in the sports day results", "They go on page four.", 1, { waitingOn: "the school, who promised them by Wednesday" }),
      t("planting-tip", "wait", "Maya", "Add a planting tip from the garden club", "A short box beside the interview.", 2, { waitingOn: "the garden club, who meet on Tuesday" }),
      t("print-run", "wait", "Printer", "Print 300 copies for the library", "Tom delivers them the same day.", 3, { waitingOn: "the printer's next free day, Monday" }),
      t("advert-terms", "wait", "Omar", "Send advertisers the terms for the summer issue", "The back page goes to whoever has it.", 4, { waitingOn: "the café's offer being settled" }),
      t("layout", "next", "Design chat", "Lay out the newsletter", "Once the lead story is in.", 1),
      t("proofread", "next", "Priya", "Proofread the whole issue", "After the layout.", 2),
      t("test-send", "next", "Mailing chat", "Send a test copy to yourself", "After the proofread.", 3),
      t("deliver", "next", "Tom", "Deliver copies to the café, the library and the surgery", "The day they are printed.", 4),
      t("weekly-backup", "auto", "Planning chat", "Copy the drafts folder", "Every Sunday night", 1),
      t("reminder", "auto", "Mailing chat", "Remind subscribers the day before", "The day before the send", 2),
      t("photo-backup", "auto", "Lena", "Back up the photo library", "Every night", 3),
      t("events-web", "auto", "Tom", "Post the events list to the website", "Whenever it changes", 4),
      t("signup-export", "auto", "Mailing chat", "Export the sign-up sheet", "Every Friday", 5),
      t("advert-renewals", "auto", "Omar", "Remind advertisers a month before renewal", "On the first of the month", 6),
      ...[
        ["book-printer", "Printer", "Book the printer"], ["sections", "Planning chat", "Plan the sections"], ["name", "Planning chat", "Pick a name"],
        ["page-count", "Planning chat", "Agree the page count"], ["copy-deadline", "Planning chat", "Set the deadline for copy"],
        ["contributors", "Mailing chat", "Email last issue's contributors"], ["feedback", "Planning chat", "Collect feedback on the winter issue"],
        ["paper-size", "Printer", "Choose the paper size"], ["photographer", "Lena", "Find a photographer for the fair"],
        ["masthead", "Design chat", "Order the new masthead font"], ["signup-form", "Mailing chat", "Update the sign-up form"],
        ["thank-volunteers", "Priya", "Thank the volunteers from the winter issue"], ["park-plans", "Sam", "Ask the council for the park plans"],
        ["library-copies", "Library", "Confirm the library will take copies"], ["drafts-folder", "Planning chat", "Set up the shared drafts folder"],
        ["advert-prices", "Omar", "Agree the advert prices"], ["style-notes", "Priya", "Write the style notes for contributors"],
        ["gardener-photos", "Lena", "Collect the gardener's photos"], ["book-interview", "Maya", "Book the interview with the gardener"],
        ["spelling", "Priya", "Check last issue's spelling list"], ["signup-sheet", "Mailing chat", "Make the sign-up sheet"],
        ["recipe-ask", "Sam", "Ask Sam to test the recipe"], ["photo-theme", "Lena", "Choose the reader photo theme"],
        ["call-letters", "Priya", "Send the call for letters"], ["round", "Tom", "Plan the delivery round"],
        ["second-proof", "Planning chat", "Find a second proofreader"], ["email-footer", "Mailing chat", "Fix the email footer"],
        ["archive", "Tom", "Archive the winter issue"], ["returns", "Café", "Count last issue's returns"], ["school-news", "Tom", "Ask the school for news"]
      ].map(([id, team, title], i) => t(id, "done", team, title, "", i + 1))
    ]
  };
  // The same board a little later: the logo is picked, the lead story is drafted, and a proofread has started.
  const later = {
    ...board, headline: "Three things need you.", sub: "The mail service sign-in comes first.", asOf: "2:15 PM",
    items: board.items.filter(it => it.id !== "name").map(it =>
      it.id === "pick-logo" ? { ...it, lane: "done", next: "You chose the second one.", due: undefined } :
      it.id === "draft-lead-story" ? { ...it, lane: "done", next: "Drafted." } : it
    ).concat({ id: "proofread-lead", lane: "now", team: "Maya", title: "Proofread the lead story", next: "By the end of the day.", order: 0 })
  };
  // What /preview shows after Send: the board again, as Claude would show it. The message is read by each line's id, as
  // the card writes it ("- [id] "title": reply", or "- New: ..." for the box at the foot); a line the board doesn't hold
  // is part of the reply before it. A line that needed you and got a reply is done, first in Done, with what you said; a
  // reply on any other line stays with it; something asked at the foot becomes a line the planning chat is on. The first
  // time, the others have moved on too, as in the later board. The headline counts what still needs you.
  const COUNT = ["Nothing needs you.", "One thing needs you.", "Two things need you.", "Three things need you.", "Four things need you."];
  const FIRST = { "pick-logo": "Picking the logo takes a minute.", "sign-in-mailer": "The mail service sign-in comes first.", "cover-paper": "The cover paper is due Thursday.", "cafe-offer": "Answering the café takes a minute." };
  function repliesOf(b, text) {
    const out = [];
    for (const line of String(text).split("\n").slice(1)) {
      const m = /^- \[([^\]\n]*)\] "(?:[^"\\]|\\.)*": ([\s\S]*)$/.exec(line), asked = /^- New: ([\s\S]*)$/.exec(line);
      if (m && b.items.some(it => it.id === m[1])) out.push({ id: m[1], text: m[2] });
      else if (asked) out.push({ id: null, text: asked[1] });
      else if (out.length) out[out.length - 1].text += "\n" + line;
    }
    return out;
  }
  function afterSend(cur, text, n) {
    let items = cur.items.map(it => ({ ...it }));
    if (n === 1) items = items.filter(it => it.id !== "name").map(it => it.id === "draft-lead-story" ? { ...it, lane: "done", next: "Drafted." } : it)
      .concat({ id: "proofread-lead", lane: "now", team: "Maya", title: "Proofread the lead story", next: "By the end of the day.", order: 0 });
    let first = Math.min(0, ...items.filter(it => it.lane === "done").map(it => it.order)), top = Math.min(0, ...items.filter(it => it.lane === "now").map(it => it.order));
    for (const r of repliesOf(cur, text)) {
      // A question gets an answer in the chat, not a line on the board; the page says so
      if (r.id === null && /\?\s*$/.test(r.text)) continue;
      if (r.id === null) { items.push({ id: `asked-${n}-${items.length}`, lane: "now", team: "Planning chat", title: r.text.slice(0, 120), next: "The planning chat has it.", order: --top }); continue; }
      const it = items.find(x => x.id === r.id);
      if (!it) continue;
      it.next = "You: " + r.text;
      if (it.lane === "you") { it.lane = "done"; it.order = --first; delete it.due; delete it.must; delete it.link; }
    }
    const left = items.filter(it => it.lane === "you").sort((a, b) => a.order - b.order), at = 14 * 60 + 15 + 25 * (n - 1);
    return { ...cur, items, headline: COUNT[left.length] || `${left.length} things need you.`, sub: left.length ? FIRST[left[0].id] || "" : "The rest is in hand.",
      asOf: `${(Math.floor(at / 60) + 11) % 12 + 1}:${String(at % 60).padStart(2, "0")} ${at >= 720 ? "PM" : "AM"}` };
  }
  let shown = 0;
  window.PREVIEW = {
    name: "Bridge",
    board, afterSend,
    // What the person asked and what Claude said before the card, matching the board shown
    get before() {
      return shown % 2
        ? [["me", "Where are we on the newsletter now?"], ["ai", "Three things are still waiting on you, the mail service sign-in first."]]
        : [["me", "Where are we on the newsletter?"], ["ai", "Four things are waiting on you. Picking the logo takes a minute."]];
    },
    get toolInput() { return shown % 2 ? later : board; },
    get toolResult() { const b = shown % 2 ? later : board; return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: b } }; },
    reset: () => { shown++; },
    onMessage: text => "(Claude would now handle each reply, update the board, and show it again if something changed for you.)"
  };
})();
