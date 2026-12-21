# Who's on what: every field

The page reads three things from its own database. Claude writes the first two; you never have to.

## `meta/board` (one document)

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

## `items` (one document per line)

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

## `inbox` (one document per reply)

Written by the page when you send. `item` (the line's id, or empty for the box at the top), `title`, `text`, `at`,
`status` (`new`), and `batch` (shared by every reply sent together). Claude sets `status` to `done` and may add
`answer`, which the line then shows after your words.

`seed.json`, beside this file, holds made-up teams and lines in this shape, for a first look.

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

