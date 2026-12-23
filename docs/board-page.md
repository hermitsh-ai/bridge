# The board page: a board that lasts between chats

[Back to the README](../README.md)

The plugin's board page keeps the board and your replies in your own claude.ai account.

A Claude skill that keeps one live status board for any project. The name is the bridge of a ship: the one place
from which you can see who is on what.

Every piece of work is one line in one of six lanes: what needs you, what is being worked on now, what is waiting on
something, what is queued, what runs on its own, and what is done. Claude keeps it current whenever you are working with it. Each line opens for detail and has
a box to reply; one button sends every reply you've typed to Claude, which is told to act on them and update the board.

It suits work spread across several people, teams or Claude chats, where the question is always the same: what is
waiting on me, and who is on the rest?

The board is a private claude.ai artifact. Only you can open it unless you choose to share it. The plugin also adds
the Bridge connector, so the same board can appear as a card inside the chat.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/board-6-dark.png">
  <img src="img/board-6-light.png" alt="Bridge's board page for a made-up launch of a booking site. Four lines need you, each with a tick to say it's done, and the second is open: how late can people cancel for free, with three answers and Claude's pick marked. The other lanes are closed, each with its count: sixteen being worked on, six waiting, five queued, six that run on their own and thirty-five done. Since you last looked: 2 new, 2 moved." width="100%">
</picture>

Bridge's board page, from its plugin. Made-up content.

## In short

1. Add the plugin to Claude (see Install). It needs the claude.ai artifacts connector, which is the connector that
   lets Claude make and keep pages on claude.ai. Connect it in Claude: in a browser, open https://claude.ai/customize/connectors;
   in the desktop app, choose Customize, then Connectors.
2. Say "set up a Bridge board for this project".
3. Open the link whenever you want to know where things stand. Reply on any line and press "Send all".

## What you get

- **Needs you**, first and in red: what is waiting on you, and exactly what to do about each.
- **Working now**, **Waiting on**, **Queued**, **Runs on its own** and **Done**, one short line each, with who is on it.
  A line that is waiting says on what (a date, someone outside, or you later) without being opened.
- A line that is one decision can show its answers, up to four, with Claude's pick marked. Mark one, add a note if you like, and
  it goes with "Send all", like any reply.
- A line with a lot of questions can carry a survey: "Answer the survey" opens it over the board, or in
  its own tab where the page can't embed. Once you send your answers there, the line's tick is set for you; in its own
  tab, tick it yourself. Send all then tells Claude to read them. Over the board, "Back to the board" or the × above
  the survey closes it.
- A tick beside every line that isn't finished, to say you did it without typing or opening the line.
- A reply box on every line, and one at the top for anything new. Replies, ticks and marked answers are drafts until
  you press "Send all".
- One lane open at a time, and one line: opening one closes the other. The page opens on the line that needs you
  first.
- A line that needs you, is being worked on or is waiting, and hasn't changed for more than a day, says so:
  "no change since Monday". "Last change", at the top, says when the board last moved.
- The busiest names in a row, those with something waiting on you first. Press one to see only its lines, and again for everyone. "All" lists every name, with those that have nothing open last.
- Light and dark, phone and computer.

Nothing in the page names a person, a team or a project. All of that comes from the board's data, so one page serves
any board.

## Requirements

- **The claude.ai artifacts connector.** The skill uses its tools `publish_files`, `read_declaration`,
  `declare_capabilities`, `db_list` and `db_write` to publish the page, give it a database and keep it current.
- **A way to write and copy files**, to put the page in a folder before publishing it.

Claude Code with the claude.ai artifacts connector connected has both. Where either is missing, Claude tells you the
board page can't run in that session and gives you the same board as text in the chat.

The skill runs no program and installs nothing: it is instructions for Claude and one web page. The plugin also adds hermitsh's Bridge connector, described below. (`card/` and `server/` in this repository are that connector's source, and are left out of the plugin's zip.)

## Install

If you found this plugin in Claude's plugin directory, add it from there: on the plugins page in claude.ai, or with
`/plugin` in Claude Code.

From GitHub, in Claude Code: `/plugin marketplace add hermitsh-ai/bridge`, then `/plugin install hermitsh-bridge@hermitsh-bridge`.
Its marketplace used to be called `hermitsh`. If you added Bridge under that name, remove it first with
`/plugin marketplace remove hermitsh`, then add it again as above. That removes every plugin installed from `hermitsh`.
If Answers Are In's was one of them, add it again from
[its page](https://github.com/hermitsh-ai/answers-are-in/blob/main/docs/survey-page.md). Your board stays in your
claude.ai account. If you have only Answers Are In under that name, leave it: the two no longer clash.

Added it from GitHub? To get a newer version later, in a terminal: `claude plugin marketplace update hermitsh-bridge`, then
`claude plugin update hermitsh-bridge@hermitsh-bridge`. It loads in your next session. Claude Code only does this by itself
if auto-update is on for this marketplace.

The plugin is the `plugin/` folder: its manifest, the skill, its own README and licence, and `.mcp.json`, which adds
the Bridge connector so the card works in an ordinary chat.

For installing from a copy of this repository, see [For developers](developers.md).

## Use

Ask for it, or type `/hermitsh-bridge:board` in Claude Code. Three things to try:

- "Set up a Bridge board for the newsletter project."
- "Where are we?" (in a chat that keeps a board)
- "Check the board." (after you've sent replies from it)

1. Claude gathers the lines from the work in hand, publishes the page as a private artifact, and gives you the link.
2. You open it whenever you want to know where things stand.
3. You type replies on the lines that need you and press "Send all". The page saves them and leaves a comment for
   Claude, which wakes the chat that keeps the board (the first time, claude.ai asks you to allow this). Claude
   handles each one, answers under your words, and moves the lines. If the chat doesn't stir, say "check the board"
   in it.

Claude is told never to invent lines, and to fill "Needs you" only from the place the step really sits, read at that moment.

**A reply from the board can change the board, but it isn't approval for anything outside it.** Claude may move, edit
or finish lines because of a reply, but for anything beyond the board (sending, spending, publishing, deleting,
signing) it is told to ask for a yes in the chat.

### Several chats, one board

One chat keeps the board (the coordinator). Other Claude chats on the same claude.ai account, each doing one team's
work, can report in: they find the board by its title and write their own team's lines. The skill tells them how, and
to leave the headline, other teams' lines and your replies to the coordinator.

To add one, ask the chat that keeps the board: "Write me the message that puts another chat on this board." Paste it into the other
chat. That chat puts its work on the board, and is told to keep its own lines true from then on: when it starts something, when it
finishes, and before it stops to wait for you.

- The other chat needs this plugin and the claude.ai artifacts connector too.
- Claude may ask you before it writes to the board, depending on your permissions in that chat.
- The board shows what each chat writes on it. It doesn't watch your chats: one that stops without writing, such as at a
  permission question or after an error, doesn't show as waiting.
- Replies you send from the board go to the chat that keeps it, not to the others. So when another chat needs you, its line says
  to answer in that chat.

## The card in the chat

`card/` and `server/` are a small connector that shows the board as a card inside the conversation: what needs you
first, the other lanes folded, a reply line on each thing that needs you with a one-tap "I've done this", and full screen
for the whole board. A line can carry a due date and a link to where its step sits, shown by its host. When the same
board is shown again, the card marks what is new or has moved since you last saw it; it keeps only each line's id and
lane in your browser to do that. What you send from the card goes into the chat as your own message.

The card shows the board as it stood when Claude showed it. The page is the live one.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="img/since-6-dark.png">
  <img src="img/since-6-light.png" alt="The card shown again later, after the sign-in and the eight questions. Two things need you now, and how late people can cancel comes first, open, with its three answers. Above them, what has moved since you last saw it." width="100%">
</picture>

What passes through the connector, and what hermitsh can see: [What it keeps](what-it-keeps.md).

## The data

The page reads three things from its own database: `meta/board` (the title, the teams, the headline), `items` (one
document per line) and `inbox` (one document per reply you send). Claude writes the first two; you never have to.
[`plugin/skills/board/fields.md`](../plugin/skills/board/fields.md) lists every field, and `plugin/skills/board/seed.json` holds made-up
teams and lines in that shape.

## The lanes

| Lane | Shows |
|---|---|
| Needs you | What is waiting on you. Shown first, in red. |
| Working now | What someone is doing right now |
| Waiting on | What can't start until something happens: a date, someone outside, or you later. Each line says which. |
| Queued | What starts by itself when its turn comes |
| Runs on its own | Things on a timer. Closed at first. |
| Done | What was finished, newest first. Closed at first. |

A line can also carry a step only you can take, somewhere the board can't reach: a button in another chat, a sign-in,
a signature. It shows as "Only you, in the ___ chat:" with an "in chat" flag.

A board page made before the Waiting on lane keeps working. To bring it up to date, ask Claude to "bring my Bridge
board page up to date". It keeps the same link, its lines and your replies, and what you were typing.

## Replies on the page

- **Each line's box only holds a draft.** Typing keeps it, in this browser too, so it survives closing the board. A
  red "draft" flag shows on the line.
- **The tick** beside a line that isn't finished is a draft too: "Done." for that line. It counts in "Send all (n)",
  survives closing the board, and can be unticked until it is sent. If the line changes before you send, its tick goes. A line with a tick and words sends both as one
  reply: "Done." and then the words. Once sent, the tick shows as sent; if it didn't save, it stays ticked.
- **The box at the top** is for something new, not tied to a line. It's one more draft. Its latest message shows one
  small line under it: sent and waiting, then the answer, for that visit only.
- **"Send all (n)"** beside it sends every draft at once. Each becomes one `inbox` document, all sharing one `batch`
  id. Then the page rings Claude once, with a comment listing them:

  ```
  Board replies (2) [batch b1x2y3]:
  - New: Can we move the review to Friday?
  - [pick-logo] "Pick a logo for the newsletter": The second one.
  ```

  The message stops at 3,500 characters, ending "(the rest is on the board)"; the full words are in
  `inbox`. Later rings reuse the same comment thread.
- **One status line** under the top box says how it went: sent; saved but Claude couldn't be rung (then say "check the
  board" in its chat); or which drafts didn't save, which stay drafts to send again.
- Each line shows its last few replies without your words: "Sent 10:42 AM. Waiting for ...", then Claude's answer.
  Your words stay in the board's data, where Claude reads them.
