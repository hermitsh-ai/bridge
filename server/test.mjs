// node server/test.mjs — speaks MCP to the connector without deploying it.
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { handle, CARD_URI } from "./mcp.js";

const card = readFileSync(new URL("../card/card.html", import.meta.url), "utf8");
let id = 0;
const rpc = async (method, params) => (await (await handle(new Request("https://x/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }) }), card)).json());

const init = await rpc("initialize", { protocolVersion: "2025-06-18" });
assert.equal(init.result.protocolVersion, "2025-06-18");
assert.match(init.result.instructions, /Board replies/);
assert.equal((await handle(new Request("https://x/mcp", { method: "POST", body: JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" }) }), card)).status, 202);

const tools = await rpc("tools/list");
assert.equal(tools.result.tools[0].name, "show_board");
assert.equal(tools.result.tools[0]._meta.ui.resourceUri, CARD_URI);
const page = await rpc("resources/read", { uri: CARD_URI });
assert.ok(page.result.contents[0].text.startsWith("<!DOCTYPE html>"));

const good = await rpc("tools/call", { name: "show_board", arguments: { label: "L", url: "javascript:alert(1)", teams: ["A", { name: "B", short: "b" }], items: [
  { id: "a", lane: "you", title: "Do A", team: "A", next: "now" },
  { id: "a", lane: "now", title: "again" },
  { id: "b", lane: "later", title: "bad lane" },
  { id: "c", lane: "done", title: "C" } ] } });
const board = good.result.structuredContent.board;
assert.deepEqual(board.items.map(i => i.id), ["a", "c"]);
assert.equal(board.url, undefined);
assert.equal(board.teams.length, 2);
assert.match(good.result.content[0].text, /2 lines, 1 waiting/);
assert.match(good.result.content[0].text, /used twice/);

assert.equal((await rpc("tools/call", { name: "show_board", arguments: {} })).result.isError, true);
assert.equal((await rpc("nope")).error.code, -32601);
assert.equal((await handle(new Request("https://x/mcp"), card)).status, 405);
console.log("ok: the connector answers as it should");
