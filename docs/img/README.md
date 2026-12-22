# Pictures

All made-up content: the stand-in chat at `/preview`, with its made-up "Spring newsletter" board, and the board page
with a stand-in database. None shows a real board. [`tools/pictures.mjs`](../../tools/pictures.mjs) makes them again.

The close-ups show the card 480 pixels wide on screen, at 3.43 density, so they stay readable in a phone's 309-pixel
column. Each is cut between two lines of the card. The browser draws the card's own corners and edge around the cut,
and outside them the picture is clear. The heroes were taken before anything was typed. The made-up board's dates are in spring 2027: due Fri 14 May, since
10 May.

The README names its pictures by full address (`https://raw.githubusercontent.com/hermitsh-ai/bridge/main/docs/img/...`),
because apps that show a README from GitHub's API get the addresses as written. Those addresses are cached, so a picture
never changes under a name once given out: a changed picture gets a new name, and `PICTURES` in `server/test.mjs` holds
the hash of each.

A rerun can change a picture's bytes when nothing in the card changed (the board page shows the time it was taken, for
one), and the tests then fail, because a published picture never changes under its name. Discard such a difference with
`git checkout -- docs/img site/og.png`, and `git checkout -- directory/screenshots` after `directory/tools/shoot.mjs`. If
the card really changed, give each changed picture a new name, point the README at it and add it to `PICTURES`. Run one
picture script at a time, and one run of each.

| File | Pixels | Size | Where | Alt text |
| --- | --- | --- | --- | --- |
| `hero-light.png`, `hero-dark.png` | 1652 x 1070 | 47, 48 KB | README | A Bridge card for a made-up spring newsletter. It says two things need you, and the first is open: pick a logo, due Friday 14 May, with the step to take. |
| `using-the-card-2-light.gif`, `using-the-card-2-dark.gif` | 1008 x 1118 | 295, 300 KB | README, at 480 wide | A reply is typed on the card's first line and sent, it arrives in the chat as one message, and the board shown again says what moved. |
| `using-the-card-light.gif`, `using-the-card-dark.gif` | 1008 x 1118 | 297, 300 KB | none | The loop before: its last frame's chat line still said two things were waiting. Kept for one release, for pages that cached its address. |
| `reply-light.png`, `reply-dark.png` | 1652 x 782 | 36, 37 KB | spare | A line on the card with a reply typed in its box: the second one, with the darker red. It is marked not sent until Send is pressed. |
| `since-light.png`, `since-dark.png` | 1652 x 1231 | 61, 62 KB | `docs/board-page.md` | The card shown again later. One thing needs you now, and since you last saw it one line is new, two moved and one is gone. |
| `board-page.png` | 1600 x 778 | 43 KB | `docs/board-page.md` | The board page for a made-up spring newsletter: every lane at once, a chip for each team, a box to tell the planning chat something, and one new line and three moved since you last looked. |

The landing page has its own pictures in `site/img/`, served at `/img/`: the card close up at most 1,040 pixels wide
(`card-*.png`), and the loop with the page's paper colour behind the chat (`loop-*.gif`), with a still of its first
frame (`loop-still-*.png`) shown until it is on screen, after Pause, and to anyone who asks for less motion or less
data. `node tools/pictures.mjs` with `ONLY=site` makes them. `SITE_PICTURES` in `server/test.mjs` holds their hashes, under
the same rule.

The loop has five frames over 5.55 seconds, holds the last for two seconds, and plays without end. Its first frame is
the card complete on its own, and every frame ends between two lines. It is a GIF because GitHub's documentation names
only `.gif` for moving pictures, and lets a reader stop them or follow the computer's reduced-motion setting.

The link-preview card is `site/og.png` (1280 x 640, 109 KB). The Worker serves it at `/og.png`, and the landing page
names it as its `og:image`. The same file is the repository's social preview, which is set by hand on GitHub's settings
page. Its alt text: Bridge. See what's waiting on you, and who's on the rest. One board for any project, made by Claude
in your chat. Beside the words, the top of the card.
