// How many papers a first message takes by a member's own words, and how many more by an AI's.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Looks, type Room, searchedFor } from "../src/searching.ts";

const at = (document: string) => ({ document, place: { kind: "pdf-page", page: 0 } });
const FOUND: Readonly<Record<string, readonly string[]>> = { "permit*": ["m1", "m2", "m3", "m4"], fee: ["a1", "a2"] };
/** Every paper is one page of a hundred characters. */
const looks: Looks<"here"> = {
  search: async ({ ask }) => {
    const hits = (FOUND[ask.query.split(" (")[0] ?? ""] ?? []).map(at);
    const documents = hits.map(({ document }) => ({ document, name: "" }));
    const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
    return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
  },
  browse: async () => ({ ok: true, value: { items: [], total: 100, unread: false } }),
  readText: async ({ document }) => {
    const unit = { place: at(document).place, text: document.padEnd(100, "."), says: "document" } as const;
    return { ok: true, value: { items: [unit], next: null } };
  },
};
/** So many places for the member's papers and one more for the AI's, and characters enough for all of them. */
async function papersWith(own: number, documents = 2) {
  const room: Room = { documents, more: 1, text: 1_000, own, sizeOf: (_, text) => text.length };
  const others = { words: ["fee"], mayLook: () => true };
  const got = await searchedFor("Which permit?", "here", looks, room, null, others);
  return got.ok ? got.papers.map(({ document }) => document) : assert.fail(got.code);
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a paper by an AI's words comes beside all that the member's own bring, and takes the place of none", async () => {
  assert.deepEqual(await papersWith(600), ["m1", "m2", "a1"]);
  // With characters for one page first, the member's second place stays free until the AI's page is in.
  assert.deepEqual(await papersWith(100), ["m1", "a1", "m2"]);
});

test("places that the member's words leave free go to an AI's too", async () => {
  // Four of the five are taken. One paper comes by the place of its own, and the other by the fifth.
  assert.deepEqual(await papersWith(600, 5), ["m1", "m2", "m3", "m4", "a1", "a2"]);
});
