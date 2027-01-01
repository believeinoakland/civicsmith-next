// The second look for a question's pages: by other words, and among what the first one had no room for.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Looks, type Room, searchedFor } from "../src/searching.ts";
import { type Left, searchedFurther } from "../src/searching-further.ts";

const PAPERS: Readonly<Record<string, { readonly name: string; readonly pages: readonly string[] }>> = {
  a: { name: "Minutes", pages: ["The lamps were discussed."] },
  b: { name: "Invoice", pages: ["Two light poles were mended.", "Paid."] },
  c: { name: "Letter", pages: ["The lamps again."] },
};
const at = (document: string, page: number) => ({ document, place: { kind: "pdf-page", page } });
const FOUND: Readonly<Record<string, readonly ReturnType<typeof at>[]>> = {
  "lamp*": [at("a", 0), at("c", 0)],
  "(light* pole*)": [at("a", 0), at("b", 0)],
};
const QUESTION = "Did the lamps work?";
const room = (documents: number): Room => ({
  ...{ documents, text: 10_000 },
  sizeOf: (title, text) => title.length + text.length,
});
function record() {
  const asked: string[] = [];
  const looks: Looks<"here"> = {
    search: async ({ ask }) => {
      asked.push(ask.query);
      const hits = FOUND[ask.query.split(" (")[0] ?? ""] ?? [];
      const documents = hits.map(({ document }) => ({ document, name: PAPERS[document]?.name ?? null }));
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
      return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
    },
    browse: async () => ({ ok: true, value: { items: [], total: 100, unread: false } }),
    readText: async ({ document, from, limit }) => {
      const first = from !== null && "place" in from ? (from.place.page ?? 0) : 0;
      const units = (PAPERS[document]?.pages ?? []).map((text, page) => ({
        ...{ place: at(document, page).place, text },
        says: "document" as const,
      }));
      return { ok: true, value: { items: units.slice(first, first + limit), next: null } };
    },
  };
  return { looks, asked };
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a second look hands over new pages alone, and tells what neither look had room for", async () => {
  const { looks, asked } = record();
  // The first has room for one paper, and leaves the other with its title.
  const first = await searchedFor(QUESTION, "here", looks, room(1));
  assert.ok(first.ok);
  assert.deepEqual(
    first.found.map(({ document, title, isRead }) => [document, title, isRead]),
    [
      ["a", "Minutes", true],
      ["c", "Letter", false],
    ],
  );
  asked.length = 0;
  // Of the invoice its second page was read already.
  const left: Left = {
    unread: [{ ...at("c", 0), title: "Letter" }],
    read: ["a", "b"].map((document, page) => `${document} [["kind","pdf-page"],["page",${page}]]`),
  };
  const words = ["light poles", "lamps", "the"];
  const further = await searchedFurther(QUESTION, words, left, "here", looks, room(1), () => true);
  // What the question has itself, or what finds nothing by itself, isn't searched again.
  assert.deepEqual(asked, ["(light* pole*) ((light* pole*) OR lamp* OR work*)"]);
  assert.deepEqual(
    further.papers.map(({ document, title, pages }) => [document, title, pages.map(({ text }) => text)]),
    [["b", "Invoice", ["Two light poles were mended."]]],
  );
  assert.deepEqual([further.words, further.unread], [["light poles"], [{ ...at("c", 0), title: "Letter" }]]);
  assert.deepEqual([further.isMore, further.isCut, further.isUnread], [false, false, false]);
  // Without a word more, what was left goes in by its own title.
  const without = await searchedFurther(QUESTION, [], left, "here", looks, room(1), () => true);
  assert.deepEqual(
    without.papers.map(({ document, title }) => [document, title]),
    [["c", "Letter"]],
  );
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("with no look left nothing is asked, and the word that wasn't searched is told as a search not made", async () => {
  const { looks, asked } = record();
  const left: Left = { unread: [{ ...at("c", 0), title: "Letter" }], read: [] };
  const further = await searchedFurther(QUESTION, ["bulbs"], left, "here", looks, room(1), () => false);
  assert.deepEqual([asked, further.papers, further.words, further.isCut], [[], [], [], true]);
  assert.equal(further.unread.length, 1);
});
