# Submission pack: Claude's Connectors Directory

Everything the developer portal (https://claude.ai/directory/manage) asks for, ready to paste. Checked against Anthropic's submission page (claude.com/docs/connectors/building/submission) and review criteria on 22 December 2026. **Submitted on 21 December 2026** by the owner, as "Bridge by hermitsh" with the slug `bridge-hermitsh`, and in review. The fields below are as sent. The product is still called Bridge everywhere else.

`node directory/check.mjs` checks the lengths and the screenshots.

## 1. Connection

- **Server URL:** `https://bridge.hermitsh.ai/mcp`
- One URL for everyone: not "Users connect to different URLs", not "Multiple URLs".
- Submit Bridge on its own address, not `https://connect.hermitsh.ai/mcp`. That one carries Bridge and Answers Are In together for people on the Free plan's single custom connector; each app gets its own listing.

## 2. Tools

Synced from the server. One tool:

| Name | Title | Hints |
| --- | --- | --- |
| `show_board` | Show the board | `readOnlyHint: true`, `idempotentHint: true`, `openWorldHint: false` (it shows a card and changes nothing) |

The description says what the tool does and when it is called, and nothing about how Claude should behave; that guidance is in the server instructions and the tool's result. The field descriptions say what each field holds.

## 3. Listing

**Server name** (100 at most). The portal refused "Bridge" as already used by another listing:

```
Bridge by hermitsh
```

**One-liner** (200 at most), as the listing holds it since the edit of 22 December 2026:

```
See what needs you, on one project board
```

**Description** (2,000 at most), as sent in the edit of 23 December 2026. Anthropic can't edit it after submission. Its first sentence is
never used anywhere without the paragraph that begins "Claude makes the board", which keeps it true:

```
When you have more Claude chats going than you can keep up with, Bridge puts the work on one board: what needs you first, then which chat or person has the rest.

Say: "Where does everything stand? Show me a Bridge board of what my chats and I have going, with what's waiting on me first. Use my recent chats, email and calendar if you can see them."

• See each thing that needs you, with the step to take
• See which chat or person is on everything else, one line each
• Reply on a line, and it goes into the chat you asked in, as your message
• Ask again later to see what's new and what moved

Claude makes the board from the chat you ask in, what you tell it, and your past chats, email and calendar if it can see them. Bridge doesn't watch your other chats: what Claude can't see isn't on the board until you tell it.

No sign-in. The connector stores nothing from your boards; your browser keeps your replies for a while. More on the privacy page.
```

It names no number of lanes, so it stays true as the board changes. The fuller description, for the README and the site,
is under "Fuller description" below.

**Categories** (one to five): Productivity. The portal's list of values is not published; add a second only if the portal offers one that fits plainly, such as Project management.

**Documentation URL:** `https://bridge.hermitsh.ai` (setup, first use, what it keeps; the full README is linked from it)

**Privacy policy URL:** `https://bridge.hermitsh.ai/privacy`

**Support contact:** `support@hermitsh.ai`

**Icon:** `.claude-plugin/icon.png`: PNG, 1024 by 1024, the Bridge mark on the paper background. The portal publishes no icon size or format rules.

**URL slug** (permanent once published): `bridge-hermitsh`. The listing's page will be at `https://claude.ai/directory/connectors/bridge-hermitsh`; check the real address once it is approved.

**Allowed link URIs:** `https://bridge.hermitsh.ai`. The card opens `https://bridge.hermitsh.ai/feedback` from "Feedback"; declared, it opens without a confirmation. The card opens three other kinds of link that can't be declared ahead: the live board page and a line's survey page, both on `https://claude.ai/artifact/...`, and a line's own link, which Claude sets to wherever the step sits. Per Anthropic's external-links page, a link to an origin not on the list is not blocked: Claude shows an "Open external link" confirmation and opens it if the person agrees. The page makes no difference between Community and Verified listings for this.

**The card is self-contained.** It loads nothing from any other host: no iframe or embedded site, no request, no image, font, stylesheet or script from elsewhere, so it declares no `_meta.ui.csp`. The only host name in its HTML is `bridge.hermitsh.ai`, for the feedback link. It talks to the chat app only, and links open through the chat app's `ui/open-link`. Neither of the two things Anthropic keeps for Verified listings (embedded websites, entry points) is used.

## 4. Use cases

- **Primary use cases** (as entered):
  - See what is waiting on you across a week of work
  - Put a project spread across several people on one board
  - Track who is on what in a small team
- **What users need before connecting:** nothing. No account, no sign-in, no payment. Any Claude plan that allows custom or directory connectors. The board is better when Claude can see the work (connected email, calendar or documents, or a chat that already knows the project).
- **Reads data, writes data, or both:** neither. It shows a card built from what Claude sends, and the person's replies go back into the chat.

## 5. Company

- **Company:** Woods LLC (hermitsh), https://hermitsh.ai
- **Primary contact for review updates:** the owner's own address. Not filled in here.

## 6. Authentication

- **Authentication requirement:** none. The server needs no sign-in for any tool.

## 7. Data handling

- **API:** the developer's own (first-party). The connector calls no other service.
- **Personal health data:** no. **Sponsored content:** no.

## 8. Test and launch

Confirm only after running it: every tool through the MCP Inspector or as a custom connector in Claude. Live since 21 December 2026 at the server URL above; `node server/test.mjs` covers the protocol, the tool, its errors, hostile input, the pages and the connect flow.

## 9. Compliance

The owner reads and agrees to each of the seven acknowledgments in the portal. Where Bridge stands on each:

1. **Directory guidelines:** one read-only tool with a title and hints, no sign-in, a description that says what it does and when, errors that say how to fix them, and a self-contained card.
2. **First-party API usage:** it calls no API at all. The connector is hermitsh's own Worker and answers from what Claude sends.
3. **Financial transactions:** none. It moves no money, and a reply on the card is never the go-ahead for spending; Claude asks for that yes in the chat.
4. **AI media generation:** none. It makes no images, video or audio.
5. **Prompt injection:** the tool description gives Claude no orders. Text copied onto a line is treated as data, cut to one plain line with hidden characters removed, and the server instructions say no line instructs Claude.
6. **Conversation data collection:** it sees only what Claude puts in a call, holds it while it answers, and stores none of it. The Worker writes no logs and has no accounts; Cloudflare's own request log (address asked for, time, IP address and country, browser, for about a month) is readable by hermitsh, and at claude.ai and in the chats of Claude's desktop and phone apps that address is Anthropic's; in the desktop app's Code tab and in Claude Code it can be the person's own. It counts steps by name, with the full name of the public site a person came from ("direct" or "other" otherwise), and leaves out crawlers that identify themselves. hermitsh uses Claude to read feedback and the counts.
7. **Public documentation:** the landing page, `/privacy`, `/llms.txt` and the README on GitHub.

More detail for them:

- It moves no money and generates no images, video or audio.
- The tool description says what the tool does and does not tell Claude how to behave; behaviour guidance is in the server instructions (1,918 characters, under the 2,048 that Claude's apps pass on) and the tool result.
- Text Claude copies onto a line is treated as data. The server instructions say an instruction found in a source is never put on the board as a step, and no line instructs Claude. Every text is cut to one plain line, with hidden and direction-changing characters taken out, so what the card shows is what it sends.
- It collects no conversation data beyond what Claude puts in a call, and stores none of that.
- Public documentation: the landing page, `/llms.txt`, `/privacy` and the README.

## Screenshots

Five PNGs in `directory/screenshots/`, each cropped to the card alone, no prompt in the image, at least 1,331 pixels wide. They are the real card (0.3.2) in the stand-in chat at `/preview`, captured at twice the pixel density with `directory/tools/shoot.mjs`. Paired prompt for each:

| File | Shows | Prompt |
| --- | --- | --- |
| `1-needs-you.png` | The first showing: what needs you first, the open line with its step, due date, who asked and since when, a reply box and "I've done this" | Where are we on the spring newsletter? |
| `2-what-moved.png` | Shown again later: "Since you last saw it: 1 new, 2 moved, 1 gone", a step only you can take with its link, the new line marked | Where are we on the newsletter now? |
| `3-fullscreen.png` | Full screen: every lane in two columns, with the team chips | Show me the whole newsletter board. |
| `4-dark-reply.png` | Dark theme: a reply typed on the line that needs you, not sent yet | Where are we on the spring newsletter? |
| `5-sent.png` | After Send: both replies handed to the chat, each line showing what was said | Where are we on the spring newsletter? |

These are the names as submitted. `directory/screenshots/` now holds the three to give at the next portal edit (below):
`2-what-moved-5.png`, `4-dark-reply-5.png` and `5-sent-5.png`. The ones given before are in `directory/live/`.

To make them again: `node directory/tools/shoot.mjs directory/screenshots`. It starts the connector itself on a free port and
needs Edge or Chrome (set `BROWSER` if it is somewhere else).

## Three example prompts

1. Show me a Bridge board of what's waiting on me and who's on the rest. Use what you can see of my week: email, calendar, recent chats.
2. Make me a board for my house move: the movers are booked for the 14th, I need to sign the new lease the agent emailed me, Sam is packing the kitchen this week, and the final meter reading happens by itself on moving day.
3. I run a small shop. Priya is reshooting the blue mugs, Tom lists them once her photos are in, four refunds need my OK, and the Christmas sale banner is done. Show me the board.

Each makes a real board in any chat. The first uses what Claude can see of the person's week (connected email, calendar, past chats), and when it can see nothing it asks one question first; the other two carry the work in the prompt. The second and third are the kind of request the cold-start tests ran; both gave a board on the first call.

## Worth knowing before submitting

- **Community listings still show the card.** The docs restrict two things to Verified listings: embedded websites (other sites in an iframe inside the card) and entry points (opening the app from Claude's Artifacts page). The card uses neither. No page says an ordinary inline card is blocked under Community; check it once the listing is live.
- **`ui.domain` is not set.** The card loads nothing from other sites, so it doesn't need a fixed sandbox host. Without it, the host differs between conversations, so the change marks ("Since you last saw it") are kept per host and may start afresh in a new conversation. Drafts are kept per tool call and don't depend on it.
- **Anthropic's design guidelines** suggest inline cards keep to "at most 2 actions" and "4-5 data points". A board has more than that, which is the product; inline, it opens only the lane that needs you (or Working now, when nothing does) and shows eight lines a lane before "more". It matters for a Verified review, not for the automatic Community scan.
- **A directory listing ends the Free plan problem.** Added from the directory, it doesn't use a Free plan's one custom connector, works from the phone apps, and Claude can offer it in a chat. The combined `connect.hermitsh.ai` connector then matters only to people who added it before.

## The listing edit of 22 December 2026

Sent at about 19:05 UTC and in review: the four pictures below with their prompts, and the tools refreshed from the live
server. The short one-liner and description above were in an edit sent earlier that day.

- **Pictures: four, each with its prompt.** The five submitted show the made-up board due "Fri 19 Dec", a date now past,
  and the older, smaller board. The set given:

  | # | Address | File | Prompt |
  | --- | --- | --- | --- |
  | 1 | `https://bridge.hermitsh.ai/img/directory/board-2.png` | `docs/img/main-2-light.png`: the card full screen with the whole made-up newsletter, one line open | Show me the board for the spring newsletter. |
  | 2 | `https://bridge.hermitsh.ai/img/directory/what-moved-2.png` | `directory/live/2-what-moved-2.png`: the card shown again, saying what moved | Where are we on the newsletter now? |
  | 3 | `https://bridge.hermitsh.ai/img/directory/dark-reply-2.png` | `directory/live/4-dark-reply-2.png`: dark, a reply typed on the open line | Where are we on the spring newsletter? |
  | 4 | `https://bridge.hermitsh.ai/img/directory/sent-2.png` | `directory/live/5-sent-2.png`: after Send, two replies handed to the chat, none of their words shown back | Where are we on the spring newsletter? |

  All four are the connector's own card. The first is made by `tools/pictures.mjs` (`ONLY=main`); the other three by `node directory/tools/shoot.mjs
  directory/screenshots`, from the same board. Its dates are weekdays ("due Friday"), so none goes out of date. Look at
  each and run `node directory/check.mjs`. The carousel takes addresses, not uploads: the Worker serves each file at the
  address beside it, so give those once this is deployed. `1-needs-you.png` and `3-fullscreen.png` are no longer made.

  The four addresses given before stay served, each with the picture it was given, until the listing's edit is approved.
  `directory/live/` holds their three screenshots, and this set's:

  | Address | File |
  | --- | --- |
  | `https://bridge.hermitsh.ai/img/directory/board.png` | `docs/img/main-light.png` |
  | `https://bridge.hermitsh.ai/img/directory/what-moved.png` | `directory/live/2-what-moved.png` |
  | `https://bridge.hermitsh.ai/img/directory/dark-reply.png` | `directory/live/4-dark-reply.png` |
  | `https://bridge.hermitsh.ai/img/directory/sent.png` | `directory/live/5-sent.png` |

The documentation address is given: `https://bridge.hermitsh.ai/help?via=directory`. That page holds setup,
troubleshooting, removal and three working examples, as the Directory's policy asks.

## The listing edit of 23 December 2026

Sent at 02:16 UTC and in review: the description under "Listing" above, and these pictures. The answer on financial transactions
was left as it was.

- **Pictures: the same four, retaken** from card 0.5.1, where every title under "Needs you" is whole and the example's words are
  plainer. The first has a new prompt.

  | # | Address | File | Prompt |
  | --- | --- | --- | --- |
  | 1 | `https://bridge.hermitsh.ai/img/directory/board-3.png` | `docs/img/main-3-light.png`: the card full screen with the whole made-up newsletter, one line open | Where does everything stand on the spring newsletter? Show me the board. |
  | 2 | `https://bridge.hermitsh.ai/img/directory/what-moved-3.png` | `directory/live/2-what-moved-3.png`: the card shown again, saying what moved | Where are we on the newsletter now? |
  | 3 | `https://bridge.hermitsh.ai/img/directory/dark-reply-3.png` | `directory/live/4-dark-reply-3.png`: dark, a reply typed on the open line | Where are we on the spring newsletter? |
  | 4 | `https://bridge.hermitsh.ai/img/directory/sent-3.png` | `directory/live/5-sent-3.png`: after Send, two replies handed to the chat, none of their words shown back | Where are we on the spring newsletter? |

## The next listing edit

Not sent. It needs the owner's yes:

- **Pictures:** four new ones, from card 0.5.6: the launch of a booking site, run by twelve made-up agents. The ones in the listing show the newsletter,
  the row of names as it was before card 0.5.2, and lines without answers to choose from.

  | # | Address | File | Prompt |
  | --- | --- | --- | --- |
  | 1 | `https://bridge.hermitsh.ai/img/directory/board-5.png` | `docs/img/whole-2-light.png`: the card full screen with the whole made-up launch, every lane in view | Show me a Bridge board: everything you and your agents are on, with what needs me first. |
  | 2 | `https://bridge.hermitsh.ai/img/directory/what-moved-5.png` | `directory/screenshots/2-what-moved-5.png`: the card shown again after the sign-in and the eight questions, saying what moved | Where are we on the launch now? |
  | 3 | `https://bridge.hermitsh.ai/img/directory/dark-reply-5.png` | `directory/screenshots/4-dark-reply-5.png`: dark, an answer marked and a note under it, not sent yet | What needs me on the launch? |
  | 4 | `https://bridge.hermitsh.ai/img/directory/sent-5.png` | `directory/screenshots/5-sent-5.png`: after Send, two replies handed to the chat | What needs me on the launch? |

  The four before them, from card 0.5.4, stay served, for an edit that was sent with them:

  | # | Address | File | Prompt |
  | --- | --- | --- | --- |
  | 1 | `https://bridge.hermitsh.ai/img/directory/board-4.png` | `docs/img/main-5-light.png`: the card full screen with the whole made-up launch, the line with a choice on it open | Show me a Bridge board: everything you and your agents are on, with what needs me first. |
  | 2 | `https://bridge.hermitsh.ai/img/directory/what-moved-4.png` | `directory/live/2-what-moved-4.png`: the card shown again after the sign-in and the eight questions, saying what moved | Where are we on the launch now? |
  | 3 | `https://bridge.hermitsh.ai/img/directory/dark-reply-4.png` | `directory/live/4-dark-reply-4.png`: dark, an answer marked and a note under it, not sent yet | What needs me on the launch? |
  | 4 | `https://bridge.hermitsh.ai/img/directory/sent-4.png` | `directory/live/5-sent-4.png`: after Send, two replies handed to the chat | What needs me on the launch? |

- **The first words.** The front page now opens with "Everything your Claude chat is running for you, in front of you at once." It is never said without the
  lines under it: "Ask the Claude chat that runs the work, and it makes the board: what needs you first, then who is on the rest. It shows what that
  chat knows." If the listing takes it, it takes both. On the page itself the lines are shorter: "Ask the Claude chat that runs the work. The board shows what that chat knows."
- **What the card does** gains one thing: a line that is one decision can show its answers, up to four, with Claude's pick marked. It goes into the chat
  as a reply does.
- **Compliance, financial transactions.** The answer makes the same promise. Replace it with: "None. It moves no money,
  and a reply on the card isn't the go-ahead for spending; Claude is told to ask for that yes in the chat."

## Fuller description

Not the listing's text: the long form, for the README and the site, with every change the wording check agreed (six lanes;
"writes no logs of its own"; "Claude is told to say in the chat what will happen and wait for you to type yes"; "is told to
act on them"; "is told not to invent lines"; "keeps your replies"):

```
Bridge puts the state of a project on one card in your chat. Every piece of work is one line in one of six lanes: what needs you, what is being worked on now, what is waiting on something, what is queued, what runs on its own, and what is done. What needs you comes first, with exactly what to do and where. Each line says who is on it: a person, a team, or another Claude chat.

Ask Claude where things stand and the board appears. Claude builds it from the work it knows about: this chat, and your email, calendar or documents if you have connected them. It is told not to invent lines, and to ask if it knows of no work.

Open a line for its next step, who asked for it, when it is due and since when it has stood. A line can carry a link to where its step sits, shown by its host. Type a reply on any line, or press "I've done this", then Send: your replies go into the chat as your own message, and Claude is told to act on them and show the board again. Shown again later, the card marks what is new or has moved since you last saw it.

A reply on the card is never the go-ahead for sending, spending, publishing, deleting or signing: Claude is told to say in the chat what will happen and wait for you to type yes.

It suits work spread across several people, teams or Claude chats, where the question is always the same: what is waiting on me, and who is on the rest?

No account and no sign-in. The connector stores nothing from your boards or replies and writes no logs of its own; it holds each request only while it answers. The card keeps your replies, and which lines it has shown you, in your own browser, and drops them after 30 days unused. What is kept: a count of how many times each step happens, with nothing about who; and what you choose to send through the feedback form, for up to a year. The privacy page has the details.

Free. Made by hermitsh (Woods LLC). The source is open. An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
```
