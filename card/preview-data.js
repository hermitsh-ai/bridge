// What the stand-in chat (preview.html) sends the card: a made-up board. One person is launching a booking site, and one Claude chat runs twelve agents on it.
// It is the same made-up launch as in Answers Are In's sample, with the same facts: the line "Answer eight questions" is that sample's card. The
// board is a fresh Claude's, made from the chat in tools/launch-board-runs.md and kept word for word (tools/launch-board.json; server/test.mjs
// compares the two). Its dates are weekdays, so none of it goes out of date.
(() => {
  const board = {
    label: "New booking site",
    headline: "Your sign-in at the payment company is due tomorrow",
    sub: "and the launch date can't be set until you've answered Release's questions.",
    asOf: "8:10 AM",
    teams: ["Release", "Code", "Design", "Pricing", "Testing", "Support", "Help pages", "Launch email", "Billing", "Research", "German", "Photos", "Nina", "Claude"],
    items: [
      { id: "payment-sign-in", lane: "you", title: "Sign in at the payment company", team: "Billing", must: "Sign in once at https://pay.example.com/sign-in.", next: "Sign in once, by tomorrow. Billing then finishes the account.", due: "tomorrow", link: "https://pay.example.com/sign-in" },
      { id: "eight-questions", lane: "you", title: "Answer eight questions from four agents", team: "Release+Code+Design+Pricing", next: "Two each from Release, Code, Design and Pricing, all on one card in this chat. Release can't set the launch date and Code can't move the old bookings until you've answered theirs.", survey: true },
      { id: "cancel-cutoff", lane: "you", title: "How late can people cancel for free?", team: "Help pages", next: "Choose how late people can cancel without paying: 24 hours before, 2 hours before, or any time. 24 hours is what most similar sites do, and what Help pages would go with. It's needed by Thursday, for the page after next.", due: "Thursday", choices: [{t: "24 hours before", pick: 1},{t: "2 hours before"},{t: "Any time"}] },
      { id: "double-booking-emails", lane: "you", title: "Read two emails about a double booking", team: "Support", by: "two customers", next: "Two customers wrote to you by name about a double booking last month. Read both emails yourself, then say what to offer them." },
      { id: "code-pay-button", lane: "now", title: "Fix the pay button on older iPhones", team: "Code", next: "One of the last three tickets: 41 of 44 are closed." },
      { id: "code-reminder-time-zone", lane: "now", title: "Fix the time zone on reminder emails", team: "Code", next: "They go out in the wrong time zone. One of the last three tickets." },
      { id: "code-back-arrow", lane: "now", title: "Fix the calendar's back arrow", team: "Code", next: "One of the last three tickets." },
      { id: "design-empty-screens", lane: "now", title: "Draw the empty screens", team: "Design", next: "What people see before their first booking." },
      { id: "pricing-check-prices", lane: "now", title: "Check every price against the price list", team: "Pricing", next: "Four on the site don't match so far. Pricing is fixing those as it goes." },
      { id: "testing-browsers", lane: "now", title: "Book a room in nine browsers", team: "Testing", next: "Seven of the nine pass." },
      { id: "testing-screen-reader", lane: "now", title: "Go through the site with a screen reader", team: "Testing", next: "The calendar is the weak spot so far." },
      { id: "support-sort-old", lane: "now", title: "Sort 1,300 old support emails", team: "Support", next: "Sorted by what they ask. 90 are left." },
      { id: "support-common-answers", lane: "now", title: "Draft answers to 20 common questions", team: "Support", next: "Eleven of the twenty are drafted." },
      { id: "help-page-six", lane: "now", title: "Write the sixth help page", team: "Help pages", next: "Five of nine are written." },
      { id: "email-two-versions", lane: "now", title: "Write two versions of the launch email", team: "Launch email", next: "The three launch posts come after it." },
      { id: "billing-match-payments", lane: "now", title: "Match last month's payments to bookings", team: "Billing" },
      { id: "research-no-shows", lane: "now", title: "Read how three rivals handle no-shows", team: "Research", next: "What rival sites charge for late changes comes after it." },
      { id: "german-help-pages", lane: "now", title: "Put the help pages into German", team: "German", next: "The booking pages are already in German." },
      { id: "photos-cut-out", lane: "now", title: "Cut out and resize 240 room pictures", team: "Photos", next: "180 are done." },
      { id: "old-web-addresses", lane: "now", title: "List every old web address", team: "Claude", next: "612 so far, each with where it should go now." },
      { id: "release-launch-date", lane: "wait", title: "Set the launch date", team: "Release", waitingOn: "your answers to Release's two questions", next: "Release sets the date once you've answered." },
      { id: "code-move-bookings", lane: "wait", title: "Move the old bookings", team: "Code", waitingOn: "your answers to Code's two questions", next: "Code starts once you've answered." },
      { id: "release-point-address", lane: "wait", title: "Point the web address at the new site", team: "Release", waitingOn: "the launch date", next: "Release does it at six that morning." },
      { id: "billing-card-payments", lane: "wait", title: "Switch on card payments", team: "Billing", waitingOn: "the bank's yes, by Wednesday", next: "They can't be switched on before the bank says yes." },
      { id: "nina-front-desk", lane: "wait", title: "Photograph the new front desk", team: "Nina", waitingOn: "Friday", next: "Nina takes these pictures herself." },
      { id: "german-jonas-reads", lane: "wait", title: "Jonas reads everything in German", team: "German", waitingOn: "Jonas, back on Tuesday", next: "He reads it all once he's back. German's report says Tuesday, but not whether that means today." },
      { id: "testing-many-people", lane: "next", title: "See how many people at once it can take", team: "Testing", next: "Testing starts this after the nine browsers." },
      { id: "help-last-pages", lane: "next", title: "Write the last three help pages", team: "Help pages", next: "They follow the sixth page. The second of them needs your answer on cancelling, by Thursday." },
      { id: "email-launch-posts", lane: "next", title: "Write the three launch posts", team: "Launch email", next: "They come after the launch email." },
      { id: "research-late-changes", lane: "next", title: "Read what rivals charge for late changes", team: "Research", next: "Research starts this after the no-shows." },
      { id: "photos-describe", lane: "next", title: "Describe each room picture in words", team: "Photos", next: "For people who can't see them. Photos starts this once all 240 are cut out and resized." },
      { id: "release-nightly-backup", lane: "auto", title: "Back up the new site every night at two", team: "Release" },
      { id: "release-old-site-check", lane: "auto", title: "Check the old site takes bookings, hourly", team: "Release" },
      { id: "code-error-watch", lane: "auto", title: "Look for errors every ten minutes", team: "Code", next: "A watcher does this on the test copy." },
      { id: "support-sort-new", lane: "auto", title: "Sort new support emails every hour", team: "Support" },
      { id: "help-broken-links", lane: "auto", title: "Look for broken links every Sunday", team: "Help pages" },
      { id: "pricing-weekly-compare", lane: "auto", title: "Compare five similar tools every Monday", team: "Pricing" },
      { id: "release-test-copy", lane: "done", title: "Test copy is up", team: "Release" },
      { id: "release-checklist", lane: "done", title: "Release checklist drafted", team: "Release" },
      { id: "release-rollback", lane: "done", title: "Rollback tried on the test copy", team: "Release", next: "Run through once, in under two minutes." },
      { id: "release-key-list", lane: "done", title: "List of everyone who has a key", team: "Release" },
      { id: "code-email-sign-in", lane: "done", title: "Sign-in with email", team: "Code" },
      { id: "code-booking-form", lane: "done", title: "Booking form", team: "Code" },
      { id: "code-waiting-list", lane: "done", title: "Waiting list", team: "Code" },
      { id: "code-gift-vouchers", lane: "done", title: "Gift vouchers", team: "Code" },
      { id: "code-repeat-bookings", lane: "done", title: "Repeat bookings", team: "Code" },
      { id: "design-home-pages", lane: "done", title: "Both home pages finished and tried out", team: "Design" },
      { id: "design-small-logo", lane: "done", title: "Logo at small sizes", team: "Design" },
      { id: "design-colours", lane: "done", title: "Colours", team: "Design" },
      { id: "design-booking-page", lane: "done", title: "Booking page design", team: "Design" },
      { id: "design-confirmation-page", lane: "done", title: "Confirmation page design", team: "Design" },
      { id: "pricing-comparison", lane: "done", title: "Comparison of five similar tools", team: "Pricing" },
      { id: "pricing-plan-names", lane: "done", title: "Names for the three plans", team: "Pricing" },
      { id: "testing-sign-up", lane: "done", title: "Sign-up test", team: "Testing" },
      { id: "testing-refund", lane: "done", title: "Refund test", team: "Testing" },
      { id: "testing-forms", lane: "done", title: "Test of all the forms", team: "Testing" },
      { id: "support-password-replies", lane: "done", title: "Canned replies for a lost password", team: "Support" },
      { id: "support-holiday-message", lane: "done", title: "Holiday message", team: "Support" },
      { id: "help-refunds-page", lane: "done", title: "Help page on refunds", team: "Help pages" },
      { id: "help-changing-page", lane: "done", title: "Help page on changing a booking", team: "Help pages" },
      { id: "email-list-cleaned", lane: "done", title: "Mailing list cleaned", team: "Launch email", next: "Down from 5,200 to 4,860 after taking out the addresses that bounce." },
      { id: "email-sender-address", lane: "done", title: "Sender's address set up", team: "Launch email" },
      { id: "billing-tax", lane: "done", title: "Tax for five countries", team: "Billing" },
      { id: "billing-invoice-layout", lane: "done", title: "Invoice layout", team: "Billing" },
      { id: "billing-test-refund", lane: "done", title: "A test refund", team: "Billing" },
      { id: "research-reviews", lane: "done", title: "What customers praised last year", team: "Research", next: "From last year's reviews." },
      { id: "research-unvisited-pages", lane: "done", title: "Which pages nobody visits", team: "Research" },
      { id: "german-menu", lane: "done", title: "Menu in German", team: "German" },
      { id: "german-emails", lane: "done", title: "Emails in German", team: "German" },
      { id: "german-booking-pages", lane: "done", title: "Booking pages in German", team: "German" },
      { id: "photos-missing-found", lane: "done", title: "Missing pictures found", team: "Photos" },
      { id: "photos-one-folder", lane: "done", title: "One folder for all the pictures", team: "Photos" }
    ]
  };
  // What /preview shows after Send: the board again, as Claude would show it. The message is read by each line's id, as the card writes it
  // ("- [id] "title": reply", or "- New: ..." for the box at the foot); a line the board doesn't hold is part of the reply before it. A line that
  // needed you and got a reply is done, first in Done, with what you said, and what waited on it is being worked on. A reply on any other line stays
  // with it; something asked at the foot becomes a line Claude is on. The first time, the agents have moved on too. The headline counts what
  // still needs you. All of it is written beforehand: no Claude is asked, and nothing goes anywhere.
  const COUNT = ["Nothing needs you.", "One thing needs you.", "Two things need you.", "Three things need you.", "Four things need you."];
  const FIRST = { "payment-sign-in": "The payment company's sign-in comes first.", "eight-questions": "The launch date waits on two of your answers.", "cancel-cutoff": "How late people can cancel is due Thursday.", "double-booking-emails": "Two customers are waiting to hear from you." };
  // What can start once a line that needed you is answered: a line that waited on it, or a new one
  const THEN = {
    "eight-questions": [{ id: "code-move-bookings", next: "Code has your answers and has started." }, { id: "release-launch-date", next: "Release is working out the earliest safe date." }],
    "cancel-cutoff": [{ id: "help-last-pages", next: "Your answer on cancelling is in the second of them." }],
    "double-booking-emails": [{ id: "write-to-customers", team: "Support", title: "Write back to the two customers", next: "Drafts first. Nothing is sent until you say yes in the chat." }]
  };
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
    let items = cur.items.map((it, i) => ({ ...it, order: typeof it.order === "number" ? it.order : i + 1 }));
    const by = id => items.find(it => it.id === id), low = lane => Math.min(0, ...items.filter(it => it.lane === lane).map(it => it.order)) - 1;
    const now = (it, more) => { it.order = low("now"); it.lane = "now"; delete it.waitingOn; Object.assign(it, more); };
    if (n === 1) { const p = by("photos-cut-out"), d = by("photos-describe"); if (p && p.lane === "now") { p.order = low("done"); Object.assign(p, { lane: "done", next: "All 240 are cut out and resized." }); } if (d && d.lane === "next") now(d, { next: "Photos has started on them." }); }
    for (const r of repliesOf(cur, text)) {
      // A question gets an answer in the chat, not a line on the board; the page says so
      if (r.id === null && /\?\s*$/.test(r.text)) continue;
      if (r.id === null) { items.push({ id: `asked-${n}-${items.length}`, lane: "now", team: "Claude", title: r.text.slice(0, 120), next: "Claude has it.", order: low("now") }); continue; }
      const it = by(r.id), chose = /^Chose ("(?:[^"\\]|\\.)*")\.(?: Note: ([\s\S]*))?$/.exec(r.text);
      if (!it) continue;
      it.next = chose ? `You chose: ${JSON.parse(chose[1])}.${chose[2] ? ` You added: ${chose[2]}` : ""}` : "You: " + r.text;
      if (it.lane !== "you") continue;
      it.order = low("done"); it.lane = "done"; for (const k of ["due", "must", "link", "choices", "survey"]) delete it[k];
      for (const t of THEN[r.id] || []) { const w = by(t.id); if (w) { if (w.lane !== "done") now(w, { next: t.next }); } else items.push({ ...t, lane: "now", order: low("now") }); }
    }
    const left = items.filter(it => it.lane === "you").sort((a, b) => a.order - b.order), at = 11 * 60 + 40 + 25 * (n - 1);
    return { ...cur, items, headline: COUNT[left.length] || `${left.length} things need you.`, sub: left.length ? FIRST[left[0].id] || "" : "The rest is in hand.",
      asOf: `${(Math.floor(at / 60) + 11) % 12 + 1}:${String(at % 60).padStart(2, "0")} ${at >= 720 ? "PM" : "AM"}` };
  }
  // The same board a little later, for the stand-in chat: the person has signed in and answered the eight questions
  const later = afterSend(board, 'Board replies (2):\n- [payment-sign-in] "": Done.\n- [eight-questions] "": Done.', 1);
  let shown = 0;
  window.PREVIEW = {
    name: "Bridge",
    board, afterSend,
    // What the person asked, and what Claude said under the card, in the fresh Claude's own words for the first
    get before() { return [["me", shown % 2 ? "Show me the board again." : "Show me the board: everything you and your agents are on, with what needs me first."]]; },
    get after() { return shown % 2 ? "Two things are still waiting on you. How late people can cancel is due Thursday." : "The eight questions are ready: press \"Answer the survey\" on that line and I'll put them all on one card here."; },
    get toolInput() { return shown % 2 ? later : board; },
    get toolResult() { const b = shown % 2 ? later : board; return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: b } }; },
    reset: () => { shown++; },
    onMessage: text => "(Claude would now handle each reply, update the board, and show it again if something changed for you.)"
  };
})();
