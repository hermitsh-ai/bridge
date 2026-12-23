# Bridge

One status board for any project, kept by Claude. Every piece of work is one line in one of six lanes: what needs you, what is being worked on now, what is waiting on something, what is queued, what runs on its own, and what is done. What needs you comes first, with exactly what to do.

## Use it

- "Set up a Bridge board for the newsletter project."
- "Where are we?"
- "Check the board", after you have sent replies from it.

Claude shows the board in one of two ways:

- **A card in the chat**, through the Bridge connector that comes with this plugin. It shows the board as it stands. The connector stores nothing from your board.
- **A survey**, when a line has three or more questions for you, through [Answers Are In](https://answers.hermitsh.ai)'s connector, which comes with this plugin too.
- **A private page on claude.ai** that lasts between chats, with a box to reply on every line. This needs a session where Claude can make claude.ai pages and write files, such as the Code tab of Claude's desktop app, on a paid Claude plan.

Where neither works, Claude writes the board in the chat as text.

## What it runs, sends and keeps

- **On your computer:** the plugin adds its own files and two connectors, Bridge's and Answers Are In's. No program runs. For a page, Claude copies one web page into a working folder.
- **The card:** Claude sends the board's lines to the connector at bridge.hermitsh.ai. It holds them only while it answers and stores none of them. Your replies go into the chat as your own message. hermitsh counts steps, such as a card being shown, with no board text and no address. Cloudflare, which runs the connector, keeps its own log of each request for about a month, IP address included, which hermitsh can read; at claude.ai and in the chats of Claude's desktop and phone apps the address is Anthropic's; in the desktop app's Code tab and in Claude Code it can be yours. Everything it counts: https://bridge.hermitsh.ai/privacy
- **A survey:** Claude sends the questions to the connector at answers.hermitsh.ai, which stores none of them. Your answers go into the chat. Its privacy page: https://answers.hermitsh.ai/privacy.
- **The page:** the lines and your replies are kept in a private page in your own claude.ai account until you delete it. When you send replies, the page leaves a comment on itself so that Claude sees them. hermitsh receives none of it from the page; when Claude shows the board as a card, its lines pass through the connector, as above. The page loads nothing from anywhere else. If you share the page, whoever can open it can read every line.
- **In your browser:** the card and the page keep your unsent replies and which lines and answers they have shown you. The card drops each once it is 30 days old, the next time a card opens; the page drops them once its board has gone 30 days unused, the next time it opens. The card also keeps the replies you sent from it. None of it reaches hermitsh.

A reply isn't a yes to spend, send or delete. Claude is told to ask you for that in the chat.

## Who makes it

Made by Woods LLC (hermitsh). Free, MIT licence. Terms: https://hermitsh.ai/terms. Privacy: https://bridge.hermitsh.ai/privacy. Help: support@hermitsh.ai or https://github.com/hermitsh-ai/bridge/issues

An independent app. Not made or endorsed by Anthropic. Claude is Anthropic's.
