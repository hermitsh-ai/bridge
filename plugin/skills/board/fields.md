# Bridge: every field

The page reads three things from its own database. Claude writes the first two; you never have to.

## `meta/board` (one document)

Every field is optional. Leave one out and the page uses its default.

| Field | What it is | Default |
|---|---|---|
| `headline` | One line under the title, the most important thing right now | none |
| `sub` | A softer second half of that line | none |
| `updated` | When the board last changed, in milliseconds | none |
| `title` | The browser tab's title | `Bridge` |
| `label` | The small label before the heading, usually the project's name | `Bridge` |
| `heading` | The heading | `What's going on` |
| `coordinator` | Who the page rings, as it reads in a sentence: "Ask or tell ___ something", "Waiting for ___." | `the coordinating chat` |
| `teams` | The teams in order. The page shows the busiest in a row and everyone in a list, and keeps this order only between equals. Each is a name, or `{ "name", "short", "chat" }`: `short` is the label on a line, `chat` is the name used in "Only you, in the ___ chat:". The first team is also where a line with no team belongs. | the teams in the order they first appear in `items`, each labelled with its full name |
| `storageKey` | The key this browser keeps your drafts (words, ticks and marked answers), the open lane, the comment thread and the last answer it showed you under, so two boards never share them. Letters, digits, `.`, `_` and `-`. | `bridge` |

When the database can't be reached at all, `meta/board` can't be read either, so the few messages shown then use the
defaults.

## `items` (one document per line)

| Field | What it is |
|---|---|
| `lane` | `you`, `now`, `wait`, `next`, `auto` or `done` |
| `title` | The line itself, short |
| `team` | Who is on it: one team, or several joined with `+` (`Design+Writing`) |
| `next` | The next step, shown when the line is open, in a sentence or two. On a line with a survey: a few words at most, or leave it out |
| `waitingOn` | On a `wait` line: what it is waiting on, as it reads after "Waiting on" ("the printer's quote", "Mon 5 Jan", "you, after the trip"). Shown under the title, without opening the line. Up to 80 characters |
| `choices` | One decision's two to four answers, on a `you` line that has neither `must` nor `survey`: each as text or as `{ "t", "pick" }`, 80 characters at most, with `pick: 1` on one recommendation at most. Shown as rows on the open line; the one marked is sent as the reply, as `Chose "the answer".`, with any words typed after "Note:". Anything else in this field is not shown, so name the answers in `next` too |
| `survey` | A survey for three or more questions (SKILL.md, "A survey on a line"): the `https://claude.ai/artifact/...` link to an Answers Are In survey page, or `true` when the survey is shown in the chat. The survey does the explaining: keep the line's title and `next` short, and don't list its questions there. The line shows "Answer the survey". A page opens over the board, or in its own tab; once answered, the line's tick sends "Answers are in on the survey page for [id]." With `true`, the press sends "Show the survey for [id]" and the line's title. |
| `must` | A step only you can take, somewhere the board can't reach (see below) |
| `by` | Who asked for it |
| `due` | When it is due, as the person would say it ("Fri 18 Dec"). Shown on the line until it is done |
| `link` | An https address for where its step sits: the message, document, page or pull request. The page shows its host and opens it in a new tab. Refused, and not shown, when it isn't a plain https address, has a user name or password, or is longer than 500 characters once written out |
| `order` | Its place in its lane, lowest first |
| `updated` | When it last changed, in milliseconds. A line in `you`, `now` or `wait` unchanged for more than a day shows "no change since ..." |
| `doneAt` | When it was finished, in milliseconds (for `done`) |

The page marks what moved since the person last looked at it in that browser: "new" or "moved" on a line, "Was in
___ when you last looked" on a moved one, and a line under the headline with the counts. It keeps only each line's id
and lane in the browser for that, and drops them once the board has gone 30 days unused.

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
| Waiting on (`wait`) | What can't start until something happens: a date, someone outside, or you later. Each line says which. | Then |
| Queued (`next`) | What starts by itself when its turn comes | Starts |
| Runs on its own (`auto`) | Things on a timer. Closed at first. | When |
| Done (`done`) | What was finished, newest first. Closed at first. | |

A page made before the Waiting on lane has no `bridge:lanes` line in its head, and leaves out any `wait` line: bring the page up to date first (SKILL.md, "Bring an older board page up to date").

A line with `must` shows "Only you, in the ___ chat:" and the step first, then `next` as what follows, and carries an "in chat" flag. Its box says that a reply goes to the coordinator. It is for a step
the board can't do for you: a button in another chat, a sign-in, a signature.

