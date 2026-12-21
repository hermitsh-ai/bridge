# Who's on what

One page that shows, at a glance, who is working on what. Every piece of work is one line in one of five lanes: what
needs you, what is being worked on now, what is up next, what runs on its own, and what is done. Each line opens for
detail and has a box to reply. One button sends every reply you've typed to whoever keeps the board, usually a Claude
chat that coordinates the work (the coordinator).

The page is one file, `index.html`: plain HTML, CSS and one script, with no build and no libraries. It runs as a
claude.ai artifact and reads its own database, so the coordinator changes the board by writing data, never by editing
the page. Nothing in the page names a person, a team or a project. All of that comes from the data.

Files here:

- `index.html`: the page.
- `README.md`: this file.
- `SKILL.md`: instructions for the coordinating Claude.
- `seed.json`: made-up teams and lines, for a first look.

## Setup

You need a claude.ai account and a Claude that can publish artifacts and write their database (the artifact tools:
publish a page, declare its capabilities, write and read its database).

1. **Publish `index.html` as a new artifact.** Keep it private (owner only). Anyone who can open it can read the board.
2. **Declare its capabilities.** A new page is published first, then declared. The page needs the database and the
   full comments capability (the comments capability is how it rings the coordinator):

   ```json
   {
     "db": {
       "rules": [
         { "path": "items", "read": "view", "write": "admin" },
         { "path": "meta", "read": "view", "write": "admin" },
         { "path": "inbox", "read": "view", "write": "interact" }
       ]
     },
     "comments": {}
   }
   ```

   `items` and `meta` are written only by the coordinator. The page itself writes only `inbox`, as the person using it.
3. **Fill it.** Write `meta/board` and a few `items` (the contents of `seed.json` are fine for a first look). Don't put
   starting data in the page itself.
4. **Open it** from claude.ai. With no data yet it says so and asks the coordinator to fill it in.

## The data

### `meta/board` (one document)

Every field is optional. Leave one out and the page uses its default.

| Field | What it is | Default |
|---|---|---|
| `headline` | One line under the title, the most important thing right now | none |
| `sub` | A softer second half of that line | none |
| `updated` | When the board last changed, in milliseconds | none |
| `title` | The browser tab's title | `Who's on what` |
| `label` | The small label before the heading | `Who's on what` |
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
`status` (`new`), and `batch` (shared by every reply sent together). The coordinator sets `status` to `done` and may
add `answer`, which the line then shows after your words.

## The lanes

| Lane | Shows | The open line's step reads |
|---|---|---|
| Needs you (`you`) | What is waiting on you. Shown first, in red. | Your step |
| Working now (`now`) | What someone is doing right now | Next |
| Up next (`next`) | What is queued | Starts |
| Runs on its own (`auto`) | Things on a timer. Closed at first. | When |
| Done (`done`) | What was finished, newest first. Closed at first. | |

A line with `must` shows "Only you, in the ___ chat:" and the step, and carries an "in chat" flag. Use it for a step
the board can't do for you: a button in another chat, a sign-in, a signature.

## Replies

- **Each line's box only holds a draft.** Typing keeps it, in this browser too, so it survives closing the board. A
  red "draft" flag shows on the line.
- **The box at the top** is for something new, not tied to a line. It's one more draft.
- **"Send all (n)"** beside it sends every draft at once. Each becomes one `inbox` document, all sharing one `batch`
  id. Then the page rings the coordinator once, with a comment sent to Claude, listing them:

  ```
  Board replies (2) [batch b1x2y3]:
  - New: Can we move the review to Friday?
  - "Pick a logo for the newsletter" [pick-logo]: The second one.
  ```

  The message stops at 3,500 characters (and 4 KiB), ending "(the rest is on the board)"; the full words are in
  `inbox`. Later rings reuse the same comment thread.
- **One status line** under the top box says how it went: sent; saved but the coordinator couldn't be rung (then say
  "check the board" in its chat); or which drafts didn't save, which stay drafts to send again.
- Each line keeps its last few replies: "You, 10:42 AM: ..." and then "Waiting for ..." or the coordinator's answer.

**A reply posted by the page can change the board, but it can't approve anything outside it.** The page writes to its
own database and leaves a comment, and the coordinator can't tell for certain who typed it. So the coordinator may
move, edit or finish lines because of a reply, but anything beyond the board (sending, spending, publishing, deleting,
signing) needs a yes in the coordinator's own chat.

## Good to know

- Both light and dark themes follow the device.
- Everything from the data is shown as plain text, never as markup.
- The page draws once it has the lines and `meta/board` (or after 4 seconds without `meta/board`).
- Tap "Open everything" to open every lane and line; tap a team's chip to see only its lines.
