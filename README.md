# Who's on what

A Claude skill that keeps one live status board for any project.

Every piece of work is one line in one of five lanes: what needs you, what is being worked on now, what is up next,
what runs on its own, and what is done. Claude keeps it current as the work moves. Each line opens for detail and has
a box to reply; one button sends every reply you've typed to Claude, which acts on them and updates the board.

It suits work spread across several people, teams or Claude chats, where the question is always the same: what is
waiting on me, and who is on the rest?

The board is a private claude.ai artifact. Only you can open it unless you choose to share it. With the optional
connector, the same board also appears as a card inside the chat.

## What you get

- **Needs you**, first and in red: what is waiting on you, and exactly what to do about each.
- **Working now**, **Up next**, **Runs on its own** and **Done**, one short line each, with who is on it.
- A reply box on every line, and one at the top for anything new. Replies are drafts until you press "Send all".
- A chip per team to see only that team's lines.
- Light and dark, phone and computer.

Nothing in the page names a person, a team or a project. All of that comes from the board's data, so one page serves
any board.

## Requirements

- **The claude.ai artifacts connector.** The skill uses its tools `publish_files`, `read_declaration`,
  `declare_capabilities`, `db_list` and `db_write` to publish the page, give it a database and keep it current.
- **A way to write and copy files**, to put the page in a folder before publishing it.

Claude Code with the claude.ai artifacts connector connected has both. Where either is missing, Claude tells you the
board page can't run in that session and gives you the same board as text in the chat.

The plugin has no program in it and installs nothing: it is instructions for Claude and one web page.

## Install

If you found this plugin in Claude's plugin directory, add it from there: on the plugins page in claude.ai, or with
`/plugin` in Claude Code.

From a copy of this repository:

- **Claude Code, for one session:** start it with `claude --plugin-dir <path to your copy of this repository>`.
- **claude.ai:** from the top of the repository, make a zip with
  `git archive --format=zip --output whos-on-what.zip HEAD` (this leaves out the `.git` folder), then on your plugins
  page choose Add, then Upload plugin, and pick the zip.

## Use

Ask for it, or type `/whos-on-what:board` in Claude Code. Three things to try:

- "Set up a Who's on what board for the newsletter project."
- "Where are we?" (in a chat that keeps a board)
- "Check the board." (after you've sent replies from it)

1. Claude gathers the lines from the work in hand, publishes the page as a private artifact, and gives you the link.
2. You open it whenever you want to know where things stand.
3. You type replies on the lines that need you and press "Send all". Claude handles each one, answers under your
   words, and moves the lines.

Claude never invents lines, and it fills "Needs you" only from the place the step really sits, read at that moment.

**A reply from the board can change the board, but it can't approve anything outside it.** Claude may move, edit or
finish lines because of a reply, but for anything beyond the board (sending, spending, publishing, deleting, signing)
it asks for a yes in the chat.

### Several chats, one board

One chat keeps the board (the coordinator). Other Claude chats on the same claude.ai account, each doing one team's
work, can report in: they find the board by its title and write their own team's lines. The skill tells them how, and
to leave the headline, other teams' lines and your replies to the coordinator.

## The card in the chat (optional)

`card/` and `server/` are a small connector that shows the board as a card inside the conversation: what needs you
first, the other lanes folded, a reply line on each thing that needs you with a one-tap "Done", and full screen for
the whole board. What you send from the card goes into the chat as your own message.

- The connector is one tool, `show_board`. Claude sends it the board as it stands, and the card shows it.
- **It keeps nothing.** It has no database, no accounts and no logs. Your replies go from the card into the chat and
  never reach the connector.
- The card shows the board as it stood when Claude showed it. The page is the live one.

To run it, deploy the Worker to a Cloudflare account (`npx wrangler deploy` from the top of this repository) and add
`https://<your worker's address>/mcp` to Claude as a custom connector. It needs no sign-in.

To try the card before deploying anything, serve the `card` folder over http and open `preview.html`: a stand-in chat
that plays the chat app's side, with a made-up board. `node server/test.mjs` checks the connector.

## The data

The page reads three things from its own database. Claude writes the first two; you never have to.

### `meta/board` (one document)

Every field is optional. Leave one out and the page uses its default.

| Field | What it is | Default |
|---|---|---|
| `headline` | One line under the title, the most important thing right now | none |
| `sub` | A softer second half of that line | none |
| `updated` | When the board last changed, in milliseconds | none |
| `title` | The browser tab's title | `Who's on what` |
| `label` | The small label before the heading, usually the project's name | `Who's on what` |
| `heading` | The heading | `What's going on` |
| `coordinator` | Who the page rings, as it reads in a sentence: "Ask or tell ___ something", "Waiting for ___." | `the coordinating chat` |
| `teams` | The teams in order, for the row of chips. Each is a name, or `{ "name", "short", "chat" }`: `short` is the label on a line, `chat` is the name used in "Only you, in the ___ chat:". The first team is also where a line with no team belongs. | the teams in the order they first appear in `items`, each labelled with its full name |
| `storageKey` | The key this browser keeps your drafts, open lanes and comment thread under, so two boards never share them. Letters, digits, `.`, `_` and `-`. | `whos-on-what` |

When the database can't be reached at all, `meta/board` can't be read either, so the few messages shown then use the
defaults.

### `items` (one document per line)

| Field | What it is |
|---|---|
| `lane` | `you`, `now`, `next`, `auto` or `done` |
| `title` | The line itself, short |
| `team` | Who is on it: one team, or several joined with `+` (`Design+Writing`) |
| `next` | The next step, shown when the line is open |
| `must` | A step only you can take, somewhere the board can't reach (see below) |
| `by` | Who asked for it |
| `order` | Its place in its lane, lowest first |
| `updated` | When it last changed, in milliseconds |
| `doneAt` | When it was finished, in milliseconds (for `done`) |

### `inbox` (one document per reply)

Written by the page when you send. `item` (the line's id, or empty for the box at the top), `title`, `text`, `at`,
`status` (`new`), and `batch` (shared by every reply sent together). Claude sets `status` to `done` and may add
`answer`, which the line then shows after your words.

`skills/board/seed.json` holds made-up teams and lines in this shape, for a first look.

## The lanes

| Lane | Shows | The open line's step reads |
|---|---|---|
| Needs you (`you`) | What is waiting on you. Shown first, in red. | Your step |
| Working now (`now`) | What someone is doing right now | Next |
| Up next (`next`) | What is queued | Starts |
| Runs on its own (`auto`) | Things on a timer. Closed at first. | When |
| Done (`done`) | What was finished, newest first. Closed at first. | |

A line with `must` shows "Only you, in the ___ chat:" and the step, and carries an "in chat" flag. It is for a step
the board can't do for you: a button in another chat, a sign-in, a signature.

## Replies on the page

- **Each line's box only holds a draft.** Typing keeps it, in this browser too, so it survives closing the board. A
  red "draft" flag shows on the line.
- **The box at the top** is for something new, not tied to a line. It's one more draft.
- **"Send all (n)"** beside it sends every draft at once. Each becomes one `inbox` document, all sharing one `batch`
  id. Then the page rings Claude once, with a comment listing them:

  ```
  Board replies (2) [batch b1x2y3]:
  - New: Can we move the review to Friday?
  - "Pick a logo for the newsletter" [pick-logo]: The second one.
  ```

  The message stops at 3,500 characters (and 4 KiB), ending "(the rest is on the board)"; the full words are in
  `inbox`. Later rings reuse the same comment thread.
- **One status line** under the top box says how it went: sent; saved but Claude couldn't be rung (then say "check the
  board" in its chat); or which drafts didn't save, which stay drafts to send again.
- Each line keeps its last few replies: "You, 10:42 AM: ..." and then "Waiting for ..." or Claude's answer.

## What it runs, sends and fetches

- **On your machine:** nothing runs. Claude copies the page into a working folder before publishing it.
- **To claude.ai:** Claude publishes the page as an artifact through the artifacts connector, declares a database for
  it with three collections (`items`, `meta`, `inbox`) and the comments capability, and writes the board's lines.
- **From the page:** it reads and writes that database, and leaves a comment for Claude when you send replies. It
  loads nothing from anywhere else: no fonts, no scripts, no analytics.

## Privacy

- The board lives in the artifact's own database on claude.ai, not in the plugin and not in any service of the
  plugin's author.
- The artifact starts private to you, and the skill never shares it. If you share it, anyone who can open it can read
  every line, and anyone you let interact can send replies. So titles name the work, not private matters.
- Drafts you haven't sent, which lanes are open and the comment thread's id are kept in your browser only.
- The connector for the card, if you run it, stores nothing and logs nothing.
- The plugin's author receives nothing: no lines, no replies, no usage figures, no requests.

## If something goes wrong

- **Claude says the board can't run here.** The session is missing the claude.ai artifacts connector, or Claude can't
  write files there. Connect the connector, or use a session that has both. Claude gives you the board as text in the
  meantime.
- **The page says "The board couldn't load".** You are looking at a copy that isn't the claude.ai artifact, or you
  aren't signed in to the account that owns it. Open the claude.ai link Claude gave you.
- **The page says the board is empty.** The page was published but its lines weren't written. Tell Claude: "fill the
  board".
- **You sent replies and nothing happened.** The ring may not have reached Claude. Say "check the board" in its chat.
- **A line is out of date.** Tell Claude what changed. It reads the real source again and corrects the line.

## Support

- **Questions and problems:** open an issue at https://github.com/hermitsh-ai/whos-on-what/issues.
- **Security reports:** use "Report a vulnerability" on the repository's
  [Security tab](https://github.com/hermitsh-ai/whos-on-what/security), which reaches the maintainers privately.
  Please don't put the details of a vulnerability in a public issue.

## More from hermitsh

[Answers Are In](https://github.com/hermitsh-ai/answers-are-in), a tap-to-answer survey for the moment Claude needs
several decisions from you. And at [hermitsh.ai](https://hermitsh.ai): Mese, Quest and SHrimp, apps for humans and AI.

## Licence

MIT. See [LICENSE](LICENSE).
