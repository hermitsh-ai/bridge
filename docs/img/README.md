# Pictures

All made-up content: the stand-in chat at `/preview?bench`, with its made-up "Spring newsletter" board, and the board page
with a stand-in database holding the same board. None shows a real board, and none of their words come from one.
[`tools/pictures.mjs`](../../tools/pictures.mjs) makes them again.

The board is a season's work on a neighbourhood newsletter, as full as a board in daily use: twelve people, places and Claude chats,
four lines that need you, fifteen in hand, four waiting on something, four queued, six that run on their own and thirty done. Its dates are
weekdays ("due Friday", "since Monday"), so none goes out of date. The board page's clock is held at one moment while
the pictures are made, so its own words for time ("updated yesterday", "8 done today") are the same each run.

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

The main picture is the card itself, full screen, as the connector shows it on a screen 1,200 wide with a mouse, where it
draws compact (15 px titles, rows about 30 px apart, three columns): the whole board, a chip for each of the eight busiest names and one for all twelve, the counts, the
first line that needs you open with its step and a reply box, every other line closed, and at its foot Send with the
sentence beside it. The same board is first shown as it stood that morning, so "Since you last saw it: 2 new, 2 moved" is
true of what the picture shows. The frame is as tall as the board and its foot need, 1,200 by 976, so nothing is cut; the
script stops if the board would run past it, the compact view is not on, or more than that one line is open. Some titles
end in "…", as long ones do. `node tools/pictures.mjs` with `ONLY=main` makes it; with `ORG_OUT=<file>` it also makes it
for the hermitsh organisation page (1200 x 676, with a clear margin), outside this repository.

The board page's own picture (`ONLY=page`) is lower in the README, beside the way to get it, and in `docs/board-page.md`: the
plugin's page with the same board, in a window 1,200 by 790, at the page's own type size, after a visit that morning.

| File | Pixels | Size | Where | Alt text |
| --- | --- | --- | --- | --- |
| `main-4-light.png`, `main-4-dark.png` | 2400 x 1952 | 174, 177 KB | README, first | A Bridge card, full screen, for a made-up spring newsletter. Four things need you, and the first is open: pick a logo, due Friday, no change since Monday, with the step to take and a box to reply. Fifteen things are being worked on, four are waiting on something and say on what, four are queued, six run on their own and thirty are done, across twelve people, places and Claude chats. Since you last saw it: 2 new, 2 moved. |
| `board-5-light.png`, `board-5-dark.png` | 2400 x 1580 | 74, 74 KB | README, lower, beside the way to get the plugin; `docs/board-page.md` | Bridge's board page for a made-up spring newsletter. Four things need you, each with a tick to say it's done, and the first is open: pick a logo, due Friday, with the step to take and a box to reply. One has had no change since Saturday. The other lanes are closed, each with its count: fifteen being worked on, four waiting, four queued, six that run on their own and thirty done. Since you last looked: 2 new, 2 moved. |
| `using-the-card-6-light.gif`, `using-the-card-6-dark.gif` | 1008 x 1118 | 300, 301 KB | README, at 480 wide | A reply is typed on the card's first line and sent, it arrives in the chat as one message, and the board shown again says what moved. |
| `since-5-light.png`, `since-5-dark.png` | 1652 x 1231 | 60, 60 KB | `docs/board-page.md` | The card shown again later. Three things need you now, the mail service sign-in comes first, and since you last saw it one line is new, two moved and one is gone. |
| `main-3-light.png`, `main-3-dark.png` | 2400 x 1952 | 174, 177 KB | none: the README's first picture before, with every name in the row. Kept one release; the light one is the Directory listing's first picture in the edit under review, so it stays while the listing shows it | |
| `board-4-light.png`, `board-4-dark.png` | 2400 x 1580 | 74, 74 KB | none: the board page's picture before, in the README and `docs/board-page.md`. Kept one release | |
| `main-2-light.png`, `main-2-dark.png` | 2400 x 1952 | 171, 175 KB | none: the README's first picture before. Kept one release; the light one is the Directory listing's new first picture, so it stays while the listing shows it | |
| `board-3-light.png`, `board-3-dark.png` | 2400 x 1580 | 72, 72 KB | none: the board page's picture before, in the README and `docs/board-page.md`. Kept one release | |
| `using-the-card-5-light.gif`, `using-the-card-5-dark.gif` | 1008 x 1116 | 301, 304 KB | none: the README's loop before. Kept one release | |
| `since-4-light.png`, `since-4-dark.png` | 1652 x 1317 | 62, 62 KB | none: `docs/board-page.md`'s picture before. Kept one release | |
| `main-light.png` | 2400 x 1738 | 148 KB | none here: the live Directory listing's first picture until its edit is approved | |

The landing page has its own pictures in `site/img/`, served at `/img/`: the main picture, 1,040 pixels wide and twice
that for fine screens (`main-4-*.png`, `main-4-*-2x.png`, 1040 x 846 and 2080 x 1692, made with `ONLY=main`), on phones the
card as a phone shows it (`phone-4-*.png`, 1098 x 2685, made with `node tools/on-the-bridge.mjs phone-4`), and the
step-three loop with the
page's paper colour behind the chat (`loop-5-*.gif`, 1008 x 1118), with a still of its first frame (`loop-5-still-*.png`). The page
loads the still only when the loop comes within 200 pixels of the screen, and shows it until the loop is on screen,
after Pause, and to anyone who asks for less motion or less data; without scripts, it shows the still. `node
tools/pictures.mjs` with `ONLY=site` makes the loop. `SITE_PICTURES` in `server/test.mjs` holds their hashes, under the same
rule. The ones before them (`main-3-*`, `main-2-*` and `loop-4-*`) are on no page
now, and still served unchanged. The oldest go once nothing outside this repository shows them. Past that, the site keeps no picture its pages don't show: they are most of the Worker's size.

The loop has five frames over 5.55 seconds, holds the last for two seconds, and plays without end. Its first frame is
the card complete on its own, and every frame ends between two lines. It is a GIF because GitHub's documentation names
only `.gif` for moving pictures, and lets a reader stop them or follow the computer's reduced-motion setting.

The link-preview card is `site/img/og-main-5.png` (1280 x 640), made from `tools/social.html` with `ONLY=og`, after the
main picture, `main-4-light.png`; under the address it says "Made-up content", since a link preview travels without the
page's caption. The Worker serves it at `/img/og-main-5.png`, and the landing page and `/preview` name it as their
`og:image`. The ones before it, `og-main.png` and `og-main-2.png` (the board before Waiting on and Queued), `og-main-3.png` and
`og-main-4.png`, are still served unchanged, for previews already shared.
The same file is meant for the repository's social preview, which is set by hand on GitHub's settings page. Its alt
text: Bridge. See what's waiting on you, and who's on the rest. Beside the words, a whole board with made-up content. The link previews before it (`/og.png`, `/img/og-board.png`) are no longer served.

The Directory's three screenshots, in `directory/screenshots/`, are made from the same board by `directory/tools/shoot.mjs`,
in 256 colours like the rest. The listing's carousel takes addresses, so the Worker serves all four at `/img/directory/`:
`board-2.png` (the main picture, light), `what-moved-2.png`, `dark-reply-2.png` and `sent-2.png`. `directory/README.md` lists them
with the prompt beside each. The four before them (`board.png`, `what-moved.png`, `dark-reply.png`, `sent.png`) stay served
unchanged until the listing's edit is approved: `board.png` is `main-light.png`, and the other three are in `directory/live/`.
