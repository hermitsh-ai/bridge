// The made-up board as it stood the evening before: two of today's lines were not there yet, and two were still queued. The picture scripts
// show it first, so that "Since you last saw it: 2 new, 2 moved" is true of what the pictures show.
const NEW = ["double-booking-emails", "old-web-addresses"], MOVED = ["help-page-six", "german-help-pages"];
export const evening = board => {
  for (const id of [...NEW, ...MOVED]) if (!board.items.some(it => it.id === id)) throw new Error("no line " + id + " on the made-up board");
  return { ...board, asOf: "6:30 PM", items: board.items.filter(it => !NEW.includes(it.id)).map(it => MOVED.includes(it.id) ? { ...it, lane: "next" } : it) };
};
