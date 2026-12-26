# For developers

[Back to the README](../README.md)

## What is where

- `plugin/`: the plugin, which is the skill, the board page's template and `.mcp.json`. It is all that gets installed.
- `directory-plugin/`: a smaller plugin for Claude's plugin directory, which takes a page like the template only from a Verified
  organization. It shows the board as the card and keeps no page. Installs from GitHub never get it.
- `card/` and `server/`: the Bridge connector, a Cloudflare Worker. `server/rpc.js` is shared, byte for byte, with
  Answers Are In.
- `site/`: the connector's own pages (the landing page, "On the Bridge", help, privacy, feedback, `llms.txt`), its icons, and in `site/img/`
  the pictures the landing page shows and its link preview.
  `server/files.mjs` lists the further pages and pictures the site serves, such as `/help`.
- `directory/`: the pack for Claude's Connectors Directory.
- `docs/`: these pages, and `docs/img/` for the README's pictures.
- `tools/pictures.mjs`: makes `docs/img/`, the landing page's own pictures in `site/img/`, and its link preview again, from
  made-up content. It needs Edge or Chrome and
  nothing else, and takes several minutes. Deploy the Worker again after anything in `site/` changes.
- `tools/whole-board.mjs`: the front page's main picture, the whole board at once, from the real card. Then `tools/planet-picture.mjs`: the same in
  front of the great planet, for other pages and posts.
- `tools/sky.mjs` and `tools/on-the-bridge.mjs`: make the front page's and the "On the Bridge" page's drawings, one for each width of window, the
  morning's messages, and its picture of the card on a phone again. The drawing needs nothing but Node. `tools/page-fit.mjs` checks
  that the page's words stay clear of the card at every width.
- `tools/icons.mjs`: makes `site/favicon.ico` (16, 32 and 48 pixels), `site/favicon-32.png` and
  `site/apple-touch-icon.png` (180) again from `site/logo.svg`, through the same headless browser. At 16 pixels the lines are
  drawn heavier so they don't fade; everything else is the logo as it is.
- `tools/card-foot.mjs`: checks in a real browser, at phone width, that the sentence beside Send ("Claude is told to ask in
  the chat before it…") stays on the card and on the board page whatever a board says: very long lines, markup meant to
  hide it, a refused send. Run it after any change to the card's or the page's foot.
- `tools/scroll.mjs`: checks in a real browser that the card never holds the page behind it: with the wheel and with a finger over
  the card, in the sample and in a stand-in chat, at two widths. Run it after any change to a rule about scrolling.
- `tools/headless.mjs`: what that script and `directory/tools/shoot.mjs` share. It serves the connector from the
  script's own process, and starts a headless browser on a profile folder of its own in the temp folder. It stops only
  processes started with that folder, on exit, on Ctrl+C, and at the start of the next run if one was killed.

## Install from a copy of this repository

From a copy of this repository:

- **Claude Code, for one session:** start it with `claude --plugin-dir <path to your copy of this repository>/plugin`.
- **claude.ai:** from the top of the repository, make a zip with
  `git archive --format=zip --output bridge.zip HEAD:plugin` (the plugin's folder alone), then on your plugins
  page choose Add, then Upload plugin, and pick the zip.

## Run your own, or try it here

To run your own, deploy the Worker to a Cloudflare account (`npx wrangler deploy` from the top of this repository) and
add `https://<your worker's address>/mcp` to Claude as a custom connector (in a browser, open https://claude.ai/customize/connectors; in the desktop app, choose Customize, then Connectors). It
needs no sign-in. The Worker also serves a short page about itself at `/` and the card's preview at `/preview`.

To try the card before deploying anything, serve the `card` folder over http and open `preview.html?bench`: a stand-in
chat that plays the chat app's side, with a made-up board and tools for checking it. Without `?bench`, the same page shows
the card by itself, as `/preview` does. `node server/test.mjs` checks the connector. `node server/local.mjs` runs it on
your own machine, with nothing to install.

`directory/` is the submission pack for Claude's Connectors Directory: every field the portal asks for, the screenshots,
and `node directory/check.mjs` to check them against its limits.

## The feedback form's delete

Bridge has no delete of its own for this: the promise rests on the daily delete in the `answers-are-in` Worker
(a cron at 04:23 UTC that calls `prune()` in `server/rpc.js` on the shared `hermitsh-feedback` table). If that
Worker or its cron is ever removed, give Bridge the same cron first.

## For maintainers: check that the plugin installs

On 22 December 2026, hermitsh installed `hermitsh-bridge@hermitsh-bridge` from GitHub, beside Answers Are In's plugin, and both worked. Whoever first has the `claude`
command should run this once, and again after any push that changes `plugin/` or `.claude-plugin/`. It takes about
two minutes. The commands are from Claude Code's plugin docs (code.claude.com/docs/en/plugins/cli-reference.md); the
exact wording of the output may differ between versions.

1. **Validate**, from a checkout of `main`:

   ```
   claude plugin validate .
   claude plugin validate ./plugin --strict
   ```

   Success: each prints "Validation passed" and exits 0. The first checks the marketplace and the plugin it points at;
   the second also fails on warnings.

2. **Install from GitHub**, in a terminal:

   ```
   claude plugin marketplace remove hermitsh
   claude plugin marketplace add hermitsh-ai/bridge
   claude plugin install hermitsh-bridge@hermitsh-bridge
   claude plugin list
   claude plugin details hermitsh-bridge
   ```

   Success: removing the marketplace's old name, `hermitsh`, either works or says it isn't there; "Successfully added
   marketplace: hermitsh-bridge"; the install exits 0; the list shows `hermitsh-bridge`, the version in
   `plugin/.claude-plugin/plugin.json`, enabled; the details show one
   skill, `board`. If the marketplace was added on this computer before, run `claude plugin marketplace update
   hermitsh-bridge` first.

3. **Use it**, in a Claude Code session (run `/reload-plugins`, or start a new session):
   - Type `/`: `/hermitsh-bridge:board` is in the list.
   - `/mcp`: a server from the plugin called `bridge` is connected, with one tool, `show_board`.
   - Say "Show me a Bridge board for a made-up example project." Claude calls `show_board` from that server (its full
     name is `mcp__plugin_hermitsh-bridge_bridge__show_board`) and the call succeeds. A terminal shows the result as
     text, not as a card.

4. **Clean up** on a test computer: `claude plugin uninstall hermitsh-bridge@hermitsh-bridge`, then
   `claude plugin marketplace remove hermitsh-bridge`.

What a failure means:

- **Validation fails:** the fix is in this repository. Validation publishes nothing.
- **Adding the marketplace fails:** the repository isn't public, or `.claude-plugin/marketplace.json` isn't on its
  default branch yet. The install command on the landing page only works after that push.
- **The install can't find the plugin:** the marketplace entry's `name` must equal `plugin/.claude-plugin/plugin.json`'s
  `name` (both `hermitsh-bridge`), and its `source` must be `./plugin`.
- **No `/hermitsh-bridge:board`, or no `bridge` server in `/mcp`:** run `/reload-plugins`, then look at
  `/plugin errors`.

The `version` in `plugin/.claude-plugin/plugin.json` pins what people get: raise it with every release that changes
`plugin/`, or installed copies keep the old one. `node server/test.mjs` fails if anything in `plugin/` changes while the
version stays the same: raise the version, then set `PLUGIN_LOCK` in the test to the version and the hash it prints.
