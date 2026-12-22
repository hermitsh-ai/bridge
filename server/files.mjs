// The connector site's further pages and pictures, served through assets.files in server/rpc.js: the address, the file
// in this repository, and its type. server/index.js imports the same files for the Worker; a test keeps the two in step.
// The pictures are the landing page's own, in site/img, under the README's rule: a picture never changes under a name
// once given out, since browsers keep it a day. The icons, beside site/logo.svg, are at the addresses browsers and
// directories ask for, so they keep their names; they too are kept a day, so a fix can land.
import { readFileSync } from "node:fs";

export const FILES = [
  ["/help", "site/help.html", "text/html; charset=utf-8"],
  ["/favicon.ico", "site/favicon.ico", "image/x-icon"],
  ["/favicon-32.png", "site/favicon-32.png", "image/png"],
  ["/apple-touch-icon.png", "site/apple-touch-icon.png", "image/png"],
  ["/img/board-light.png", "site/img/board-light.png", "image/png"],
  ["/img/board-dark.png", "site/img/board-dark.png", "image/png"],
  ["/img/board-light-2x.png", "site/img/board-light-2x.png", "image/png"],
  ["/img/board-dark-2x.png", "site/img/board-dark-2x.png", "image/png"],
  ["/img/og-board.png", "site/img/og-board.png", "image/png"],
  ["/img/loop-2-light.gif", "site/img/loop-2-light.gif", "image/gif"],
  ["/img/loop-2-dark.gif", "site/img/loop-2-dark.gif", "image/gif"],
  ["/img/loop-2-still-light.png", "site/img/loop-2-still-light.png", "image/png"],
  ["/img/loop-2-still-dark.png", "site/img/loop-2-still-dark.png", "image/png"],
  ["/img/card-light.png", "site/img/card-light.png", "image/png"],
  ["/img/card-dark.png", "site/img/card-dark.png", "image/png"],
  ["/img/loop-light.gif", "site/img/loop-light.gif", "image/gif"],
  ["/img/loop-dark.gif", "site/img/loop-dark.gif", "image/gif"],
  ["/img/loop-still-light.png", "site/img/loop-still-light.png", "image/png"],
  ["/img/loop-still-dark.png", "site/img/loop-still-dark.png", "image/png"]
];

// Read from disk, for server/local.mjs, the tests and the picture scripts. `root` is the repository's top, as a URL.
export const readFiles = root => Object.fromEntries(FILES.map(([path, file, type]) => {
  const bytes = readFileSync(new URL(file, root));
  return [path, { body: type.startsWith("text/") ? bytes.toString("utf8") : bytes, type }];
}));
