// The program's own search for the pages that bear on a question, over an invented record whose every answer stands here.

import assert from "node:assert/strict";
import { test } from "node:test";
import { numbersBeside, soughtIn } from "../src/question-words.ts";
import { type Looks, type Room, searchedFor } from "../src/searching.ts";

const PAPERS: Readonly<Record<string, { readonly name: string; readonly pages: readonly string[] }>> = {
  a: {
    name: "Minutes",
    pages: ["Agenda.", "The agreement, No. C-7731, with Marrow & Finch was approved.", "Adjourned."],
  },
  b: { name: "Invoice", pages: ["All work under contract C-7731 was completed."] },
  c: { name: "Form", pages: ["Form AB-1204 of Marrow & Finch."] },
};
const at = (document: string, page: number) => ({ document, place: { kind: "pdf-page", page } });
/** What each thing is found on, by the query that asks for it. */
const FOUND: Readonly<Record<string, readonly ReturnType<typeof at>[]>> = {
  'NEAR("Marrow" "Finch", 3)': [at("a", 1), at("c", 0)],
  '"Marrow"': [at("a", 1), at("c", 0)],
  '"Finch"': [at("a", 1), at("c", 0)],
  '"C-7731"': [at("a", 1), at("b", 0)],
};
const QUESTION = "Did Marrow & Finch finish?";
const room = (documents: number): Room => ({
  ...{ documents, text: 10_000 },
  sizeOf: (title, text) => title.length + text.length,
});

type Ask = Parameters<Looks<"here">["search"]>[0];
/** The record's ops. `refuses` is what a search is refused with, `isShort` that a text comes a page at a time and is refused
 *  after the first, and `textless` a paper that has no text. */
function record(more: { readonly refuses?: string; readonly isShort?: boolean; readonly textless?: string } = {}) {
  const asked: Ask[] = [];
  const looks: Looks<"here"> = {
    search: async (one) => {
      asked.push(one);
      if (more.refuses !== undefined) return { ok: false, code: more.refuses };
      const { query, tally } = one.ask;
      const hits = FOUND[query.split(" (")[0] ?? ""] ?? [];
      const documents = hits.map(({ document }) => ({ document, name: PAPERS[document]?.name ?? null }));
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
      const counted = tally === false ? null : { allSearched: false };
      return { ok: true, value: { lanes: [lane], documents, tally: counted, unread: false } };
    },
    browse: async ({ limit }) => {
      const items = Object.entries(PAPERS).map(([id, { name }]) => ({ id, name }));
      return { ok: true, value: { items: items.slice(0, limit), total: items.length, unread: false } };
    },
    readText: async ({ document, from, limit }) => {
      if (document === more.textless) return { ok: false, code: "text_not_read" };
      if (from !== null && "after" in from) return { ok: false, code: "position_malformed" };
      const first = from === null ? 0 : (from.place.page ?? 0);
      const units = (PAPERS[document]?.pages ?? []).map((text, page) => ({
        ...{ place: at(document, page).place, text },
        says: "document" as const,
      }));
      const items = units.slice(first, first + (more.isShort === true ? 1 : limit));
      return { ok: true, value: { items, next: first + items.length < units.length ? "on" : null } };
    },
  };
  return { looks, asked };
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a question is searched by its quoted words, days, numbers, names and the beginnings of its other words", () => {
  const sought = soughtIn('When did Marrow & Finch sign contract C-7731 on 4 May 2051 for "bridge painting"?');
  assert.deepEqual(
    sought.filter(({ kind }) => kind !== "day").map(({ kind, says, query }) => [kind, says, query]),
    [
      ["quoted", "bridge painting", '"bridge painting"'],
      ["number", "C-7731", '("C-7731" OR "C7731")'],
      ["name", "Marrow & Finch", 'NEAR("Marrow" "Finch", 3)'],
      ["word", "Marrow", '"Marrow"'],
      ["word", "Finch", '"Finch"'],
      ["word", "sign", "sign*"],
      ["word", "contract", "contract*"],
    ],
  );
  const day = sought.find(({ kind }) => kind === "day");
  assert.equal(day?.says, "4 May 2051");
  for (const written of ['"may 4 2051"', '"4th day of may 2051"', '"2051 05 04"', '"5 4 51"'])
    assert.ok(day?.query.includes(written), written);
  // A word that only begins as a month does is none.
  const queries = soughtIn("What did the decision 2051 say?").map(({ query }) => query);
  assert.deepEqual(queries, ['"2051"', "decis*"]);
  // A long quotation is searched by its first 40 words, since a query has a longest.
  const [long] = soughtIn(`Who wrote "${"pier ".repeat(900)}"?`);
  assert.equal(long?.query, `"${"pier ".repeat(40).trim()}"`);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a number is followed only from a sentence with the name, where a word beside it says that a contract or a case goes by it", () => {
  const names = soughtIn(QUESTION).filter(({ kind }) => kind === "name");
  for (const [text, numbers] of [
    ["The agreement, No. C-7731, with Marrow & Finch is signed. Contract J-2050 is with Bly.", ["C-7731"]],
    ["Contract T-118 went to Marrow & Finch. Finch of Marrow began under contract T-118.", ["T-118"]],
    ["Marrow & Finch filled in form AB-1204.", []],
  ] as const)
    assert.deepEqual(numbersBeside(text, names), numbers, text);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("the page that bears only the contract's number comes behind the one it was read on, and what had no room is told", async () => {
  const { looks, asked } = record();
  const got = await searchedFor(QUESTION, "here", looks, room(2));
  assert.ok(got.ok);
  assert.equal(got.isWhole, false);
  assert.deepEqual(
    got.papers.map(({ document, title, pages }) => [document, title, pages.map(({ place }) => place.page)]),
    [
      ["a", "Minutes", [0, 1, 2]],
      ["b", "Invoice", [0]],
    ],
  );
  const byName = ["Marrow & Finch", "Marrow", "Finch"];
  assert.deepEqual(
    got.found.map(({ document, by, isRead }) => [document, by, isRead]),
    [
      ["a", [...byName, "C-7731"], true],
      ["b", ["C-7731"], true],
      ["c", byName, false],
    ],
  );
  assert.deepEqual(
    got.tried.map(({ says, found, isFromPage }) => [says, found, isFromPage]),
    [...byName.map((says) => [says, 2, false]), ["finish", 0, false], ["C-7731", 2, true]],
  );
  // The text in scope is counted once, by the first search.
  assert.deepEqual(
    asked.map(({ ask }) => ask.tally),
    [undefined, false, false, false, false],
  );
  assert.deepEqual(got.tally, { allSearched: false });
});

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("where everything goes in, one search tells what of its text nobody could read", async () => {
  const { looks, asked } = record({ textless: "c" });
  const got = await searchedFor(QUESTION, "here", looks, room(3));
  assert.ok(got.ok);
  assert.deepEqual([got.isWhole, got.pages, got.unreadable, got.tally], [true, 4, ["c"], { allSearched: false }]);
  assert.deepEqual(
    asked.map(({ ask, limit }) => [ask.query, ask.tally, limit]),
    [['NEAR("Marrow" "Finch", 3)', undefined, 1]],
  );
  // No word to search by: nothing is known of it, and nothing said.
  const wordless = await searchedFor("Why?", "here", looks, room(3));
  assert.ok(wordless.ok);
  assert.deepEqual([wordless.isWhole, wordless.tally, asked.length], [true, null, 1]);
});

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("a paper that is refused before its end is not taken for read whole, and a search refused is said so", async () => {
  const short = await searchedFor(QUESTION, "here", record({ isShort: true }).looks, room(3));
  assert.ok(short.ok);
  assert.equal(short.isWhole, false);
  const { looks } = record({ refuses: "query_too_large" });
  assert.deepEqual(await searchedFor(QUESTION, "here", looks, room(2)), { ok: false, code: "query_too_large" });
});
