# Pictures

All made-up content: the stand-in chat at `/preview`, with its made-up "Spring newsletter" board, and the board page
with a stand-in database. None shows a real board. [`tools/pictures.mjs`](../../tools/pictures.mjs) makes them again.

The close-ups show the card 480 pixels wide on screen, at 3.43 density, so they stay readable in a phone's 309-pixel
column. Each is cut between two lines of the card. The browser draws the card's own corners and edge around the cut,
and outside them the picture is clear. The made-up board's dates are in spring 2027: due Fri 14 May, since
10 May.

The README names its pictures by full address (`https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/...`),
because apps that show a README from GitHub's API get the addresses as written. Those addresses are cached, so a picture
never changes under a name once given out: a changed picture gets a new name, and `PICTURES` in `server/test.mjs` holds
the hash of each.

A rerun can change a picture's bytes when nothing in the card changed (the board page shows the time it was taken, for
one), and the tests then fail, because a published picture never changes under its name. Discard such a difference with
`git checkout -- docs/img site/img site/og.png`, and `git checkout -- directory/screenshots` after `directory/tools/shoot.mjs`. If
the card really changed, give each changed picture a new name, point the README at it and add it to `PICTURES`. Run one
picture script at a time, and one run of each.

The main picture is the whole board, in the card's full-screen view at 1280 by 800, at twice the pixels. It is the same
made-up board as `/preview`, shown first as it was at 8:05 that morning and then as it is at 10:42, so what it says
moved since you last saw it is true of what the picture shows: two lines are new and two came forward from Up next.
Both lines that need you are open; Done is folded, as the card shows it. The script stops if any line would be cut
short with "…" or the board would run past the picture's edge. `node tools/pictures.mjs` with `ONLY=main` makes it.
Three more are made only when asked, outside this repository: `ORG_OUT=<file>`, the same board for the hermitsh
organisation page (900 x 507); `PHONE_OUT=<folder>`, the board as a phone shows it, one column; and `LOOP_OUT=<folder>`,
a loop whose first frame is the whole board.

| File | Pixels | Size | Where | Alt text |
| --- | --- | --- | --- | --- |
| `board-light.png`, `board-dark.png` | 2560 x 1600 | 98, 99 KB | README, first | A whole Bridge board, full screen, for a made-up spring newsletter. Two things need you: pick a logo, due Friday 14 May, and sign in to the mail service, which only you can do. Eight things are being worked on by Maya, Sam, Design and Planning, four are up next, two run on their own and three are done. Since you last saw it: 2 new, 2 moved. |
| `hero-light.png`, `hero-dark.png` | 1652 x 1070 | 47, 48 KB | none, no longer made: the README's first picture before the whole board | A Bridge card for a made-up spring newsletter. It says two things need you, and the first is open: pick a logo, due Friday 14 May, with the step to take. |
| `using-the-card-3-light.gif`, `using-the-card-3-dark.gif` | 1008 x 1118 | 296, 300 KB | README, at 480 wide | A reply is typed on the card's first line and sent, it arrives in the chat as one message, and the board shown again says what moved. |
| `using-the-card-2-light.gif`, `using-the-card-2-dark.gif` | 1008 x 1118 | 295, 300 KB | none | The loop before, from the 10-line board. Kept for one release, for pages that cached its address. |
| `using-the-card-light.gif`, `using-the-card-dark.gif` | 1008 x 1118 | 297, 300 KB | none | The loop before that: its last frame's chat line still said two things were waiting. Kept for one release, for pages that cached its address. |
| `reply-light.png`, `reply-dark.png` | 1652 x 782 | 36, 37 KB | none, no longer made | A line on the card with a reply typed in its box: the second one, with the darker red. It is marked not sent until Send is pressed. |
| `since-2-light.png`, `since-2-dark.png` | 1652 x 1231 | 60, 60 KB | `docs/board-page.md` | The card shown again later. One thing needs you now, and since you last saw it one line is new, two moved and one is gone. |
| `since-light.png`, `since-dark.png` | 1652 x 1231 | 61, 62 KB | none, from the 10-line board | The card shown again later. One thing needs you now, and since you last saw it one line is new, two moved and one is gone. |
| `board-page-2.png` | 1600 x 1138 | 59 KB | `docs/board-page.md` | The board page for a made-up spring newsletter: what needs you on the left, what is being worked on and what is up next on the right, a chip for each team, a box to tell the planning chat something, and one new line, two moved and one gone since you last looked. |
| `board-page.png` | 1600 x 778 | 43 KB | none, from the 10-line board | The board page before. |

The landing page has its own pictures in `site/img/`, served at `/img/`: the whole board, 1,040 pixels wide and twice
that for fine screens (`board-*.png`, `board-*-2x.png`, made with `ONLY=main`); the card close up at most 1,040 pixels
wide (`card-*.png`), on the page before the whole board, no longer made and kept for pages that cached its address;
and the loop with the page's paper colour behind the chat (`loop-2-*.gif`), with a still of its first frame
(`loop-2-still-*.png`). The page loads the still only when the loop comes within 200 pixels of the screen, and shows it
until the loop is on screen, after Pause, and to anyone who asks for less motion or less data; without scripts, it
shows the still. The first pair, `loop-*.gif` and `loop-still-*.png`, from the 10-line board, is kept the same way. `node tools/pictures.mjs` with `ONLY=site` makes them. `SITE_PICTURES` in `server/test.mjs` holds their hashes, under
the same rule.

The loop has five frames over 5.55 seconds, holds the last for two seconds, and plays without end. Its first frame is
the card complete on its own, and every frame ends between two lines. It is a GIF because GitHub's documentation names
only `.gif` for moving pictures, and lets a reader stop them or follow the computer's reduced-motion setting.

The link-preview card is `site/img/og-board.png` (1280 x 640, 128 KB), made from `tools/social.html` with `ONLY=og`,
after the main picture. The Worker serves it at `/img/og-board.png`, and the landing page names it as its `og:image`.
The same file is meant for the repository's social preview, which is set by hand on GitHub's settings page. Its alt
text: Bridge. See what's waiting on you, and who's on the rest. Beside the words, a whole board with made-up content.
The one before it, `site/og.png` (1280 x 640, 109 KB, the top of the card beside the words), is still served at
`/og.png`, unchanged.
