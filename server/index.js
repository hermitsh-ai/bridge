// The Worker: hands each request to mcp.js with the card's page and the pages that introduce it, bundled as text, and
// the picture for link previews (og:image), bundled as bytes. tools/pictures.mjs makes it.
import card from "../card/card.html";
import preview from "../card/preview.html";
import previewData from "../card/preview-data.js";
import landing from "../site/landing.html";
import logo from "../site/logo.svg";
import llms from "../site/llms.txt";
import feedback from "../site/feedback.html";
import privacy from "../site/privacy.html";
import og from "../site/og.png";
import { handle } from "./mcp.js";

export default { fetch: (request, env) => handle(request, { card, preview, previewData, landing, logo, og, llms, feedback, privacy }, env) };
