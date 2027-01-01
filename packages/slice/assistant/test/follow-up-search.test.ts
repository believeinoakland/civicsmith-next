// What a question is searched by together with the one before it, over an invented record whose every answer stands here.
import assert from "node:assert/strict";
import { test } from "node:test";
import { type Before, type Looks, type Room, searchedFor } from "../src/searching.ts";
import { searchedFurther } from "../src/searching-further.ts";

const PAYS = "Under contract C-7731 the City pays Bly $189,500.";
const PAPERS: Readonly<Record<string, { readonly name: string; readonly pages: readonly string[] }>> = {
  pay: { name: "Contract", pages: ["Agenda.", PAYS, "Signed."] },
  end: { name: "Notice", pages: ["Contract C-7731 ended on 3 May 2051."] },
  oth: { name: "Other", pages: ["Ended early."] },
};
const at = (document: string, page: number) => ({ document, place: { kind: "pdf-page", page } });
/** What each thing is found on, by the query that asks for it. */
const FOUND: Readonly<Record<string, readonly ReturnType<typeof at>[]>> = {
  end: [at("oth", 0)],
  "contract*": [at("end", 0)],
  [`"${PAYS}"`]: [at("oth", 0), at("pay", 0), at("pay", 1)],
  '"Never said."': [at("oth", 0)],
  '"Ended early."': [at("oth", 0)],
  '"C-7731"': [at("pay", 1), at("end", 0)],
};
const QUESTION = "When did it end?";
const COST = "What does the Pell contract cost?";
/** Both questions' own, the new one's first. */
const OWN = ["end", '"Pell"', "contract*", "cost*"];
const QUOTES = [
  { document: "pay", quote: PAYS },
  // One that its paper hasn't, and one of a paper that isn't there.
  { document: "oth", quote: "Never said." },
  { document: "gone", quote: "Ended early." },
];
const room: Room = { documents: 3, text: 10_000, sizeOf: (title, text) => title.length + text.length };
const before = (looks: number, pages: number): Before => ({
  ...{ question: COST, quotes: QUOTES },
  left: () => ({ looks, pages }),
});

/** The record's ops, with how many papers stand in scope. */
function record(total = 100) {
  const asked: string[] = [];
  const counted = { reads: 0 };
  const looks: Looks<"here"> = {
    search: async ({ ask }) => {
      asked.push(ask.query);
      const hits = FOUND[ask.query.split(" (")[0] ?? ""] ?? [];
      const documents = hits.map(({ document }) => ({ document, name: PAPERS[document]?.name ?? null }));
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
      return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
    },
    browse: async () => {
      const items = Object.entries(PAPERS).map(([id, { name }]) => ({ id, name }));
      return { ok: true, value: { items, total, unread: false } };
    },
    readText: async ({ document, from, limit }) => {
      counted.reads += 1;
      const first = from !== null && "place" in from ? (from.place.page ?? 0) : 0;
      const units = (PAPERS[document]?.pages ?? []).map((text, page) => ({
        ...{ place: at(document, page).place, text },
        says: "document" as const,
      }));
      return { ok: true, value: { items: units.slice(first, first + limit), next: null } };
    },
  };
  return { looks, asked, counted, things: () => asked.map((query) => query.split(" (")[0]) };
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("the page that answered the question before goes in first, found again by its words, and its contract's number is searched", async () => {
  const { looks, things } = record();
  const got = await searchedFor(QUESTION, "here", looks, room, before(139, 200));
  assert.ok(got.ok);
  assert.deepEqual(things(), [...OWN, `"${PAYS}"`, '"Never said."', '"Ended early."', '"C-7731"']);
  assert.deepEqual(
    got.papers.map(({ document, title, pages }) => [document, title, pages.length]),
    [
      ["pay", "Contract", 3],
      ["end", "Notice", 1],
      ["oth", "Other", 1],
    ],
  );
  // Of the quotes, found or not, nothing is told.
  assert.deepEqual(
    got.tried.map(({ says, isFromPage }) => [says, isFromPage]),
    [
      ["end", false],
      ["Pell", false],
      ["contract", false],
      ["cost", false],
      ["C-7731", true],
    ],
  );
  assert.deepEqual([got.unsearched, got.isCut], [[], false]);

  // Where everything in scope fits the message no quote is searched: one search tells how the text in scope stands.
  const all = record(3);
  const whole = await searchedFor(QUESTION, "here", all.looks, room, before(139, 200));
  assert.ok(whole.ok && whole.isWhole);
  assert.deepEqual([all.asked, whole.papers.length], [["end"], 3]);
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("with little left to look at, its own things are searched first and no look goes beyond it", async () => {
  // Of nine looks four are searches, and three reads of three pages each are left: two are needed.
  const few = record();
  const got = await searchedFor(QUESTION, "here", few.looks, room, before(9, 9));
  assert.ok(got.ok);
  assert.deepEqual([few.things(), few.counted.reads], [OWN, 2]);
  assert.deepEqual(
    got.papers.map(({ document }) => document),
    ["end", "oth"],
  );
  // Two reads might bring all six pages that are left, and with none left nothing may be searched any more.
  const last = record();
  await searchedFor(QUESTION, "here", last.looks, room, before(90, 6));
  assert.equal(last.counted.reads, 1);
  const none = record();
  const unread = await searchedFor(QUESTION, "here", none.looks, room, before(2, 0));
  assert.ok(unread.ok);
  assert.deepEqual([none.things(), none.counted.reads], [["end"], 0]);
  assert.deepEqual([unread.papers, unread.unsearched, unread.isCut], [[], ["Pell", "contract", "cost"], true]);
  assert.deepEqual(
    unread.found.map(({ document, isRead }) => [document, isRead]),
    [["oth", false]],
  );
});

test("an AI's other word that the question before has was searched already", async () => {
  const { looks, asked } = record();
  const left = { unread: [], read: [] };
  const words = ["cost", "fee"];
  const further = await searchedFurther(QUESTION, words, left, "here", looks, room, () => true, COST);
  assert.deepEqual(asked, ['fee (fee OR end OR "Pell" OR contract* OR cost*)']);
  assert.deepEqual(further.words, ["fee"]);
});
