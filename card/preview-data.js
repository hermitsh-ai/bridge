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
      { name: "Planning", short: "Plan", chat: "planning" }, { name: "Design" },
      { name: "Writing", short: "Write" }, { name: "Research", short: "Res" }, { name: "Mailing", short: "Mail" }
    ],
    items: [
      { id: "pick-logo", lane: "you", team: "Design", title: "Pick a logo for the newsletter", next: "Three choices are in the design chat. Reply with the one you like.", by: "Planning", since: "10 May", due: "Fri 14 May", order: 1 },
      { id: "sign-in-mailer", lane: "you", team: "Mailing", title: "Sign in to the mailing service", next: "It needs your sign-in once before the first send.", must: "Open the mailing service from the mailing chat and sign in.", link: "https://mail.example.com/sign-in", order: 2 },
      { id: "draft-lead-story", lane: "now", team: "Writing", title: "Draft the lead story", next: "First draft by tomorrow noon.", order: 1 },
      { id: "check-dates", lane: "now", team: "Research", title: "Check the dates in the events list", next: "Two dates still to confirm.", order: 2 },
      { id: "reader-photos", lane: "now", team: "Design+Research", title: "Choose the reader photos", next: "Twelve sent in; four will fit.", order: 3 },
      { id: "layout", lane: "next", team: "Design", title: "Lay out the newsletter", next: "Once the lead story is in.", order: 1 },
      { id: "test-send", lane: "next", team: "Mailing", title: "Send a test copy to yourself", next: "After the layout.", order: 2 },
      { id: "weekly-backup", lane: "auto", team: "Planning", title: "Copy the drafts folder", next: "Every Sunday night", order: 1 },
      { id: "reader-survey", lane: "done", team: "Research", title: "Sum up the reader survey", order: 1 },
      { id: "name", lane: "done", team: "Planning", title: "Settle the newsletter's name", order: 2 }
    ]
  };
  // The same board a little later: the logo is picked, the lead story is drafted, and a proofread has started.
  const later = {
    ...board, headline: "One thing needs you.", sub: "The mailing service sign-in.", asOf: "2:15 PM",
    items: board.items.filter(it => it.id !== "name").map(it =>
      it.id === "pick-logo" ? { ...it, lane: "done", next: "You chose the second one.", due: undefined } :
      it.id === "draft-lead-story" ? { ...it, lane: "done", next: "Drafted." } : it
    ).concat({ id: "proofread", lane: "now", team: "Writing", title: "Proofread the lead story", next: "By the end of the day.", order: 4 })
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
