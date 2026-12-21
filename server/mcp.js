// Who's on what, as a connector: one tool, "show_board", and the card that shows the board in the chat.
// The server keeps nothing. Claude sends the board as it stands; the card shows it; replies go from the card
// straight into the chat as the person's own message and never come back here.

export const CARD_VERSION = "0.2.0";
export const CARD_URI = `ui://whos-on-what/card-${CARD_VERSION}.html`;
const CARD_MIME = "text/html;profile=mcp-app";
const PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26"];
const LANES = ["you", "now", "next", "auto", "done"];

const INSTRUCTIONS = `Who's on what shows the person you work for, as one card in the chat, who is working on what: what needs them, what is being worked on now, what is next, what runs on its own and what is done. Use "show_board" when they ask where things stand ("what's on my plate", "where are we", "status"), when something starts waiting on them, and after a change they should see. Send the whole board each time, as it stands now: the card shows only what you send, and this server keeps nothing between calls. If you keep a Who's on what board page (the plugin's skill), read its lines first and send those.

Fill the "you" lane only from where the step really sits (the message, thread, document or chat that is waiting on them), read in this turn, never from memory. Say exactly what they must do in "next". Use "must" for a step only they can take somewhere you can't reach: a sign-in, a signature, a payment, a button in another chat.

After calling "show_board", say one short line and stop: don't repeat the board in text. Replies typed on the card arrive as the person's next message, starting "Board replies (n):", one line per reply, each naming its line's id in square brackets, or "New:" for something not tied to a line. Handle each one, then show the board again if it changed for them. A reply settles what its line asked and nothing else; for anything that sends, spends, publishes, deletes or signs, confirm in the chat first.`;

const SHOW = {
  name: "show_board",
  title: "Show the board",
  description: "Show the person the whole status board as one card in the chat: what needs them first, then what is being worked on, what is next, what runs on its own and what is done. Replies typed on the card come back as their next message, starting \"Board replies\".",
  inputSchema: {
    type: "object",
    required: ["items"],
    properties: {
      label: { type: "string", description: "The project or piece of work the board is for, such as \"Spring newsletter\"." },
      headline: { type: "string", description: "The single most important thing right now, in one short sentence." },
      sub: { type: "string", description: "A softer second half of that sentence." },
      coordinator: { type: "string", description: "Who replies go to, as it reads in a sentence: \"Ask or tell ___ something\". Default: Claude." },
      asOf: { type: "string", description: "When the board was read, as the person would say it: \"10:42 AM\"." },
      url: { type: "string", description: "The https link to the live board page, if there is one." },
      teams: { type: "array", description: "The teams in the order the person thinks of them.", items: { anyOf: [{ type: "string" }, { type: "object", required: ["name"], properties: {
        name: { type: "string" }, short: { type: "string", description: "The label on a line." }, chat: { type: "string", description: "The name in \"Only you, in the ___ chat\"." } } }] } },
      items: { type: "array", description: "Every line on the board.", items: { type: "object", required: ["id", "lane", "title"], properties: {
        id: { type: "string", pattern: "^[A-Za-z0-9_.-]{1,60}$", description: "Stays the same for a line from one showing to the next." },
        lane: { type: "string", enum: LANES, description: "you: waiting on the person. now: being worked on. next: queued. auto: runs on its own. done: finished." },
        title: { type: "string", description: "The line itself, short and plain." },
        team: { type: "string", description: "Who is on it: one team, or several joined with +." },
        next: { type: "string", description: "The next step, shown when the line is open." },
        must: { type: "string", description: "A step only the person can take, somewhere the board can't reach." },
        by: { type: "string", description: "Who asked for it." },
        order: { type: "number", description: "Its place in its lane, lowest first." }
      } } }
    }
  },
  annotations: { title: "Show the board", readOnlyHint: true, openWorldHint: false },
  _meta: { ui: { resourceUri: CARD_URI } }
};

const isObj = v => !!v && typeof v === "object" && !Array.isArray(v);
const text = v => typeof v === "string" && v.trim() !== "";
const cut = (v, n) => String(v).trim().slice(0, n);
const ID = /^[A-Za-z0-9_.-]{1,60}$/;

// Keeps what the card can show and says what was wrong with the rest, so Claude can fix it and show it again.
export function check(args) {
  const problems = [], items = [], ids = new Set();
  if (!isObj(args) || !Array.isArray(args.items)) return { problems: ["give an object with items, the board's lines"], board: null };
  for (const [i, it] of args.items.slice(0, 200).entries()) {
    const name = `line ${isObj(it) && text(it.id) ? it.id : i + 1}`;
    if (!isObj(it) || !text(it.title)) { problems.push(`${name} has no title`); continue; }
    if (!ID.test(it.id ?? "")) { problems.push(`${name}: its id must be 1 to 60 letters, digits, ., _ or -`); continue; }
    if (ids.has(it.id)) { problems.push(`line id "${it.id}" is used twice; the second one is not shown`); continue; }
    if (!LANES.includes(it.lane)) { problems.push(`${name}: lane must be one of ${LANES.join(", ")}`); continue; }
    ids.add(it.id);
    const out = { id: it.id, lane: it.lane, title: cut(it.title, 200) };
    for (const [k, n] of [["team", 120], ["next", 500], ["must", 500], ["by", 80]]) if (text(it[k])) out[k] = cut(it[k], n);
    if (typeof it.order === "number" && Number.isFinite(it.order)) out.order = it.order;
    items.push(out);
  }
  if (args.items.length > 200) problems.push("only the first 200 lines are shown");
  const board = { items };
  for (const [k, n] of [["label", 80], ["headline", 200], ["sub", 200], ["coordinator", 60], ["asOf", 40]]) if (text(args[k])) board[k] = cut(args[k], n);
  if (text(args.url)) { if (/^https:\/\/[^\s]+$/.test(args.url.trim())) board.url = cut(args.url, 500); else problems.push("url must be an https link; it is left out"); }
  if (Array.isArray(args.teams)) board.teams = args.teams.slice(0, 40).map(t => typeof t === "string" ? { name: t } : isObj(t) ? t : {}).filter(t => text(t.name))
    .map(t => ({ name: cut(t.name, 60), ...(text(t.short) ? { short: cut(t.short, 20) } : {}), ...(text(t.chat) ? { chat: cut(t.chat, 60) } : {}) }));
  return { problems, board };
}

function show(args) {
  const { problems, board } = check(args);
  if (!board) return { isError: true, content: [{ type: "text", text: `The card has nothing to show. Fix this and call show_board again: ${problems.join("; ")}.` }] };
  const you = board.items.filter(it => it.lane === "you").length;
  const said = [`The card is showing the board to the person: ${board.items.length} line${board.items.length === 1 ? "" : "s"}, ${you} waiting on them. Say one short line and stop: don't repeat the board. Replies typed on the card arrive as their next message, starting "Board replies".`];
  if (problems.length) said.push(`Left out or worth fixing: ${problems.join("; ")}.`);
  return { content: [{ type: "text", text: said.join(" ") }], structuredContent: { board } };
}

const ok = (id, result) => ({ jsonrpc: "2.0", id, result });
const fail = (id, code, message) => ({ jsonrpc: "2.0", id, error: { code, message } });

/** One JSON-RPC message in, its answer out (or null for a notification). */
export function answer(msg, card) {
  if (!isObj(msg) || msg.jsonrpc !== "2.0" || typeof msg.method !== "string") return fail(msg?.id ?? null, -32600, "Not a JSON-RPC request.");
  if (msg.id === undefined || msg.id === null) return null;
  const p = isObj(msg.params) ? msg.params : {};
  switch (msg.method) {
    case "initialize":
      return ok(msg.id, {
        protocolVersion: PROTOCOLS.includes(p.protocolVersion) ? p.protocolVersion : PROTOCOLS[0],
        capabilities: { tools: {}, resources: {} },
        serverInfo: { name: "whos-on-what", title: "Who's on what", version: CARD_VERSION, websiteUrl: "https://hermitsh.ai" },
        instructions: INSTRUCTIONS
      });
    case "ping":
      return ok(msg.id, {});
    case "tools/list":
      return ok(msg.id, { tools: [SHOW] });
    case "tools/call":
      if (p.name !== "show_board") return fail(msg.id, -32602, `There is no tool named ${String(p.name).slice(0, 60)}.`);
      return ok(msg.id, show(p.arguments));
    case "resources/list":
      return ok(msg.id, { resources: [{ uri: CARD_URI, name: "Who's on what card", mimeType: CARD_MIME }] });
    case "resources/templates/list":
      return ok(msg.id, { resourceTemplates: [] });
    case "resources/read":
      if (typeof p.uri !== "string" || !p.uri.startsWith("ui://whos-on-what/")) return fail(msg.id, -32002, "There is no such resource.");
      return ok(msg.id, { contents: [{ uri: p.uri, mimeType: CARD_MIME, text: card, _meta: { ui: { prefersBorder: true } } }] });
    case "prompts/list":
      return ok(msg.id, { prompts: [] });
    default:
      return fail(msg.id, -32601, `Method not found: ${msg.method.slice(0, 60)}`);
  }
}

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": "*" } });

/** The connector's endpoint: MCP over HTTP, one JSON answer per POST. Nothing is stored and nothing is logged. */
export async function handle(request, card) {
  const url = new URL(request.url);
  if (url.pathname !== "/mcp") {
    if (url.pathname === "/") return Response.redirect("https://github.com/hermitsh-ai/whos-on-what", 302);
    return new Response("Not found", { status: 404 });
  }
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-methods": "POST, OPTIONS", "access-control-allow-headers": "content-type, accept, mcp-protocol-version, mcp-session-id, authorization", "access-control-max-age": "86400" } });
  if (request.method !== "POST") return new Response("Send MCP requests with POST.", { status: 405, headers: { allow: "POST, OPTIONS" } });
  if (Number(request.headers.get("content-length") || 0) > 300000) return json(fail(null, -32600, "That is too large."), 413);
  let body;
  try { body = JSON.parse((await request.text()).slice(0, 300001)); } catch { return json(fail(null, -32700, "That isn't JSON."), 400); }
  if (Array.isArray(body)) {
    const out = body.slice(0, 20).map(m => answer(m, card)).filter(Boolean);
    return out.length ? json(out) : new Response(null, { status: 202 });
  }
  const out = answer(body, card);
  return out ? json(out) : new Response(null, { status: 202 });
}
