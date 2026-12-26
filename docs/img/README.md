# Pictures

All made-up content: the stand-in chat at `/preview?bench`, with its made-up "New booking site" board, and the board page
with a stand-in database holding the same board. None shows a real board, and none of their words come from one.
[`tools/pictures.mjs`](../../tools/pictures.mjs) makes them again.

The board is the launch of a made-up booking site, run by twelve Claude agents: four lines that need the person, sixteen in hand, six waiting on something,
five queued, six that run on their own and thirty-five done. A fresh Claude made it from a chat, and
[`tools/launch-board-runs.md`](../../tools/launch-board-runs.md) says how. It is the same launch as in Answers Are In's sample. Its dates are weekdays
("due Thursday"), so none goes out of date. The board page's clock is held at one moment while the pictures are made, so its own words for time
("8 done today") are the same each run. Where a picture says "2 new, 2 moved", the same board was shown first as it stood the evening before
([`tools/evening.mjs`](../../tools/evening.mjs)).

The close-ups show the card 480 pixels wide on screen, at 3.43 density, so they stay readable in a phone's 309-pixel
column. Each is cut between two lines of the card. The browser draws the card's own corners and edge around the cut,
and outside them the picture is clear.

The README names its pictures by full address (`https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/...`),
because apps that show a README from GitHub's API get the addresses as written. Those addresses are cached, so a picture
never changes under a name once given out: a changed picture gets a new name, and `PICTURES` in `server/test.mjs` holds
the hash of each. The README's pictures before the current ones stay one release for those caches, then go.

A rerun can change a picture's bytes when nothing in the card changed, and the tests then fail, because a published
picture never changes under its name. Discard such a difference with `git checkout -- docs/img site/img`, and
`git checkout -- directory/screenshots` after `directory/tools/shoot.mjs`. If the card really changed, give each changed
picture a new name, point the README at it and add it to `PICTURES`. Run one picture script at a time, and one run of each.

The main picture is the card itself, full screen, as the connector shows it in a window 1,600 wide with a mouse, where it draws compact (15 px titles, rows
about 30 px apart, four columns): the counts and a chip for each of the eight busiest names in one row, every lane but Done open as the card opens it, no line
open, and at its foot Send with the sentence. `node tools/whole-board.mjs` makes it, and stops if a lane or a line is missing. The nearer view for "On the
Bridge", 1,104 wide with one line open, is made by `node tools/pictures.mjs` with `ONLY=main`; with `ORG_OUT=<file>` that also makes a picture for the
hermitsh organisation page (1200 x 676, with a clear margin), outside this repository.

The board page's own picture (`ONLY=page`) is in `docs/board-page.md`: the plugin's page with the same
board, in a window 1,200 wide, at the page's own type size, with the same line open.

| File | Pixels | Size | Where | Alt text |
| --- | --- | --- | --- | --- |
| `bridge-phone-3.webp`, `bridge-phone-3-dark.webp` | 996 x 2448 | 155, 150 KB | README, first, on a screen up to 700 wide | A made-up Bridge board for a booking site. Four things need you, first a sign-in due tomorrow. Then 16 being worked on, 6 waiting, 5 queued, 6 that run on their own and 35 done. |
| `bridge-board-3.webp`, `bridge-board-3-dark.webp` | 2360 x 1860 | 321, 318 KB | README, first, on a wider screen. The same four files are on hermitsh's page on GitHub | the same |
| `whole-2-light.png`, `whole-2-dark.png` | 2400 x 1133 | 116, 117 KB | none: the README's first picture before, kept one release; the light one also first in the Directory's next edit | A Bridge card, full screen, for a made-up launch of a booking site, run by twelve Claude agents, with every lane in view. Four lines need you: a sign-in due tomorrow, eight questions from four agents, a choice due Thursday, and two emails to read. Sixteen are being worked on, six are waiting and say on what, five are queued, six run on their own and thirty-five are done. Since you last saw it: 2 new, 2 moved. |
| `main-5-light.png`, `main-5-dark.png` | 2400 x 1952 | 189, 193 KB | none: the README's first picture before, with one line open; the light one is a picture of the Directory listing's edit, so it stays while the listing may show it. Kept one release | |
| `main-4-light.png`, `main-4-dark.png` | 2400 x 1952 | 174, 177 KB | none: the newsletter board, in its place before. Kept one release | |
| `board-8-light.png`, `board-8-dark.png` | 2400 x 2002 | 215, 214 KB | `docs/board-page.md` | Bridge's board page on a computer, for a made-up launch of a booking site, its lanes side by side. On the left four lines need you, each with a tick to say it's done, and the second is open: how late can people cancel for free, with three answers and Claude's pick marked. In the middle, sixteen are being worked on, each with who is on it. On the right, six are waiting and say on what, five are queued, six run on their own, and thirty-five are done, folded away. Since you last looked: 2 new, 2 moved. |
| `board-7-light.png`, `board-7-dark.png` | 2400 x 2092 | 216, 215 KB | none: before the denser card and page, in its place before. Kept one release | |
| `board-6-light.png`, `board-6-dark.png` | 2400 x 1580 | 100, 99 KB | none: the board page with one lane open, in its place before. Kept one release | |
| `board-5-light.png`, `board-5-dark.png` | 2400 x 1580 | 74, 74 KB | none: the newsletter board, in its place before. Kept one release | |
| `using-the-card-8-light.gif`, `using-the-card-8-dark.gif` | 1008 x 1260 | 384, 392 KB | none: in the README before. Kept one release | A board; then one of its lines, open, with three answers and Claude's pick marked. The first is chosen and sent, it arrives in the chat as one message, and the board shown again says what moved. |
| `using-the-card-7-light.gif`, `using-the-card-7-dark.gif` | 1008 x 1216 | 351, 357 KB | none: before the denser card and page, in its place before. Kept one release | |
| `using-the-card-6-light.gif`, `using-the-card-6-dark.gif` | 1008 x 1118 | 300, 301 KB | none: the newsletter board, in its place before. Kept one release | |
| `since-7-light.png`, `since-7-dark.png` | 1652 x 2236 | 100, 101 KB | `docs/board-page.md` | The card shown again later, after the sign-in and the eight questions. Two things need you now, and how late people can cancel comes first, open, with its three answers. Above them, what has moved since you last saw it. |
| `since-6-light.png`, `since-6-dark.png` | 1652 x 2343 | 101, 102 KB | none: before the denser card and page, in its place before. Kept one release | |
| `since-5-light.png`, `since-5-dark.png` | 1652 x 1231 | 60, 60 KB | none: the newsletter board, in its place before. Kept one release | |
| `main-3-light.png`, `main-3-dark.png` | 2400 x 1952 | 174, 177 KB | none: the README's first picture before, with every name in the row. Kept one release; the light one is the Directory listing's first picture in the edit under review, so it stays while the listing shows it | |
| `board-4-light.png`, `board-4-dark.png` | 2400 x 1580 | 74, 74 KB | none: the board page's picture before, in the README and `docs/board-page.md`. Kept one release | |
| `main-2-light.png`, `main-2-dark.png` | 2400 x 1952 | 171, 175 KB | none: the README's first picture before. Kept one release; the light one is the Directory listing's new first picture, so it stays while the listing shows it | |
| `main-light.png` | 2400 x 1738 | 148 KB | none here: the live Directory listing's first picture until its edit is approved | |

The site has its own pictures in `site/img/`, served at `/img/`. The front page opens with the whole board at once: the card full
screen with every lane but Done open, as it opens in a window 1,600 wide (`whole-2.png`, `whole-2-2x.png`, 1240 x 585 and 2480 x 1170), and for a phone in a window
1,200 wide, nearly square (`whole-2-phone.png`, 1800 x 1533), all made with `node tools/whole-board.mjs`. It stands solid in front of a
starship's window: the great planet (`globe-2.svg`) and the stars (`sky-4-stars.svg`) beyond, the window's upper edge (`lintel-1.svg`), and an instrument panel below (`console-3.svg`,
and `console-4-phone.svg` under 900 pixels, whole instruments only), all drawn by `tools/sky.mjs`. The struts are the page's own styles. `node tools/planet-picture.mjs` puts board and planet
in one picture for other pages and posts (`planet-3.png`, 2080 x 1213, and `planet-3-phone.png`, 1074 x 1152). "On the Bridge" shows the board nearer, with one line open
(`main-6-light.png`, `main-6-light-2x.png`, 1040 x 846 and 2080 x 1692, made with `ONLY=main`; on phones `phone-6-light.png`, 1098 x 3456, made with `node tools/on-the-bridge.mjs`),
and a sky of its own. Both pages are always light, so there are no dark ones. The front page also has the loop with the page's paper colour behind the chat (`loop-7-light.gif`, 1008 x 1260), a still of
its first frame (`loop-7-still-light.png`), both made with `ONLY=site`, and the board page (`page-2-light.png`, the same file as `board-8-light.png`). The page loads the still only when the loop comes within 200 pixels of the screen, and shows it until the loop is on
screen, after Pause, and to anyone who asks for less motion or less data; without scripts, it shows the still. `SITE_PICTURES` in `server/test.mjs` holds
their hashes, under the same rule. The ones before them (`main-2-*` to `main-4-*`, `loop-5-*`, `phone-3-*`, `phone-4-*`) are on no page now, and still
served unchanged. The oldest go once nothing outside this repository shows them. Past that, the site keeps no picture its pages don't show: they are most
of the Worker's size.

`post-3.png` (1080 x 1477, made with `node tools/post.mjs`) is for a post, which fetches it from the site; no page shows it. It is made to be read in a feed, 305
pixels wide on a phone: the card, taken 400 wide, from Needs you down to Done, with its first line closed, as wide as the picture, under a strip with
the name and "Made-up example: a booking site". Its alt text: A made-up board in Bridge, for the launch of a
booking site. Needs you has four lines: sign in at the payment company, due tomorrow; answer eight questions from four agents; how late can people cancel for
free?; read two emails about a double booking. Below, one row for every other lane: Working now 16, Waiting on 6, Queued 5, Runs on its own 6, Done 35.
`post-2.png` is the same with the strip at the foot, `post-1.png` the one before.

The loop has five frames over about eight seconds, holds the last for two seconds, and plays without end. Its first frame is
the top of the card, complete on its own, and every frame ends between two lines. It is a GIF because GitHub's documentation names
only `.gif` for moving pictures, and lets a reader stop them or follow the computer's reduced-motion setting.

The link-preview card is `site/img/og-main-12.png` (1280 x 640), made from `tools/social.html` with `ONLY=og`, after
`tools/whole-board.mjs`: the whole board, and beside it, large enough to read in a phone's feed, the first three lines of what needs you. In its corner it says "Made-up example", since a link preview travels without the
page's caption. The Worker serves it at `/img/og-main-12.png`, and the landing page and `/preview` name it as their
`og:image`. The ones before it, `og-main.png` and `og-main-2.png` (the board before Waiting on and Queued), and `og-main-3.png` to
`og-main-11.png` (the whole board alone), are still served unchanged, for previews already shared.
The same file is meant for the repository's social preview, which is set by hand on GitHub's settings page. Its alt
text: Bridge. Everything your Claude chat is running for you, in front of you at once. One Claude chat makes the board, from what it knows. Below the words, a whole made-up board, and beside it, large, the first three things that need you: sign in at the payment company, answer eight questions from four agents, and how late people can cancel for free. The link previews before it (`/og.png`, `/img/og-board.png`) are no longer served.

The Directory's three screenshots, in `directory/screenshots/`, are made from the same board by `directory/tools/shoot.mjs`, in 256 colours like the rest. The
listing's carousel takes addresses, so the Worker serves all four at `/img/directory/`: `board-5.png` (the main picture, light), `what-moved-5.png`,
`dark-reply-5.png` and `sent-5.png`. `directory/README.md` lists them with the prompt beside each. The four sets before them stay served unchanged, from
`directory/live/` and this folder, while the listing may show them.
