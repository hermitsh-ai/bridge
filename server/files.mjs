// The connector site's further pages and pictures, served through assets.files in server/rpc.js: the address, the file
// in this repository, and its type. server/index.js imports the same files for the Worker; a test keeps the two in step.
// The pictures are the README's own, under the same rule: a picture never changes under a name once given out.
import { readFileSync } from "node:fs";

export const FILES = [
  ["/help", "site/help.html", "text/html; charset=utf-8"]
];

// Read from disk, for server/local.mjs, the tests and the picture scripts. `root` is the repository's top, as a URL.
export const readFiles = root => Object.fromEntries(FILES.map(([path, file, type]) => {
  const bytes = readFileSync(new URL(file, root));
  return [path, { body: type.startsWith("text/") ? bytes.toString("utf8") : bytes, type }];
}));
