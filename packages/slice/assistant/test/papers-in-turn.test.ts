// How a message's room is spread over papers that bear a question's names, in the first look and in the second, over invented papers.
// No AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { pageAt } from "../src/paper-pages.ts";
import { type Hit, keyOf, type Looks, type Room, searchedFor } from "../src/searching.ts";
import { searchedFurther } from "../src/searching-further.ts";

const PAGE = "A page.".padEnd(200, ".");
const at = (document: string, page: number): Hit => ({ document, place: pageAt(page) });
const titled = (document: string, page: number, title = document) => ({ ...at(document, page), title });
/** Ten pages of a paper, each two pages from the next. */
const tenOf = (document: string): readonly Hit[] => Array.from({ length: 10 }, (_, n) => at(document, 3 * n));
/** A record whose papers have as many pages as `long` says, or else one, and the pages found by each query. */
function record(long: Readonly<Record<string, number>>, found: Readonly<Record<string, readonly Hit[]>> = {}) {
  const looks: Looks<"here"> = {
    search: async ({ ask }) => {
      const hits = found[ask.query.split(" (")[0] ?? ""] ?? [];
      const documents = hits.map(({ document }) => ({
        document,
        name: document === "letter" ? "Letter to Bly" : document,
      }));
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
      return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
    },
    browse: async () => ({ ok: true, value: { items: [], total: 100, unread: false } }),
    readText: async ({ document, from, limit }) => {
      const many = long[document] ?? 1;
      const first = from !== null && "place" in from ? (from.place.page ?? 0) : 0;
      const pages = Array.from({ length: many }, (_, page) => page).slice(first, first + limit);
      const items = pages.map((page) => ({ place: pageAt(page), text: PAGE, says: "document" as const }));
      return { ok: true, value: { items, next: first + pages.length < many ? "on" : null } };
    },
  };
  return looks;
}
/** Room for so many pages. */
const room = (pages: number): Room => ({ documents: 28, text: 200 * pages, sizeOf: (_, words) => words.length });
const numbers = (
  papers: readonly { readonly document: string; readonly pages: readonly { place: Hit["place"] }[] }[],
) => Object.fromEntries(papers.map(({ document, pages }) => [document, pages.map(({ place }) => place.page)]));
const QUESTION = "What did Bly say of the roof?";
/** The eight pages that one paper takes at first, and the three about its next one. */
const TO_TEN = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("each paper that bears the question's name gets its nearest page before one takes more than eight, and no more than eight papers do", async () => {
  const found = {
    '"Bly"': [...tenOf("plan"), ...tenOf("report"), at("note", 2)],
    "roof*": [...tenOf("plan"), ...tenOf("report"), at("letter", 1), at("other", 0)],
  };
  const long = { plan: 40, report: 40, note: 5, letter: 5 };
  const got = await searchedFor(QUESTION, "here", record(long, found), room(15));
  assert.ok(got.ok);
  assert.deepEqual(numbers(got.papers), { plan: TO_TEN, report: [0], note: [2], letter: [1], other: [0] });
  // One bears the name in its title alone, and one not at all. Of two the nearest page was read, and another has the roof too.
  assert.deepEqual(got.named, [
    titled("plan", 12),
    titled("report", 3),
    titled("note", 2),
    titled("letter", 1, "Letter to Bly"),
  ]);

  const notes = Array.from({ length: 12 }, (_, n) => at(`n${n}`, 0));
  const common = { '"Bly"': [...tenOf("plan"), ...notes], "roof*": tenOf("plan") };
  const many = await searchedFor(QUESTION, "here", record(long, common), room(19));
  assert.ok(many.ok);
  const eight = Object.fromEntries(Array.from({ length: 8 }, (_, n) => [`n${n}`, [0]]));
  assert.deepEqual(numbers(many.papers), { plan: TO_TEN, ...eight });
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a second look reads a paper about its nearest page by the member's words, or where that was read by these and an AI's together", async () => {
  const tiles = [...[12, 15, 18, 21].map((page) => at("plan", page)), at("note", 6), at("memo", 5), at("note", 9)];
  const found = {
    '"Bly"': [...tenOf("plan"), at("note", 0), at("memo", 0)],
    "roof*": tenOf("plan"),
    "tile*": tiles,
  };
  const looks = record({ plan: 40, note: 12, memo: 12 }, found);
  // Nine of the thirteen pages are the member's: eight of the plan, and the first of the note, which has the name.
  const shared: Room = { ...room(13), own: 1_800 };
  const may = () => true;
  const got = await searchedFor(QUESTION, "here", looks, shared, null, { words: ["tiles"], mayLook: may });
  assert.ok(got.ok);
  assert.deepEqual(numbers(got.papers), { plan: [0, 1, 2, 3, 4, 5, 6, 7, 11, 12, 13, 15], note: [0] });
  // The memo's page with the name wasn't read yet, so that it isn't passed over for the one by the AI's word.
  const { named } = got;
  assert.deepEqual(named, [titled("plan", 18), titled("note", 6), titled("memo", 0)]);

  const read = got.papers.flatMap(({ document, pages }) => pages.map(({ place }) => keyOf({ document, place })));
  const further = await searchedFurther(QUESTION, [], { unread: [], read, named }, "here", looks, room(12), may);
  assert.deepEqual(numbers(further.papers), { note: [5, 6, 7], memo: [0, 1, 2] });
});

test("where the question has no name three other papers get a page before one takes more than eight", async () => {
  const others = Array.from({ length: 5 }, (_, n) => at(`o${n}`, 0));
  const looks = record({ plan: 40 }, { "roof*": [...tenOf("plan"), ...others] });
  const got = await searchedFor("What about the roof?", "here", looks, room(14));
  assert.ok(got.ok);
  assert.deepEqual(numbers(got.papers), { plan: TO_TEN, o0: [0], o1: [0], o2: [0] });
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a second look reads three pages in a row of four papers with the name that were hardly read before the gaps in one that was read much", async () => {
  const looks = record({ much: 20, few: 10, start: 10, end: 10, fourth: 10, fifth: 10 });
  const left = {
    unread: [titled("fifth", 4)],
    read: [...[0, 1, 2, 3, 4, 8, 9].map((page) => at("much", page)), at("few", 5), at("end", 9), at("whole", 0)].map(
      keyOf,
    ),
    named: [
      titled("much", 0),
      titled("few", 5),
      titled("start", 0),
      titled("end", 9),
      titled("whole", 0),
      titled("fourth", 4),
      titled("fifth", 4),
    ],
    ends: [
      { document: "end", page: 9 },
      { document: "whole", page: 0 },
    ],
  };
  const first = { papers: [{ id: "much", title: "much" }], lines: [] };
  const may = () => true;
  // Ten of the fifteen pages go to these papers, and the words' three come before what the gap still gets.
  const got = await searchedFurther(QUESTION, [], left, "here", looks, room(15), may, null, [], first);
  assert.deepEqual(numbers(got.papers), {
    ...{ few: [4, 6], start: [0, 1, 2], end: [7, 8], fourth: [3, 4, 5], fifth: [3, 4, 5] },
    much: [5, 6],
  });
});
