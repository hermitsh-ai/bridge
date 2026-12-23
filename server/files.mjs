// The connector site's further pages and pictures, served through assets.files in server/rpc.js: the address, the file
// in this repository, its type and, for a page whose visits are counted, its step in rpc.js. server/index.js imports the same files for the Worker; a test keeps the two in step.
// The pictures are the landing page's own, in site/img, under the README's rule: a picture never changes under a name
// once given out, since browsers keep it a day. The icons, beside site/logo.svg, are at the addresses browsers and
// directories ask for, so they keep their names; they too are kept a day, so a fix can land.
import { readFileSync } from "node:fs";

export const FILES = [
  ["/help", "site/help.html", "text/html; charset=utf-8"],
  ["/on-the-bridge", "site/on-the-bridge.html", "text/html; charset=utf-8", "tour"],
  ["/favicon.ico", "site/favicon.ico", "image/x-icon"],
  ["/favicon-32.png", "site/favicon-32.png", "image/png"],
  ["/apple-touch-icon.png", "site/apple-touch-icon.png", "image/png"],
  ["/img/main-2-light.png", "site/img/main-2-light.png", "image/png"],
  ["/img/main-2-dark.png", "site/img/main-2-dark.png", "image/png"],
  ["/img/main-2-light-2x.png", "site/img/main-2-light-2x.png", "image/png"],
  ["/img/main-2-dark-2x.png", "site/img/main-2-dark-2x.png", "image/png"],
  ["/img/main-3-light.png", "site/img/main-3-light.png", "image/png"],
  ["/img/main-3-dark.png", "site/img/main-3-dark.png", "image/png"],
  ["/img/main-3-light-2x.png", "site/img/main-3-light-2x.png", "image/png"],
  ["/img/main-3-dark-2x.png", "site/img/main-3-dark-2x.png", "image/png"],
  ["/img/main-4-light.png", "site/img/main-4-light.png", "image/png"],
  ["/img/main-4-dark.png", "site/img/main-4-dark.png", "image/png"],
  ["/img/main-4-light-2x.png", "site/img/main-4-light-2x.png", "image/png"],
  ["/img/main-4-dark-2x.png", "site/img/main-4-dark-2x.png", "image/png"],
  ["/img/main-5-light.png", "site/img/main-5-light.png", "image/png"],
  ["/img/main-5-light-2x.png", "site/img/main-5-light-2x.png", "image/png"],
  ["/img/og-main.png", "site/img/og-main.png", "image/png"],
  ["/img/og-main-2.png", "site/img/og-main-2.png", "image/png"],
  ["/img/og-main-3.png", "site/img/og-main-3.png", "image/png"],
  ["/img/og-main-4.png", "site/img/og-main-4.png", "image/png"],
  ["/img/og-main-5.png", "site/img/og-main-5.png", "image/png"],
  ["/img/og-main-6.png", "site/img/og-main-6.png", "image/png"],
  ["/img/og-main-7.png", "site/img/og-main-7.png", "image/png"],
  ["/img/og-main-8.png", "site/img/og-main-8.png", "image/png"],
  ["/img/loop-5-light.gif", "site/img/loop-5-light.gif", "image/gif"],
  ["/img/loop-5-dark.gif", "site/img/loop-5-dark.gif", "image/gif"],
  ["/img/loop-5-still-light.png", "site/img/loop-5-still-light.png", "image/png"],
  ["/img/loop-5-still-dark.png", "site/img/loop-5-still-dark.png", "image/png"],
  ["/img/loop-6-light.gif", "site/img/loop-6-light.gif", "image/gif"],
  ["/img/loop-6-still-light.png", "site/img/loop-6-still-light.png", "image/png"],
  ["/img/two-card-1.png", "site/img/two-card-1.png", "image/png"],
  ["/img/two-page-1.png", "site/img/two-page-1.png", "image/png"],
  ["/img/two-page-2.png", "site/img/two-page-2.png", "image/png"],
  ["/img/page-1-light.png", "site/img/page-1-light.png", "image/png"],
  // For other pages and posts, which fetch them from here: no page of this site shows them
  ["/img/planet-1.png", "site/img/planet-1.png", "image/png"],
  ["/img/planet-1-phone.png", "site/img/planet-1-phone.png", "image/png"],
  ["/img/planet-2.png", "site/img/planet-2.png", "image/png"],
  ["/img/planet-2-phone.png", "site/img/planet-2-phone.png", "image/png"],
  ["/img/post-1.png", "site/img/post-1.png", "image/png"],
  // The card on a phone and the sky, one drawing for each width of window, for the front page and "On the Bridge"; and the morning's messages
  ["/img/phone-3-light.png", "site/img/phone-3-light.png", "image/png"],
  ["/img/phone-4-light.png", "site/img/phone-4-light.png", "image/png"],
  ["/img/phone-4-dark.png", "site/img/phone-4-dark.png", "image/png"],
  ["/img/phone-5-light.png", "site/img/phone-5-light.png", "image/png"],
  ["/img/sky-1-wide.svg", "site/img/sky-1-wide.svg", "image/svg+xml"],
  ["/img/sky-1-middle.svg", "site/img/sky-1-middle.svg", "image/svg+xml"],
  ["/img/sky-1-phone.svg", "site/img/sky-1-phone.svg", "image/svg+xml"],
  ["/img/sky-2-phone.svg", "site/img/sky-2-phone.svg", "image/svg+xml"],
  ["/img/sky-3-stars.svg", "site/img/sky-3-stars.svg", "image/svg+xml"],
  ["/img/globe-1.svg", "site/img/globe-1.svg", "image/svg+xml"],
  ["/img/sky-4-stars.svg", "site/img/sky-4-stars.svg", "image/svg+xml"],
  ["/img/globe-2.svg", "site/img/globe-2.svg", "image/svg+xml"],
  ["/img/lintel-1.svg", "site/img/lintel-1.svg", "image/svg+xml"],
  ["/img/console-2.svg", "site/img/console-2.svg", "image/svg+xml"],
  ["/img/console-3.svg", "site/img/console-3.svg", "image/svg+xml"],
  ["/img/lamp-1-off.svg", "site/img/lamp-1-off.svg", "image/svg+xml"],
  ["/img/lamp-1-lit.svg", "site/img/lamp-1-lit.svg", "image/svg+xml"],
  ["/img/whole-1.png", "site/img/whole-1.png", "image/png"],
  ["/img/whole-1-2x.png", "site/img/whole-1-2x.png", "image/png"],
  ["/img/whole-1-phone.png", "site/img/whole-1-phone.png", "image/png"],
  ["/img/slips-1-side.svg", "site/img/slips-1-side.svg", "image/svg+xml"],
  ["/img/slips-1-stack.svg", "site/img/slips-1-stack.svg", "image/svg+xml"],
  ["/img/slips-2-side.svg", "site/img/slips-2-side.svg", "image/svg+xml"],
  ["/img/slips-2-stack.svg", "site/img/slips-2-stack.svg", "image/svg+xml"],
  // The Directory listing's pictures: its carousel takes addresses, so they are served from here
  // directory/live/ holds the pictures already given to the listing, kept while it may show them
  ["/img/directory/board.png", "docs/img/main-light.png", "image/png"],
  ["/img/directory/what-moved.png", "directory/live/2-what-moved.png", "image/png"],
  ["/img/directory/dark-reply.png", "directory/live/4-dark-reply.png", "image/png"],
  ["/img/directory/sent.png", "directory/live/5-sent.png", "image/png"],
  ["/img/directory/board-2.png", "docs/img/main-2-light.png", "image/png"],
  ["/img/directory/what-moved-2.png", "directory/live/2-what-moved-2.png", "image/png"],
  ["/img/directory/dark-reply-2.png", "directory/live/4-dark-reply-2.png", "image/png"],
  ["/img/directory/sent-2.png", "directory/live/5-sent-2.png", "image/png"],
  ["/img/directory/board-3.png", "docs/img/main-3-light.png", "image/png"],
  ["/img/directory/what-moved-3.png", "directory/live/2-what-moved-3.png", "image/png"],
  ["/img/directory/dark-reply-3.png", "directory/live/4-dark-reply-3.png", "image/png"],
  ["/img/directory/sent-3.png", "directory/live/5-sent-3.png", "image/png"],
  ["/img/directory/board-4.png", "docs/img/main-5-light.png", "image/png"],
  ["/img/directory/what-moved-4.png", "directory/screenshots/2-what-moved-4.png", "image/png"],
  ["/img/directory/dark-reply-4.png", "directory/screenshots/4-dark-reply-4.png", "image/png"],
  ["/img/directory/sent-4.png", "directory/screenshots/5-sent-4.png", "image/png"]
];

// Read from disk, for server/local.mjs, the tests and the picture scripts. `root` is the repository's top, as a URL.
export const readFiles = root => Object.fromEntries(FILES.map(([path, file, type, step]) => {
  const bytes = readFileSync(new URL(file, root));
  return [path, { body: type.startsWith("text/") ? bytes.toString("utf8") : bytes, type, ...(step ? { step } : {}) }];
}));
