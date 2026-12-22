// The Worker: hands each request to mcp.js with the card's page and the pages that introduce it, bundled as text, and
// the picture for link previews (og:image), bundled as bytes. tools/pictures.mjs makes it. The further pages and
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
  "/img/card-light.png": { body: cardLight, type: "image/png" },
  "/img/card-dark.png": { body: cardDark, type: "image/png" },
  "/img/loop-light.gif": { body: loopLight, type: "image/gif" },
  "/img/loop-dark.gif": { body: loopDark, type: "image/gif" },
  "/img/loop-still-light.png": { body: stillLight, type: "image/png" },
  "/img/loop-still-dark.png": { body: stillDark, type: "image/png" }
};

export default { fetch: (request, env) => handle(request, { card, preview, previewData, landing, logo, og, llms, feedback, privacy, files }, env) };
