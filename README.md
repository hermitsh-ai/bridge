# Bridge

A Claude skill that keeps one live status board for any project. The name is the bridge of a ship: the one place
from which you can see who is on what.

Every piece of work is one line in one of five lanes: what needs you, what is being worked on now, what is up next,
what runs on its own, and what is done. Claude keeps it current whenever you are working with it. Each line opens for detail and has
a box to reply; one button sends every reply you've typed to Claude, which acts on them and updates the board.

It suits work spread across several people, teams or Claude chats, where the question is always the same: what is
waiting on me, and who is on the rest?

The board is a private claude.ai artifact. Only you can open it unless you choose to share it. With the optional
connector, the same board also appears as a card inside the chat.

## In short

1. Add the plugin to Claude (see Install). It needs the claude.ai artifacts connector, which is the connector that
   lets Claude make and keep pages on claude.ai; connect it in Claude under Settings, then Connectors.
2. Say "set up a Bridge board for this project".
3. Open the link whenever you want to know where things stand. Reply on any line and press "Send all".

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

The skill runs no program and installs nothing: it is instructions for Claude and one web page. The plugin also adds hermitsh's Bridge connector, described below. (`card/` and `server/` in this repository are that connector's source, and are left out of the plugin's zip.)

## Install

If you found this plugin in Claude's plugin directory, add it from there: on the plugins page in claude.ai, or with
`/plugin` in Claude Code.

From GitHub, in Claude Code: `/plugin marketplace add hermitsh-ai/bridge`, then `/plugin install hermitsh-bridge@hermitsh`.
If you installed it before 22 December 2026, it was called `bridge`: remove that first with
`/plugin uninstall bridge@hermitsh`, then install `hermitsh-bridge@hermitsh`. The old name no longer exists.

The plugin is the `plugin/` folder: its manifest, the skill, its own README and licence, and `.mcp.json`, which adds
the Bridge connector so the card works in an ordinary chat.

From a copy of this repository:

- **Claude Code, for one session:** start it with `claude --plugin-dir <path to your copy of this repository>/plugin`.
- **claude.ai:** from the top of the repository, make a zip with
  `git archive --format=zip --output bridge.zip HEAD:plugin` (the plugin's folder alone), then on your plugins
  page choose Add, then Upload plugin, and pick the zip.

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

**A reply from the board can change the board, but it can't approve anything outside it.** Claude may move, edit or
finish lines because of a reply, but for anything beyond the board (sending, spending, publishing, deleting, signing)
it asks for a yes in the chat.

### Several chats, one board

One chat keeps the board (the coordinator). Other Claude chats on the same claude.ai account, each doing one team's
work, can report in: they find the board by its title and write their own team's lines. The skill tells them how, and
to leave the headline, other teams' lines and your replies to the coordinator.

## The card in the chat (optional)

`card/` and `server/` are a small connector that shows the board as a card inside the conversation: what needs you
first, the other lanes folded, a reply line on each thing that needs you with a one-tap "I've done this", and full screen
for the whole board. A line can carry a due date and a link to where its step sits, shown by its host. When the same
board is shown again, the card marks what is new or has moved since you last saw it; it keeps only each line's id and
lane in your browser to do that. What you send from the card goes into the chat as your own message.

The connector is one tool, `show_board`. The connector is a small Cloudflare Worker with no storage: it holds each request in memory only long enough to
answer it, and it writes no logs. What passes through it is what Claude sends: the board's lines, including anything
Claude chooses to restate there. The card itself sends your replies into the chat and nowhere else; it makes no network
request of its own. Cloudflare, which runs the Worker, records standard request details (time, address, status) but
not content.

The card shows the board as it stood when Claude showed it. The page is the live one.

hermitsh hosts one at `https://bridge.hermitsh.ai/mcp`: in Claude, open Settings, then Connectors, add a custom connector and
paste that address. It needs no sign-in, and [https://bridge.hermitsh.ai](https://bridge.hermitsh.ai) has a preview of the card to try first.
hermitsh, as its operator, can see in Cloudflare's dashboard for about a month the requests it gets: the address asked for,
the time, the IP address and country, the kind of browser and device, and whether it failed; never what they held. At claude.ai
and in Claude's desktop and phone apps, that IP address is Anthropic's, not yours. In Claude Code, which runs on your
own computer, it can be yours. hermitsh, with Claude's help, reads this log for
counts and to find out why something failed. It looks at an IP address only to deal with abuse that is happening, such as
a flood of requests or repeated tries to break in.

To run your own, deploy the Worker to a Cloudflare account (`npx wrangler deploy` from the top of this repository) and
add `https://<your worker's address>/mcp` to Claude as a custom connector (in Claude: Settings, then Connectors). It
needs no sign-in. The Worker also serves a short page about itself at `/` and the card's preview at `/preview`.

To try the card before deploying anything, serve the `card` folder over http and open `preview.html`: a stand-in chat
that plays the chat app's side, with a made-up board. `node server/test.mjs` checks the connector. `node server/local.mjs` runs it on
your own machine, with nothing to install.

`directory/` is the submission pack for Claude's Connectors Directory: every field the portal asks for, the screenshots,
and `node directory/check.mjs` to check them against its limits.

## The data

The page reads three things from its own database: `meta/board` (the title, the teams, the headline), `items` (one
document per line) and `inbox` (one document per reply you send). Claude writes the first two; you never have to.
[`plugin/skills/board/fields.md`](plugin/skills/board/fields.md) lists every field, and `plugin/skills/board/seed.json` holds made-up
teams and lines in that shape.

## The lanes

| Lane | Shows |
|---|---|
| Needs you | What is waiting on you. Shown first, in red. |
| Working now | What someone is doing right now |
| Up next | What is queued |
| Runs on its own | Things on a timer. Closed at first. |
| Done | What was finished, newest first. Closed at first. |

A line can also carry a step only you can take, somewhere the board can't reach: a button in another chat, a sign-in,
a signature. It shows as "Only you, in the ___ chat:" with an "in chat" flag.

## Replies on the page

- **Each line's box only holds a draft.** Typing keeps it, in this browser too, so it survives closing the board. A
  red "draft" flag shows on the line.
- **The box at the top** is for something new, not tied to a line. It's one more draft.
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
  every line and every reply, and anyone you let interact can send replies, which the board shows as "You" whoever
  wrote them. So titles name the work, not private matters, and a shared board is best kept to people you trust.
- Drafts you haven't sent, which lanes are open and the comment thread's id are kept in your browser only, and dropped once the board has gone 30 days unused.
- The plugin's author receives nothing from the page: no lines, no replies, no usage figures, no requests. The plugin
  also adds the Bridge connector: when Claude shows the board as a card, its lines pass through the connector, as set out
  under "The card in the chat".
- The hosted connector's feedback form (`/feedback`) is the one place your words are kept: the kind, the words, an address if one is given, and the time, behind a human check. What you send is kept for up to a year, then deleted.
  Bridge has no delete of its own for this: the promise rests on the daily delete in the `answers-are-in` Worker
  (a cron at 04:23 UTC that calls `prune()` in `server/rpc.js` on the shared `hermitsh-feedback` table). If that
  Worker or its cron is ever removed, give Bridge the same cron first.
- The card keeps unsent replies, what was sent from it, and each line's id and lane (to mark what moved) in the person's own browser, and drops each after 30 days.
- The hosted connector's full privacy page is at https://bridge.hermitsh.ai/privacy.
- The card's connector is separate, and what it sees is set out under "The card in the chat". hermitsh, which runs it, keeps no logs of what a request held.
- **Counts:** to see where newcomers stop, hermitsh counts these steps on the hosted connector: opening its main page, the card's preview, the privacy page or the feedback form; pressing Add to Claude; pressing Open Claude with this message; Claude connecting; and a board being shown. Each count is the name of the step and the time. When a page is opened or a button pressed there, it also counts the full name of the site the link came from, such as news.example.com; "direct" when there was none; and "other" when it is not a public site: a file on your computer, or a name that only works inside a private network. Never the page on that site, never an address. The counts hold nothing else: no address, no browser, no text from a board; Cloudflare's own request log does hold addresses (above). Visits by crawlers and other programs that identify themselves are left out. Workers Analytics Engine keeps the counts for three months. The one connector for both tools, at connect.hermitsh.ai, counts its own two steps, pressing its add link and Claude connecting, by step name only.
- hermitsh uses Claude, made by Anthropic, to read and answer feedback and to read the counts. Leave out anything you wouldn't want Claude to see.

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

- **Questions and problems:** open an issue at https://github.com/hermitsh-ai/bridge/issues.
- **Security reports:** use "Report a vulnerability" on the repository's
  [Security tab](https://github.com/hermitsh-ai/bridge/security), which reaches the maintainers privately.
  Please don't put the details of a vulnerability in a public issue.

## More from hermitsh

[Answers Are In](https://answers.hermitsh.ai), a tap-to-answer survey for the moment Claude needs
several decisions from you. And at [hermitsh.ai](https://hermitsh.ai): Mese, Quest and SHrimp, apps for humans and AI.

## For maintainers: check that the plugin installs

As of 22 December 2026, nobody has installed `hermitsh-bridge@hermitsh` from GitHub. Whoever first has the `claude`
command should run this once, and again after any push that changes `plugin/` or `.claude-plugin/`. It takes about
two minutes. The commands are from Claude Code's plugin docs (code.claude.com/docs/en/plugins/cli-reference.md); the
exact wording of the output may differ between versions.

1. **Validate**, from a checkout of `main`:

   ```
   claude plugin validate .
   claude plugin validate ./plugin --strict
   ```

   Success: each prints "Validation passed" and exits 0. The first checks the marketplace and the plugin it points at;
   the second also fails on warnings.

2. **Install from GitHub**, in a terminal:

   ```
   claude plugin marketplace add hermitsh-ai/bridge
   claude plugin uninstall bridge@hermitsh
   claude plugin install hermitsh-bridge@hermitsh
   claude plugin list
   claude plugin details hermitsh-bridge
   ```

   Success: "Successfully added marketplace: hermitsh"; the uninstall of the old name either works or says it isn't
   installed; the install exits 0; the list shows `hermitsh-bridge`, the version in
   `plugin/.claude-plugin/plugin.json` (0.3.1 on 22 December 2026), enabled; the details show one
   skill, `board`. If the marketplace was added on this computer before, run `claude plugin marketplace update hermitsh`
   first.

3. **Use it**, in a Claude Code session (run `/reload-plugins`, or start a new session):
   - Type `/`: `/hermitsh-bridge:board` is in the list.
   - `/mcp`: a server from the plugin called `bridge` is connected, with one tool, `show_board`.
   - Say "Show me a Bridge board for a made-up example project." Claude calls `show_board` from that server (its full
     name is `mcp__plugin_hermitsh-bridge_bridge__show_board`) and the call succeeds. Claude Code shows the result as
     text, not as a card.

4. **Clean up** on a test computer: `claude plugin uninstall hermitsh-bridge@hermitsh`, then
   `claude plugin marketplace remove hermitsh`.

What a failure means:

- **Validation fails:** the fix is in this repository. Validation publishes nothing.
- **Adding the marketplace fails:** the repository isn't public, or `.claude-plugin/marketplace.json` isn't on its
  default branch yet. The install command on the landing page only works after that push.
- **The install can't find the plugin:** the marketplace entry's `name` must equal `plugin/.claude-plugin/plugin.json`'s
  `name` (both `hermitsh-bridge`), and its `source` must be `./plugin`.
- **No `/hermitsh-bridge:board`, or no `bridge` server in `/mcp`:** run `/reload-plugins`, then look at
  `/plugin errors`.

The `version` in `plugin/.claude-plugin/plugin.json` pins what people get: raise it with every release that changes
`plugin/`, or installed copies keep the old one. `node server/test.mjs` fails if anything in `plugin/` changes while the
version stays the same: raise the version, then set `PLUGIN_LOCK` in the test to the version and the hash it prints.

## Terms and licence

The terms of use for hermitsh's apps, Bridge included: https://hermitsh.ai/terms. Privacy: https://bridge.hermitsh.ai/privacy.

MIT, copyright (c) 2026 Woods LLC. See [LICENSE](LICENSE).

An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
