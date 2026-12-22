// What the stand-in chat (preview.html) sends the card: a made-up board, as Claude would have sent it. "Start again"
// shows it again a little later, so the card can mark what moved since it was last seen.
(() => {
  const board = {
    label: "Spring newsletter",
    headline: "Two things need you.",
    sub: "The logo is quick.",
    coordinator: "the planning chat",
    asOf: "10:42 AM",
    teams: [
      { name: "Planning", short: "Plan", chat: "planning" }, { name: "Design", chat: "design" },
      { name: "Maya", short: "Maya" }, { name: "Sam", short: "Sam" }, { name: "Mailing", short: "Mail", chat: "mailing" },
      { name: "Print Co", short: "Print" }
    ],
    items: [
      { id: "pick-logo", lane: "you", team: "Design", title: "Pick a logo for the newsletter", next: "Three choices are in the design chat. Reply with the one you like.", by: "Planning", since: "10 May", due: "Fri 14 May", order: 1 },
      { id: "sign-in-mailer", lane: "you", team: "Mailing", title: "Sign in to the mailing service", next: "It needs your sign-in once before the first send.", must: "Open the mailing service and sign in.", link: "https://mail.example.com/sign-in", order: 2 },
      { id: "draft-lead-story", lane: "now", team: "Maya", title: "Draft the lead story", next: "First draft by tomorrow noon.", order: 1 },
      { id: "interview", lane: "now", team: "Maya", title: "Write up the gardener interview", next: "From Saturday's recording.", order: 2 },
      { id: "check-dates", lane: "now", team: "Sam", title: "Check the dates in the events list", next: "Two dates still to confirm.", order: 3 },
      { id: "reader-photos", lane: "now", team: "Design+Sam", title: "Choose the reader photos", next: "Twelve sent in; four will fit.", order: 4 },
      { id: "garden-map", lane: "now", team: "Design", title: "Draw the map of the new paths", next: "A first sketch by Thursday.", order: 5 },
      { id: "adverts", lane: "now", team: "Planning", title: "Collect the two adverts", next: "The bakery's is in; the library's is due Friday.", order: 6 },
      { id: "recipe", lane: "now", team: "Sam", title: "Test the rhubarb recipe", next: "Photos on Sunday.", order: 7 },
      { id: "cafe-copies", lane: "now", team: "Planning", title: "Ask the café to stock copies", next: "They said yes last spring.", order: 8 },
      { id: "layout", lane: "next", team: "Design", title: "Lay out the newsletter", next: "Once the lead story is in.", order: 1 },
      { id: "proofread", lane: "next", team: "Maya", title: "Proofread the whole issue", next: "After the layout.", order: 2 },
      { id: "test-send", lane: "next", team: "Mailing", title: "Send a test copy to yourself", next: "After the proofread.", order: 3 },
      { id: "print-run", lane: "next", team: "Print Co", title: "Print 300 copies for the library", next: "Once the layout is signed off.", order: 4 },
      { id: "weekly-backup", lane: "auto", team: "Planning", title: "Copy the drafts folder", next: "Every Sunday night", order: 1 },
      { id: "reminder", lane: "auto", team: "Mailing", title: "Remind subscribers the day before", next: "The day before the send", order: 2 },
      { id: "book-printer", lane: "done", team: "Print Co", title: "Book the printer", order: 1 },
      { id: "sections", lane: "done", team: "Planning", title: "Plan the sections", order: 2 },
      { id: "name", lane: "done", team: "Planning", title: "Pick a name", order: 3 }
    ]
  };
  // The same board a little later: the logo is picked, the lead story is drafted, and a proofread has started.
  const later = {
    ...board, headline: "One thing needs you.", sub: "The mailing service sign-in.", asOf: "2:15 PM",
    items: board.items.filter(it => it.id !== "name").map(it =>
      it.id === "pick-logo" ? { ...it, lane: "done", next: "You chose the second one.", due: undefined } :
      it.id === "draft-lead-story" ? { ...it, lane: "done", next: "Drafted." } : it
    ).concat({ id: "proofread-lead", lane: "now", team: "Maya", title: "Proofread the lead story", next: "By the end of the day.", order: 7 })
  };
  let shown = 0;
  window.PREVIEW = {
    name: "Bridge",
    // What the person asked and what Claude said before the card, matching the board shown
    get before() {
      return shown % 2
        ? [["me", "Where are we on the newsletter now?"], ["ai", "One thing is still waiting on you: the mailing service sign-in."]]
        : [["me", "Where are we on the newsletter?"], ["ai", "Two things are waiting on you; everything else is moving."]];
    },
    get toolInput() { return shown % 2 ? later : board; },
    get toolResult() { const b = shown % 2 ? later : board; return { content: [{ type: "text", text: "The card is showing the board." }], structuredContent: { board: b } }; },
    reset: () => { shown++; },
    onMessage: text => "(Claude would now handle each reply, update the board, and show it again if something changed for you.)"
  };
})();
