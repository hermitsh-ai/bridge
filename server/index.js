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
import onTheBridge from "../site/on-the-bridge.html";
import favicon from "../site/favicon.ico";
import favicon32 from "../site/favicon-32.png";
import touchIcon from "../site/apple-touch-icon.png";
import main2Light from "../site/img/main-2-light.png";
import main2Dark from "../site/img/main-2-dark.png";
import main2Light2x from "../site/img/main-2-light-2x.png";
import main2Dark2x from "../site/img/main-2-dark-2x.png";
import main3Light from "../site/img/main-3-light.png";
import main3Dark from "../site/img/main-3-dark.png";
import main3Light2x from "../site/img/main-3-light-2x.png";
import main3Dark2x from "../site/img/main-3-dark-2x.png";
import main4Light from "../site/img/main-4-light.png";
import main4Dark from "../site/img/main-4-dark.png";
import main4Light2x from "../site/img/main-4-light-2x.png";
import main4Dark2x from "../site/img/main-4-dark-2x.png";
import main5Light from "../site/img/main-5-light.png";
import main5Light2x from "../site/img/main-5-light-2x.png";
import ogMain from "../site/img/og-main.png";
import ogMain2 from "../site/img/og-main-2.png";
import ogMain3 from "../site/img/og-main-3.png";
import ogMain4 from "../site/img/og-main-4.png";
import ogMain5 from "../site/img/og-main-5.png";
import ogMain6 from "../site/img/og-main-6.png";
import ogMain7 from "../site/img/og-main-7.png";
import ogMain8 from "../site/img/og-main-8.png";
import loop5Light from "../site/img/loop-5-light.gif";
import loop5Dark from "../site/img/loop-5-dark.gif";
import still5Light from "../site/img/loop-5-still-light.png";
import still5Dark from "../site/img/loop-5-still-dark.png";
import loop6Light from "../site/img/loop-6-light.gif";
import still6Light from "../site/img/loop-6-still-light.png";
import twoCard1 from "../site/img/two-card-1.png";
import twoPage1 from "../site/img/two-page-1.png";
import twoPage2 from "../site/img/two-page-2.png";
import page1 from "../site/img/page-1-light.png";
import planet1 from "../site/img/planet-1.png";
import planet1Phone from "../site/img/planet-1-phone.png";
import planet2 from "../site/img/planet-2.png";
import planet2Phone from "../site/img/planet-2-phone.png";
import post1 from "../site/img/post-1.png";
import post2 from "../site/img/post-2.png";
import post3 from "../site/img/post-3.png";
import phone3Light from "../site/img/phone-3-light.png";
import phone4Light from "../site/img/phone-4-light.png";
import phone4Dark from "../site/img/phone-4-dark.png";
import phone5Light from "../site/img/phone-5-light.png";
import sky1Wide from "../site/img/sky-1-wide.svg";
import sky1Middle from "../site/img/sky-1-middle.svg";
import sky1Phone from "../site/img/sky-1-phone.svg";
import sky2Phone from "../site/img/sky-2-phone.svg";
import sky3Stars from "../site/img/sky-3-stars.svg";
import globe1 from "../site/img/globe-1.svg";
import sky4Stars from "../site/img/sky-4-stars.svg";
import globe2 from "../site/img/globe-2.svg";
import lintel1 from "../site/img/lintel-1.svg";
import console2 from "../site/img/console-2.svg";
import console3 from "../site/img/console-3.svg";
import console4phone from "../site/img/console-4-phone.svg";
import pMain6Light from "../site/img/main-6-light.png";
import pMain6Light2x from "../site/img/main-6-light-2x.png";
import pLoop7Light from "../site/img/loop-7-light.gif";
import pLoop7StillLight from "../site/img/loop-7-still-light.png";
import pPhone6Light from "../site/img/phone-6-light.png";
import pWhole2 from "../site/img/whole-2.png";
import pWhole22x from "../site/img/whole-2-2x.png";
import pWhole2Phone from "../site/img/whole-2-phone.png";
import pPage2Light from "../site/img/page-2-light.png";
import pPlanet3 from "../site/img/planet-3.png";
import pPlanet3Phone from "../site/img/planet-3-phone.png";
import pOgMain9 from "../site/img/og-main-9.png";
import pOgMain10 from "../site/img/og-main-10.png";
import pOgMain11 from "../site/img/og-main-11.png";
import pOgMain12 from "../site/img/og-main-12.png";
import pSky5Phone from "../site/img/sky-5-phone.svg";
import pDirBoard5 from "../docs/img/whole-2-light.png";
import pDirWhatMoved5 from "../directory/screenshots/2-what-moved-5.png";
import pDirDarkReply5 from "../directory/screenshots/4-dark-reply-5.png";
import pDirSent5 from "../directory/screenshots/5-sent-5.png";
import lampOff1 from "../site/img/lamp-1-off.svg";
import lampLit1 from "../site/img/lamp-1-lit.svg";
import whole1 from "../site/img/whole-1.png";
import whole1x2 from "../site/img/whole-1-2x.png";
import whole1Phone from "../site/img/whole-1-phone.png";
import slips1Side from "../site/img/slips-1-side.svg";
import slips1Stack from "../site/img/slips-1-stack.svg";
import slips2Side from "../site/img/slips-2-side.svg";
import slips2Stack from "../site/img/slips-2-stack.svg";
import dirBoard from "../docs/img/main-light.png";
import dirWhatMoved from "../directory/live/2-what-moved.png";
import dirDarkReply from "../directory/live/4-dark-reply.png";
import dirSent from "../directory/live/5-sent.png";
import dirBoard2 from "../docs/img/main-2-light.png";
import dirWhatMoved2 from "../directory/live/2-what-moved-2.png";
import dirDarkReply2 from "../directory/live/4-dark-reply-2.png";
import dirSent2 from "../directory/live/5-sent-2.png";
import dirBoard3 from "../docs/img/main-3-light.png";
import dirWhatMoved3 from "../directory/live/2-what-moved-3.png";
import dirDarkReply3 from "../directory/live/4-dark-reply-3.png";
import dirSent3 from "../directory/live/5-sent-3.png";
import dirBoard4 from "../docs/img/main-5-light.png";
import dirWhatMoved4 from "../directory/live/2-what-moved-4.png";
import dirDarkReply4 from "../directory/live/4-dark-reply-4.png";
import dirSent4 from "../directory/live/5-sent-4.png";
import { handle } from "./mcp.js";

const files = {
  "/help": { body: help, type: "text/html; charset=utf-8" },
  "/on-the-bridge": { body: onTheBridge, type: "text/html; charset=utf-8", step: "tour" },
  "/favicon.ico": { body: favicon, type: "image/x-icon" },
  "/favicon-32.png": { body: favicon32, type: "image/png" },
  "/apple-touch-icon.png": { body: touchIcon, type: "image/png" },
  "/img/main-2-light.png": { body: main2Light, type: "image/png" },
  "/img/main-2-dark.png": { body: main2Dark, type: "image/png" },
  "/img/main-2-light-2x.png": { body: main2Light2x, type: "image/png" },
  "/img/main-2-dark-2x.png": { body: main2Dark2x, type: "image/png" },
  "/img/main-3-light.png": { body: main3Light, type: "image/png" },
  "/img/main-3-dark.png": { body: main3Dark, type: "image/png" },
  "/img/main-3-light-2x.png": { body: main3Light2x, type: "image/png" },
  "/img/main-3-dark-2x.png": { body: main3Dark2x, type: "image/png" },
  "/img/main-4-light.png": { body: main4Light, type: "image/png" },
  "/img/main-4-dark.png": { body: main4Dark, type: "image/png" },
  "/img/main-4-light-2x.png": { body: main4Light2x, type: "image/png" },
  "/img/main-4-dark-2x.png": { body: main4Dark2x, type: "image/png" },
  "/img/main-5-light.png": { body: main5Light, type: "image/png" },
  "/img/main-5-light-2x.png": { body: main5Light2x, type: "image/png" },
  "/img/og-main.png": { body: ogMain, type: "image/png" },
  "/img/og-main-2.png": { body: ogMain2, type: "image/png" },
  "/img/og-main-3.png": { body: ogMain3, type: "image/png" },
  "/img/og-main-4.png": { body: ogMain4, type: "image/png" },
  "/img/og-main-5.png": { body: ogMain5, type: "image/png" },
  "/img/og-main-6.png": { body: ogMain6, type: "image/png" },
  "/img/og-main-7.png": { body: ogMain7, type: "image/png" },
  "/img/og-main-8.png": { body: ogMain8, type: "image/png" },
  "/img/loop-5-light.gif": { body: loop5Light, type: "image/gif" },
  "/img/loop-5-dark.gif": { body: loop5Dark, type: "image/gif" },
  "/img/loop-5-still-light.png": { body: still5Light, type: "image/png" },
  "/img/loop-5-still-dark.png": { body: still5Dark, type: "image/png" },
  "/img/loop-6-light.gif": { body: loop6Light, type: "image/gif" },
  "/img/loop-6-still-light.png": { body: still6Light, type: "image/png" },
  "/img/two-card-1.png": { body: twoCard1, type: "image/png" },
  "/img/two-page-1.png": { body: twoPage1, type: "image/png" },
  "/img/two-page-2.png": { body: twoPage2, type: "image/png" },
  "/img/page-1-light.png": { body: page1, type: "image/png" },
  "/img/planet-1.png": { body: planet1, type: "image/png" },
  "/img/planet-1-phone.png": { body: planet1Phone, type: "image/png" },
  "/img/planet-2.png": { body: planet2, type: "image/png" },
  "/img/planet-2-phone.png": { body: planet2Phone, type: "image/png" },
  "/img/post-1.png": { body: post1, type: "image/png" },
  "/img/post-2.png": { body: post2, type: "image/png" },
  "/img/post-3.png": { body: post3, type: "image/png" },
  "/img/phone-3-light.png": { body: phone3Light, type: "image/png" },
  "/img/phone-4-light.png": { body: phone4Light, type: "image/png" },
  "/img/phone-4-dark.png": { body: phone4Dark, type: "image/png" },
  "/img/phone-5-light.png": { body: phone5Light, type: "image/png" },
  "/img/sky-1-wide.svg": { body: sky1Wide, type: "image/svg+xml" },
  "/img/sky-1-middle.svg": { body: sky1Middle, type: "image/svg+xml" },
  "/img/sky-1-phone.svg": { body: sky1Phone, type: "image/svg+xml" },
  "/img/sky-2-phone.svg": { body: sky2Phone, type: "image/svg+xml" },
  "/img/sky-3-stars.svg": { body: sky3Stars, type: "image/svg+xml" },
  "/img/globe-1.svg": { body: globe1, type: "image/svg+xml" },
  "/img/sky-4-stars.svg": { body: sky4Stars, type: "image/svg+xml" },
  "/img/globe-2.svg": { body: globe2, type: "image/svg+xml" },
  "/img/lintel-1.svg": { body: lintel1, type: "image/svg+xml" },
  "/img/console-2.svg": { body: console2, type: "image/svg+xml" },
  "/img/console-3.svg": { body: console3, type: "image/svg+xml" },
  "/img/console-4-phone.svg": { body: console4phone, type: "image/svg+xml" },
  "/img/main-6-light.png": { body: pMain6Light, type: "image/png" },
  "/img/main-6-light-2x.png": { body: pMain6Light2x, type: "image/png" },
  "/img/loop-7-light.gif": { body: pLoop7Light, type: "image/gif" },
  "/img/loop-7-still-light.png": { body: pLoop7StillLight, type: "image/png" },
  "/img/phone-6-light.png": { body: pPhone6Light, type: "image/png" },
  "/img/whole-2.png": { body: pWhole2, type: "image/png" },
  "/img/whole-2-2x.png": { body: pWhole22x, type: "image/png" },
  "/img/whole-2-phone.png": { body: pWhole2Phone, type: "image/png" },
  "/img/page-2-light.png": { body: pPage2Light, type: "image/png" },
  "/img/planet-3.png": { body: pPlanet3, type: "image/png" },
  "/img/planet-3-phone.png": { body: pPlanet3Phone, type: "image/png" },
  "/img/og-main-9.png": { body: pOgMain9, type: "image/png" },
  "/img/og-main-10.png": { body: pOgMain10, type: "image/png" },
  "/img/og-main-11.png": { body: pOgMain11, type: "image/png" },
  "/img/og-main-12.png": { body: pOgMain12, type: "image/png" },
  "/img/sky-5-phone.svg": { body: pSky5Phone, type: "image/svg+xml" },
  "/img/directory/board-5.png": { body: pDirBoard5, type: "image/png" },
  "/img/directory/what-moved-5.png": { body: pDirWhatMoved5, type: "image/png" },
  "/img/directory/dark-reply-5.png": { body: pDirDarkReply5, type: "image/png" },
  "/img/directory/sent-5.png": { body: pDirSent5, type: "image/png" },
  "/img/lamp-1-off.svg": { body: lampOff1, type: "image/svg+xml" },
  "/img/lamp-1-lit.svg": { body: lampLit1, type: "image/svg+xml" },
  "/img/whole-1.png": { body: whole1, type: "image/png" },
  "/img/whole-1-2x.png": { body: whole1x2, type: "image/png" },
  "/img/whole-1-phone.png": { body: whole1Phone, type: "image/png" },
  "/img/slips-1-side.svg": { body: slips1Side, type: "image/svg+xml" },
  "/img/slips-1-stack.svg": { body: slips1Stack, type: "image/svg+xml" },
  "/img/slips-2-side.svg": { body: slips2Side, type: "image/svg+xml" },
  "/img/slips-2-stack.svg": { body: slips2Stack, type: "image/svg+xml" },
  "/img/directory/board.png": { body: dirBoard, type: "image/png" },
  "/img/directory/what-moved.png": { body: dirWhatMoved, type: "image/png" },
  "/img/directory/dark-reply.png": { body: dirDarkReply, type: "image/png" },
  "/img/directory/sent.png": { body: dirSent, type: "image/png" },
  "/img/directory/board-2.png": { body: dirBoard2, type: "image/png" },
  "/img/directory/what-moved-2.png": { body: dirWhatMoved2, type: "image/png" },
  "/img/directory/dark-reply-2.png": { body: dirDarkReply2, type: "image/png" },
  "/img/directory/sent-2.png": { body: dirSent2, type: "image/png" },
  "/img/directory/board-3.png": { body: dirBoard3, type: "image/png" },
  "/img/directory/what-moved-3.png": { body: dirWhatMoved3, type: "image/png" },
  "/img/directory/dark-reply-3.png": { body: dirDarkReply3, type: "image/png" },
  "/img/directory/sent-3.png": { body: dirSent3, type: "image/png" },
  "/img/directory/board-4.png": { body: dirBoard4, type: "image/png" },
  "/img/directory/what-moved-4.png": { body: dirWhatMoved4, type: "image/png" },
  "/img/directory/dark-reply-4.png": { body: dirDarkReply4, type: "image/png" },
  "/img/directory/sent-4.png": { body: dirSent4, type: "image/png" }
};

export default { fetch: (request, env) => handle(request, { card, preview, previewData, landing, logo, llms, feedback, privacy, files }, env) };
