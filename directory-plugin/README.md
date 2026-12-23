# Bridge

For when you have more Claude chats going than you can keep up with. Bridge puts the work on one board, as a card in your chat: what needs you first, then which chat or person has the rest. Every piece of work is one line in one of six lanes: what needs you, what is being worked on now, what is waiting on something, what is queued, what runs on its own, and what is done. Claude makes it from the chat you ask in, what you tell it, and your past chats, email and calendar if it can see them. Bridge doesn't watch your other chats: what Claude can't see isn't on the board until you tell it.

**This version keeps no page.** The board is a card in the chat you ask in. It is a snapshot: ask again and Claude shows a new one. In another chat, Claude builds it again from what it can see there.

A fuller version also keeps the board as a private page in your own Claude account. The [help page](https://bridge.hermitsh.ai/help) says how to get it. Use one of the two, not both.

## Use it

- "Show me a Bridge board of my week: what's waiting on me, and who's on the rest. Use my email and calendar if you can see them."
- "Where are we?"
- Reply on a line of the card, or press "I've done this", then Send. It goes into the chat as your own message.

Where the card can't be shown, Claude writes the board in the chat as text.

## What it adds, sends and keeps

- **On your computer:** the plugin adds its own text files, a picture for its listing, and the Bridge connector. It holds no program.
- **The card:** Claude sends the board's lines to the Bridge connector, which hermitsh runs. It holds them only while it answers and stores none of them. Your replies go into the chat as your own message. hermitsh counts steps, such as a card being shown, with no board text and no address. Cloudflare, which hosts the connector, keeps its own log of each request for about a month, IP address included, which hermitsh can read. In Claude on the web, and in the chats of Claude's desktop and phone apps, that address is Anthropic's. Where Claude works on your own computer, as in the desktop app's Code tab, it can be yours. The [privacy page](https://bridge.hermitsh.ai/privacy) lists everything it counts.
- **In your browser:** the card keeps your unsent replies, the replies you sent from it, and which lane each line was in, so that it can mark what is new or has moved. It drops each once it is 30 days old, the next time a card opens. None of it reaches hermitsh.

A reply isn't a yes to spend, send or delete. Claude is told to ask you for that in the chat.

## Who makes it

Made by Woods LLC (hermitsh). Free, MIT licence. Here are the [terms](https://hermitsh.ai/terms), the [privacy page](https://bridge.hermitsh.ai/privacy), and [where to ask or report a problem](https://bridge.hermitsh.ai/help#questions).

An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
