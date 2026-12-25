# Bridge

**Everything your Claude chat is running for you, in front of you at once.** Ask the Claude chat that runs the work, and it makes the board: what needs you first, then who is on the rest. It shows what that chat knows.

**[Add to Claude](https://bridge.hermitsh.ai/add)** · [Try the board first](https://bridge.hermitsh.ai/preview)

Free, in beta. You need a Claude account. In Claude's connectors directory.

<a href="https://bridge.hermitsh.ai/preview"><picture><source media="(max-width: 700px) and (prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/bridge-phone-3-dark.webp"><source media="(max-width: 700px)" srcset="https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/bridge-phone-3.webp"><source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/bridge-board-3-dark.webp"><img src="https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/bridge-board-3.webp" alt="A made-up Bridge board for a booking site. Four things need you, first a sign-in due tomorrow. Then 16 being worked on, 6 waiting, 5 queued, 6 that run on their own and 35 done." width="100%"></picture></a>

Made-up example.

New to this? [How to add an app to Claude, with pictures](https://hermitsh.ai/guides/add-an-app-to-claude)

## Say this to Claude

In the chat that runs the work:

```
Show me a Bridge board: everything
you and your agents are on, with
what needs me first.
```

For your own week:

```
Show me a Bridge board of my week:
what's waiting on me, and who's
on the rest.
```

An example:

```
Show me an example Bridge board.
```

In a terminal you get text, not a card.

## Answer on the board

Reply on a line, choose one of its answers, or press "I've done this", then Send. It goes into the chat as your message.

A reply isn't a yes to spend, send or delete. Claude is told to ask you for that in the chat.

## A board that lasts between chats

Bridge's plugin keeps one as a page in your own claude.ai account. [How to get it](docs/board-page.md)

## What it keeps

Bridge can't read your chats: Claude sends it the board. The connector stores nothing from your board or replies, and writes no logs of its own. Cloudflare, which runs it, logs each request for about a month: the time and the IP address, but not what it held. [What is kept, and what hermitsh can see](docs/what-it-keeps.md).

## More

[Help](docs/help.md) · [For developers](docs/developers.md) · [Feedback](https://bridge.hermitsh.ai/feedback) · [Report a security problem](https://github.com/hermitsh-ai/bridge/security)

[MIT](LICENSE), © 2026 Woods LLC. [Terms](https://hermitsh.ai/terms). An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
