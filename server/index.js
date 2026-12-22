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
import { handle } from "./mcp.js";

const files = {
  "/help": { body: help, type: "text/html; charset=utf-8" }
};

export default { fetch: (request, env) => handle(request, { card, preview, previewData, landing, logo, og, llms, feedback, privacy, files }, env) };
