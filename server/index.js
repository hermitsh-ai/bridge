// The Worker: hands each request to mcp.js with the card's page and the pages that introduce it, bundled as text. The further pages
// and pictures are the ones server/files.mjs lists, at the same addresses: a test keeps the two in step.
import card from "../card/card.html";
import preview from "../card/preview.html";
import previewData from "../card/preview-data.js";
import landing from "../site/landing.html";
import logo from "../site/logo.svg";
import llms from "../site/llms.txt";
import feedback from "../site/feedback.html";
import privacy from "../site/privacy.html";
import help from "../site/help.html";
import favicon from "../site/favicon.ico";
import favicon32 from "../site/favicon-32.png";
import touchIcon from "../site/apple-touch-icon.png";
import mainLight from "../site/img/main-light.png";
import mainDark from "../site/img/main-dark.png";
import mainLight2x from "../site/img/main-light-2x.png";
import mainDark2x from "../site/img/main-dark-2x.png";
import ogMain from "../site/img/og-main.png";
import ogMain2 from "../site/img/og-main-2.png";
import loop3Light from "../site/img/loop-3-light.gif";
import loop3Dark from "../site/img/loop-3-dark.gif";
import still3Light from "../site/img/loop-3-still-light.png";
import still3Dark from "../site/img/loop-3-still-dark.png";
import dirBoard from "../docs/img/main-light.png";
import dirWhatMoved from "../directory/screenshots/2-what-moved.png";
import dirDarkReply from "../directory/screenshots/4-dark-reply.png";
import dirSent from "../directory/screenshots/5-sent.png";
import { handle } from "./mcp.js";

const files = {
  "/help": { body: help, type: "text/html; charset=utf-8" },
  "/favicon.ico": { body: favicon, type: "image/x-icon" },
  "/favicon-32.png": { body: favicon32, type: "image/png" },
  "/apple-touch-icon.png": { body: touchIcon, type: "image/png" },
  "/img/main-light.png": { body: mainLight, type: "image/png" },
  "/img/main-dark.png": { body: mainDark, type: "image/png" },
  "/img/main-light-2x.png": { body: mainLight2x, type: "image/png" },
  "/img/main-dark-2x.png": { body: mainDark2x, type: "image/png" },
  "/img/og-main.png": { body: ogMain, type: "image/png" },
  "/img/og-main-2.png": { body: ogMain2, type: "image/png" },
  "/img/loop-3-light.gif": { body: loop3Light, type: "image/gif" },
  "/img/loop-3-dark.gif": { body: loop3Dark, type: "image/gif" },
  "/img/loop-3-still-light.png": { body: still3Light, type: "image/png" },
  "/img/loop-3-still-dark.png": { body: still3Dark, type: "image/png" },
  "/img/directory/board.png": { body: dirBoard, type: "image/png" },
  "/img/directory/what-moved.png": { body: dirWhatMoved, type: "image/png" },
  "/img/directory/dark-reply.png": { body: dirDarkReply, type: "image/png" },
  "/img/directory/sent.png": { body: dirSent, type: "image/png" }
};

export default { fetch: (request, env) => handle(request, { card, preview, previewData, landing, logo, llms, feedback, privacy, files }, env) };
