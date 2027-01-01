// How the first search shares one message between the pages by a member's own words and those by an AI's.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Looks, type Others, type Room, searchedFor, wholeFor } from "../src/searching.ts";

const QUESTION = "What is the charge for the permit?";
const at = (document: string) => ({ document, place: { kind: "pdf-page", page: 0 } });
/** The first bears the charge and the permit, and the fifth the permit and a fee. */
const OWN = ["m1", "m2", "m3", "m4", "m5", "m6"];
const FOUND: Readonly<Record<string, readonly string[]>> = {
  "charg*": ["m1"],
  "permit*": OWN,
  fee: ["a1", "a2", "m5"],
};
/** Every paper is one page of a hundred characters, and its title takes none: two pages are the member's own, and two more fit. */
const room: Room = { documents: 28, text: 400, own: 200, more: 8, sizeOf: (_, text) => text.length };

function record(total = 100) {
  const asked: string[] = [];
  const looks: Looks<"here"> = {
    search: async ({ ask }) => {
      const thing = ask.query.split(" (")[0] ?? "";
      asked.push(thing);
      const hits = (FOUND[thing] ?? []).map(at);
      const documents = hits.map(({ document }) => ({ document, name: "" }));
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
      return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
    },
    browse: async () => {
      const items = OWN.slice(0, total).map((id) => ({ id, name: "" }));
      return { ok: true, value: { items, total, unread: false } };
    },
    readText: async ({ document }) => {
      const unit = { place: at(document).place, text: document.padEnd(100, "."), says: "document" } as const;
      return { ok: true, value: { items: [unit], next: null } };
    },
  };
  return { looks, asked };
}
async function found(others: Others) {
  const { looks, asked } = record();
  const got = await searchedFor(QUESTION, "here", looks, room, null, others);
  assert.ok(got.ok);
  const unread = got.found.flatMap(({ document, isRead }) => (isRead ? [] : [document]));
  return { asked, papers: got.papers.map(({ document }) => document), unread, byAi: got.byAi, isCut: got.isCut };
}
const mayLook = () => true;

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("an AI's pages come behind the member's own share, those first that are nearest by the words of both", async () => {
  // By "fee" alone "a1" and "a2" would come before "m5", which has a word of the member's too.
  assert.deepEqual(await found({ words: ["fee"], mayLook }), {
    ...{ asked: ["charg*", "permit*", "fee"], papers: ["m1", "m2", "m5", "a1"] },
    ...{ unread: ["m3", "m4", "m6", "a2"], byAi: ["fee"], isCut: false },
  });
});

test("what an AI's words don't use goes back to the member's own, whether they find nothing or there are none", async () => {
  const papers = ["m1", "m2", "m3", "m4"];
  const unread = ["m5", "m6"];
  const none = { asked: ["charg*", "permit*"], papers, unread, byAi: [], isCut: false };
  assert.deepEqual(await found({ words: [], mayLook }), none);
  const unfit = { ...none, asked: [...none.asked, "lunch*"], byAi: ["lunch"] };
  assert.deepEqual(await found({ words: ["lunch", "permit"], mayLook }), unfit);
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("with no look left an AI's word is not searched, which is told, and the member's own pages are as they were", async () => {
  assert.deepEqual(await found({ words: ["fee"], mayLook: () => false }), {
    ...{ asked: ["charg*", "permit*"], papers: ["m1", "m2", "m3", "m4"] },
    ...{ unread: ["m5", "m6"], byAi: [], isCut: true },
  });
});

test("everything in scope goes in where it fits all of the message, and else nothing is searched yet", async () => {
  const fits = await wholeFor(QUESTION, "here", record(4).looks, room);
  assert.ok(fits?.ok && fits.isWhole);
  assert.equal(fits.papers.length, 4);
  const { looks, asked } = record(5);
  assert.deepEqual([await wholeFor(QUESTION, "here", looks, room), asked], [null, []]);
});
