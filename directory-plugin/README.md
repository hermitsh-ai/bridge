# Bridge

For when you have more Claude chats going than you can keep up with. Bridge puts the work on one board, as a card in your chat: what needs you first, then which chat or person has the rest. Every piece of work is one line in one of six lanes: what needs you, what is being worked on now, what is waiting on something, what is queued, what runs on its own, and what is done. Claude makes it from the chat you ask in, what you tell it, and your past chats, email and calendar if it can see them. Bridge doesn't watch your other chats: what Claude can't see isn't on the board until you tell it.

**This version keeps no page.** The board is a card in the chat you ask in. It is a snapshot: ask again and Claude shows a new one. In another chat, Claude builds it again from what it can see there.

A fuller version of this plugin also keeps the board as a private page in your own claude.ai account. It is on GitHub: [how to get it](https://github.com/hermitsh-ai/bridge/blob/main/docs/board-page.md). Install one of the two, not both.

## Use it

- "Show me a Bridge board of my week: what's waiting on me, and who's on the rest. Use my email and calendar if you can see them."
- "Where are we?"
- Reply on a line of the card, or press "I've done this", then Send. It goes into the chat as your own message.

Where the card can't be shown, Claude writes the board in the chat as text.

## What it runs, sends and keeps

- **On your computer:** the plugin adds its own text files, a picture for its listing, and the Bridge connector. No program runs.
- **The card:** Claude sends the board's lines to the connector at bridge.hermitsh.ai. It holds them only while it answers and stores none of them. Your replies go into the chat as your own message. hermitsh counts steps, such as a card being shown, with no board text and no address. Cloudflare, which runs the connector, keeps its own log of each request for about a month, IP address included, which hermitsh can read; at claude.ai and in the chats of Claude's desktop and phone apps the address is Anthropic's; in the desktop app's Code tab and in Claude Code it can be yours. Everything it counts: https://bridge.hermitsh.ai/privacy
- **In your browser:** the card keeps your unsent replies, the replies you sent from it, and which lane each line was in, so that it can mark what is new or has moved. It drops each once it is 30 days old, the next time a card opens. None of it reaches hermitsh.

A reply isn't a yes to spend, send or delete. Claude is told to ask you for that in the chat.

## Who makes it

Made by Woods LLC (hermitsh). Free, MIT licence. Terms: https://hermitsh.ai/terms. Privacy: https://bridge.hermitsh.ai/privacy. Help: support@hermitsh.ai or https://github.com/hermitsh-ai/bridge/issues

An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
