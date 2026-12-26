# What Bridge keeps, and what hermitsh can see

[Back to the README](../README.md) · The hosted connector's privacy page: https://bridge.hermitsh.ai/privacy

## The card in the chat

The connector is one tool, `show_board`. The connector is a small Cloudflare Worker that stores nothing of a board: it holds each request in memory only long enough to
answer it, and it writes no logs of its own. What passes through it is what Claude sends: the board's lines, including anything
Claude chooses to restate there. The card itself sends your replies into the chat and nowhere else; it makes no network
request of its own. Cloudflare, which runs the Worker, records standard request details (time, address, status) but
not content.

hermitsh hosts one at `https://bridge.hermitsh.ai/mcp`: in a browser, open https://claude.ai/customize/connectors; in the desktop app, choose Customize, then Connectors. Choose Add, then Add
custom connector, and paste that address. It needs no sign-in, and [https://bridge.hermitsh.ai](https://bridge.hermitsh.ai) has a preview of the card to try first.
hermitsh, as its operator, can see in Cloudflare's dashboard for about a month the requests it gets: the address asked for,
the time, the IP address and country, the kind of browser and device, and whether it failed; never what they held. At claude.ai
and in the chats of Claude's desktop and phone apps, that IP address is Anthropic's, not yours. In the desktop app's Code tab and in
Claude Code, which run on your own computer, it can be yours. For up to three months it can also see totals: how many requests failed and how much
computing time they used. hermitsh, with Claude's help, reads this log for
counts and to find out why something failed. It looks at an IP address only to deal with abuse that is happening, such as
a flood of requests or repeated tries to break in.

## What it runs, sends and fetches

- **On your machine:** nothing runs. Claude copies the page into a working folder before publishing it.
- **To claude.ai:** Claude publishes the page as an artifact with its artifact tools, declares a database for
  it with three collections (`items`, `meta`, `inbox`) and the comments capability, and writes the board's lines.
- **From the page:** it reads and writes that database, and leaves a comment for Claude when you send replies. Apart
  from a survey you open over the board, which is another page on claude.ai, it loads nothing from anywhere else: no
  fonts, no scripts, no analytics.

## Privacy

- The board lives in the artifact's own database on claude.ai, not in the plugin and not in any service of the
  plugin's author.
- The artifact starts private to you, and the skill never shares it. If you share it, anyone who can open it can read
  every line and every reply. The page doesn't show a reply's words once it is sent, but they stay in the board's data.
  Anyone you let interact can send replies, and the board doesn't say who sent them. So titles name the work, not private matters, and a shared board is best kept to people you trust.
- Drafts you haven't sent (words, ticks and marked answers), which lane is open, the comment thread's id, which lines and answers the page has shown you, the lane each line was in, and when the page last kept any of this are kept in your browser only, and dropped once the board has gone 30 days unused, the next time a board page opens.
- The plugin's author receives nothing from the page: no lines, no replies, no usage figures, no requests. The plugin
  also adds two connectors. When Claude shows a survey, its questions pass through Answers Are In's, which stores none of them
  ([its privacy page](https://answers.hermitsh.ai/privacy)). When Claude shows the board as a card, its lines pass through Bridge's, as set out
  under "The card in the chat".
- The hosted connector's feedback form (`/feedback`) is the one place on its site where your words are kept: the kind, the words, an address if one is given, the time, which hermitsh app it is about, a running number, and whether hermitsh has read it, behind a human check. Your message is kept without your IP address or anything about your browser. Like every request, sending it shows in Cloudflare's log for about a month. What you send is kept for up to a year, then deleted.
- The card keeps unsent replies (words, and answers you have marked), what was sent from it, and each line's id and lane (to mark what moved) in the person's own browser, and drops each once it is 30 days old, the next time a card opens in that browser. The sample on Bridge's site also keeps its made-up board as you left it, and what you sent from it, for that tab. Opening the sample in a new tab, or pressing Start again, clears all of this for the sample.
- The hosted connector's full privacy page is at https://bridge.hermitsh.ai/privacy.
- The card's connector is separate, and what it sees is set out under "The card in the chat". hermitsh, which runs it, keeps no logs of what a request held.
- **Counts:** to see where newcomers stop, hermitsh counts these steps on the hosted connector: opening its main page, the On the Bridge page, the card's preview (and whether that was from On the Bridge), the privacy page or the feedback form; pressing Add to Claude, and whether that was at the end of a finished try of the card; pressing the link to add it as a custom connector; opening Claude with the first message; Claude connecting; and a board being shown. Each count is the name of the step and the time. When a page is opened or a button pressed there, it also counts the full name of the site the link came from, such as news.example.com; "direct" when there was none; and "other" when it is not a public site: a file on your computer, or a name that only works inside a private network. Never the page on that site, never an address. Links hermitsh puts in other places can end in a short label that names the place, such as ?via=github. When yours does, the count includes that label if it is on hermitsh's list, and "other" if it isn't. Cloudflare's request log, above, shows the whole address, label included. The counts hold nothing else: no address, no browser, no text from a board; Cloudflare's own request log does hold addresses (above). Visits by crawlers and other programs that identify themselves are left out. Workers Analytics Engine keeps the counts for three months. The one connector for both tools, at connect.hermitsh.ai, counts its own two steps, pressing its add link and Claude connecting, by step name only.
- hermitsh uses Claude, made by Anthropic, to read and answer feedback and to read the counts. Leave out anything you wouldn't want Claude to see.
