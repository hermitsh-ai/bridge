# Pictures

All made-up content: the stand-in chat at `/preview`, with its made-up "Spring newsletter" board, and the board page
with a stand-in database holding the same board. None shows a real board, and none of their words come from one.
[`tools/pictures.mjs`](../../tools/pictures.mjs) makes them again.

The board is a season's work on a neighbourhood newsletter, as full as a board in daily use: twelve teams and people,
four lines that need you, seventeen in hand, five up next, six that run on their own and thirty done. Its dates are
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

The main picture is the board page with the whole board, in a window 1,200 wide and 750 tall, drawn at the page's own
type size: three columns, a chip for each team, the counts, the first line that needs you open with its step and a reply
box, every other line closed. The page is first opened as the board stood that morning and then as it is, so "Since you
last looked: 2 new, 2 moved" is true of what the picture shows. The script stops if the page runs past 750 pixels or
more than that one line is open. Some titles end in "…", as long ones do on the page. `node tools/pictures.mjs` with
`ONLY=main` makes it; with `ORG_OUT=<file>` it also makes the same picture for the hermitsh organisation page (1200 x 676,
with a clear margin), outside this repository.

| File | Pixels | Size | Where | Alt text |
| --- | --- | --- | --- | --- |
| `board-2-light.png`, `board-2-dark.png` | 2400 x 1500 | 125, 126 KB | README, first; the Directory's first picture | Bridge's board page for a made-up spring newsletter, in a window 1,200 wide. Four things need you, and the first is open: pick a logo, due Friday, with the step to take and a box to reply. Seventeen things are being worked on, five are up next, six run on their own and thirty are done, across twelve teams and people. Since you last looked: 2 new, 2 moved. |
| `using-the-card-4-light.gif`, `using-the-card-4-dark.gif` | 1008 x 1072 | 292, 297 KB | README, at 480 wide | A reply is typed on the card's first line and sent, it arrives in the chat as one message, and the board shown again says what moved. |
| `since-3-light.png`, `since-3-dark.png` | 1652 x 1317 | 62, 62 KB | `docs/board-page.md` | The card shown again later. Three things need you now, the mail service sign-in first, and since you last saw it one line is new, two moved and one is gone. |
| `board-page-3.png` | 1600 x 1594 | 98 KB | `docs/board-page.md` | The board page for a made-up spring newsletter: what needs you on the left, what is being worked on and what is up next on the right, a chip for each team, a box to tell the planning chat something, and one new line, two moved and one gone since you last looked. |
| `board-light.png`, `board-dark.png` | 2560 x 1600 | 98, 99 KB | none: the README's first picture before (the card full screen, 19 lines). Kept one release | |
| `using-the-card-3-light.gif`, `using-the-card-3-dark.gif` | 1008 x 1118 | 296, 300 KB | none: the README's loop before. Kept one release | |
| `since-2-light.png`, `since-2-dark.png`, `board-page-2.png` | | | none: `docs/board-page.md`'s pictures before. Kept one release | |

The landing page has its own pictures in `site/img/`, served at `/img/`: the main picture, 1,040 pixels wide and twice
that for fine screens (`board-2-*.png`, `board-2-*-2x.png`, made with `ONLY=main`), and the step-three loop with the
page's paper colour behind the chat (`loop-3-*.gif`), with a still of its first frame (`loop-3-still-*.png`). The page
loads the still only when the loop comes within 200 pixels of the screen, and shows it until the loop is on screen,
after Pause, and to anyone who asks for less motion or less data; without scripts, it shows the still. `node
tools/pictures.mjs` with `ONLY=site` makes the loop. `SITE_PICTURES` in `server/test.mjs` holds their hashes, under the same
rule. The site keeps no picture its pages don't show: they are most of the Worker's size.

The loop has five frames over 5.55 seconds, holds the last for two seconds, and plays without end. Its first frame is
the card complete on its own, and every frame ends between two lines. It is a GIF because GitHub's documentation names
only `.gif` for moving pictures, and lets a reader stop them or follow the computer's reduced-motion setting.

The link-preview card is `site/img/og-board-2.png` (1280 x 640, 177 KB), made from `tools/social.html` with `ONLY=og`,
after the main picture. The Worker serves it at `/img/og-board-2.png`, and the landing page names it as its `og:image`.
The same file is meant for the repository's social preview, which is set by hand on GitHub's settings page. Its alt
text: Bridge. See what's waiting on you, and who's on the rest. Beside the words, a whole board page with made-up
content. The link previews before it (`/og.png`, `/img/og-board.png`) are no longer served.

The Directory's three screenshots, in `directory/screenshots/`, are made from the same board by `directory/tools/shoot.mjs`;
`directory/README.md` lists the four pictures to upload and the prompt beside each.
