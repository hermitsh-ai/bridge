// The Worker: hands each request to mcp.js with the card's page and the pages that introduce it, bundled as text, and
// the first picture for link previews (og:image, now replaced by /img/og-board.png and kept as it was), bundled as bytes. tools/pictures.mjs makes it. The further pages and
// pictures are the ones server/files.mjs lists, at the same addresses: a test keeps the two in step.
import card from "../card/card.html";
import preview from "../card/preview.html";
import previewData from "../card/preview-data.js";
import landing from "../site/landing.html";
import logo from "../site/logo.svg";
import llms from "../site/llms.txt";
import feedback from "../site/feedback.html";
import privacy from "../site/privacy.html";
import og from "../site/og.png";
import help from "../site/help.html";
import favicon from "../site/favicon.ico";
import favicon32 from "../site/favicon-32.png";
import touchIcon from "../site/apple-touch-icon.png";
import boardLight from "../site/img/board-light.png";
import boardDark from "../site/img/board-dark.png";
import boardLight2x from "../site/img/board-light-2x.png";
import boardDark2x from "../site/img/board-dark-2x.png";
import ogBoard from "../site/img/og-board.png";
import loop2Light from "../site/img/loop-2-light.gif";
import loop2Dark from "../site/img/loop-2-dark.gif";
import still2Light from "../site/img/loop-2-still-light.png";
import still2Dark from "../site/img/loop-2-still-dark.png";
import cardLight from "../site/img/card-light.png";
import cardDark from "../site/img/card-dark.png";
import loopLight from "../site/img/loop-light.gif";
import loopDark from "../site/img/loop-dark.gif";
import stillLight from "../site/img/loop-still-light.png";
import stillDark from "../site/img/loop-still-dark.png";
import { handle } from "./mcp.js";

const files = {
  "/help": { body: help, type: "text/html; charset=utf-8" },
  "/favicon.ico": { body: favicon, type: "image/x-icon" },
  "/favicon-32.png": { body: favicon32, type: "image/png" },
  "/apple-touch-icon.png": { body: touchIcon, type: "image/png" },
  "/img/board-light.png": { body: boardLight, type: "image/png" },
  "/img/board-dark.png": { body: boardDark, type: "image/png" },
  "/img/board-light-2x.png": { body: boardLight2x, type: "image/png" },
  "/img/board-dark-2x.png": { body: boardDark2x, type: "image/png" },
  "/img/og-board.png": { body: ogBoard, type: "image/png" },
  "/img/loop-2-light.gif": { body: loop2Light, type: "image/gif" },
  "/img/loop-2-dark.gif": { body: loop2Dark, type: "image/gif" },
  "/img/loop-2-still-light.png": { body: still2Light, type: "image/png" },
  "/img/loop-2-still-dark.png": { body: still2Dark, type: "image/png" },
  "/img/card-light.png": { body: cardLight, type: "image/png" },
  "/img/card-dark.png": { body: cardDark, type: "image/png" },
  "/img/loop-light.gif": { body: loopLight, type: "image/gif" },
  "/img/loop-dark.gif": { body: loopDark, type: "image/gif" },
  "/img/loop-still-light.png": { body: stillLight, type: "image/png" },
  "/img/loop-still-dark.png": { body: stillDark, type: "image/png" }
};

export default { fetch: (request, env) => handle(request, { card, preview, previewData, landing, logo, og, llms, feedback, privacy, files }, env) };
