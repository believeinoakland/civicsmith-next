// Whether the page that completes an answer comes into the message, over invented papers in the form that real ones have: lines that
// break within a sentence, and an item of a meeting that goes on over several pages. No AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Hit, keyOf, type Looks, type Room, searchedFor } from "../src/searching.ts";
import { searchedFurther } from "../src/searching-further.ts";

const PAPERS: Readonly<Record<string, readonly string[]>> = {
  con: [
    "The City and Bly agree",
    "that the City pays $4,000,",
    "less any credit,",
    "due",
    "in June.",
    "Signed.",
    "Plan.",
  ],
  min: [
    "Roll.",
    "Item 6. The fence.",
    "Item 7. The roof.\nThe clerk said that the cost",
    "is $4,000. A member asked",
    "Item 7 (continued)\nwhether it may wait.",
    "Ayes: four. Noes: one.",
    "Item 8. The pier.",
  ],
  oth: ["The roof again."],
  f1: ["The ferry."],
  ...Object.fromEntries(["m1", "m2", "m3", "m4", "m5", "m6"].map((id) => [id, ["A permit and its cost."]])),
};
const at = (document: string, page: number): Hit => ({
  document,
  place: { kind: "pdf-page", ref: `page ${page + 1}`, page },
});
const MANY = ["m1", "m2", "m3", "m4", "m5", "m6"].map((id) => at(id, 0));
const FOUND: Readonly<Record<string, readonly Hit[]>> = { "permit*": MANY, "cost*": MANY, ferry: [at("f1", 0)] };
const looks: Looks<"here"> = {
  search: async ({ ask }) => {
    const hits = FOUND[ask.query.split(" (")[0] ?? ""] ?? [];
    const documents = hits.map(({ document }) => ({ document, name: document }));
    const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
    return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
  },
  browse: async () => ({ ok: true, value: { items: [], total: 100, unread: false } }),
  readText: async ({ document, from, limit }) => {
    const first = from !== null && "place" in from ? (from.place.page ?? 0) : 0;
    const units = (PAPERS[document] ?? []).map((text, page) => ({
      ...{ place: at(document, page).place, text },
      says: "document" as const,
    }));
    return { ok: true, value: { items: units.slice(first, first + limit), next: null } };
  },
};
const room = (documents: number): Room => ({ documents, text: 10_000, sizeOf: (_, text) => text.length });

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a second message has the pages beside a line named, those between two read, and a meeting's item as far as its vote", async () => {
  const left = {
    unread: [{ ...at("oth", 0), title: "Other" }],
    read: [at("con", 1), at("con", 5), at("min", 2)].map(keyOf),
  };
  const first = {
    papers: [
      { id: "con", title: "Contract" },
      { id: "min", title: "Minutes of 3 May 2051" },
    ],
    lines: [
      { paper: "con", address: "page 2", text: "that the City pays $4,000," },
      { paper: "min", address: "page 3", text: "The clerk said that the cost" },
    ],
  };
  const may = () => true;
  const got = await searchedFurther("What is the roof?", [], left, "here", looks, room(9), may, null, [], first);
  assert.deepEqual(
    got.papers.map(({ document, title, pages }) => [document, title, pages.map(({ place }) => place.page)]),
    [
      ["con", "Contract", [0, 2, 3, 4]],
      ["min", "Minutes of 3 May 2051", [1, 3, 4, 5]],
      ["oth", "Other", [0]],
    ],
  );
  // What was found and left is read now, and the pages beside were never told as found.
  assert.deepEqual(got.unread, []);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("the only page with the question's rarest word goes in before those that have its common ones", async () => {
  const got = await searchedFor("What did the permit for the ferry cost?", "here", looks, room(2));
  assert.ok(got.ok);
  assert.deepEqual(
    got.papers.map(({ document }) => document),
    ["m1", "f1"],
  );
});
