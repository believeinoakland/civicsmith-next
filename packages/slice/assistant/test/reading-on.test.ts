// Four ways in which a page that answers comes into a message though the question's words alone don't bring it, over invented papers:
// by what its paper's title says, in the place of copies, with a meeting's vote, and by reading on in a paper. No AI is asked.
import assert from "node:assert/strict";
import { test } from "node:test";
import { pageAt } from "../src/paper-pages.ts";
import { type Hit, inOrder, keyOf, type Listed, type Looks, type Room, searchedFor } from "../src/searching.ts";
import { searchedFurther } from "../src/searching-further.ts";

const at = (document: string, page: number): Hit => ({ document, place: pageAt(page) });
/** So many pages of two hundred characters each, but for those given. */
const pagesOf = (many: number, given: Readonly<Record<number, string>> = {}): readonly string[] =>
  Array.from({ length: many }, (_, page) => given[page] ?? `Page ${page}.`.padEnd(200, "."));
/** A record that answers as the product's does: a look brings five pages at most, and of a page that a paper hasn't it says how many
 *  there are. `run` is what is left of the run. */
function record(
  papers: Readonly<Record<string, readonly string[]>>,
  found: readonly Hit[],
  run = { looks: 140, pages: 200 },
) {
  const looks: Looks<"here"> = {
    search: async ({ ask }) => {
      run.looks -= 1;
      const hits = ask.query.startsWith("roof*") ? found : [];
      const documents = hits.map(({ document }) => ({ document, name: document }));
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked: "whole" } as const;
      return { ok: true, value: { lanes: [lane], documents, tally: null, unread: false } };
    },
    browse: async () => ({ ok: true, value: { items: [], total: 100, unread: false } }),
    readText: async ({ document, from, limit }) => {
      run.looks -= 1;
      const all = papers[document] ?? [];
      const first = from === null ? 0 : "after" in from ? Number(from.after) : (from.place.page ?? 0);
      if (first >= all.length)
        return { ok: false, code: "place_outside", outside: { field: "page", figure: all.length } };
      const texts = all.slice(first, first + Math.min(5, limit));
      run.pages -= texts.length;
      const items = texts.map((text, n) => ({ place: pageAt(first + n), text, says: "document" as const }));
      const next = first + texts.length;
      return { ok: true, value: { items, next: next < all.length ? String(next) : null } };
    },
  };
  return { looks, run, left: () => run };
}
const room = (text: number): Room => ({ documents: 9, text, sizeOf: (_, words) => words.length });
const numbers = (
  papers: readonly { readonly document: string; readonly pages: readonly { place: Hit["place"] }[] }[],
) => Object.fromEntries(papers.map(({ document, pages }) => [document, pages.map(({ place }) => place.page)]));
const QUESTION = "What about the roof?";
/** The first look, with what an AI's words leave of the run. */
async function first(papers: Readonly<Record<string, readonly string[]>>, found: readonly Hit[], pages = 200) {
  const { looks, run, left } = record(papers, found, { looks: 140, pages });
  const others = { words: [], mayLook: () => true, left };
  const got = await searchedFor(QUESTION, "here", looks, room(20_000), null, others);
  assert.ok(got.ok);
  return { got, pages: numbers(got.papers), run };
}

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a page has a share of what its paper's title and its other pages tell, and no more than is on it is told", () => {
  const listed = (kind: "name" | "word", says: string, hits: readonly Hit[]): Listed => ({
    one: { kind, says, query: says },
    ...{ hits, isMore: kind === "word", isCut: false, isFromPage: false },
  });
  const common = (says: string, ...hits: readonly Hit[]) => listed("word", says, hits);
  const [many, few] = [at("many", 0), at("few", 0)];
  const [titled, other] = [at("titled", 3), at("other", 6)];
  const lists = [
    listed("name", "Bly & Cole", [at("letter", 0), at("other", 0)]),
    common("roof", many, few, titled, other),
    common("pump", many, titled),
    common("lamp", many),
    common("pier", many),
  ];
  const titles = new Map([["titled", "Contract with Bly and Cole"]]);
  const order = (asked: readonly Listed[]) => inOrder(lists, titles, asked).map(({ hit }) => keyOf(hit).split(" ")[0]);
  assert.deepEqual(order(lists), ["letter", "other", "titled", "many", "other", "few"]);
  assert.deepEqual(order([]), ["letter", "other", "many", "titled", "few", "other"]);
  const page = inOrder(lists, titles).find(({ hit }) => hit === titled);
  assert.deepEqual(page?.by, ["roof", "pump"]);
  // A name that stands in no page at all counts by the title too.
  const [, ...words] = lists;
  const nowhere = inOrder(words, titles, [...words, listed("name", "Bly & Cole", [])]);
  assert.equal(nowhere[0]?.hit, titled);
  // A page that has the name itself gets nothing more for its title: one that has the name and a word of the question comes first.
  const [named, both] = [at("titled", 0), at("other", 0)];
  const itself = inOrder([listed("name", "Bly & Cole", [named, both]), common("roof", both)], titles);
  assert.deepEqual(
    itself.map(({ hit }) => hit),
    [both, named],
  );
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a page that is sent out again isn't read twice, and editions that differ in one amount, number, name or sentence all are", async () => {
  const page = (top: string, name: string, middle: string) => {
    const lines = Array.from(
      { length: 40 },
      (_, n) => `On ${name} the ${"abcdefghij"[n % 10]}${"klmn"[Math.floor(n / 10)]} roof is flat and grey.`,
    );
    return [[top, ...lines.slice(0, 20), middle, ...lines.slice(20)].join("\n")];
  };
  const papers = {
    may: page("Package of May 2051, page 12", "packages", "The roof is mended."),
    june: page("Package of June 2051, page 31", "packages", "The roof is mended."),
    july: page("Package of July 2051, page 8", "packages", "The roof is mended."),
    old: page("The rules", "rules", "The fee is $40."),
    new: page("The rules", "rules", "The fee is $45."),
    last: page("The rules", "rules", "It is due in 45 days."),
    bly: page("The rules", "rules", "Payment goes to Bly."),
    osk: page("The rules", "rules", "Payment goes to Osk."),
    draft: page("DRAFT", "rules", "Payment goes to Osk."),
    struck: page("The rules", "rules", ""),
  };
  const all = Object.keys(papers).map((document) => at(document, 0));
  const { got, pages } = await first(papers, all);
  assert.deepEqual(Object.keys(pages), ["may", "old", "new", "last", "bly", "osk", "draft", "struck"]);
  assert.deepEqual(
    got.found.map(({ isRead, isCopy }) => [isRead, isCopy]),
    [[true, false], [false, true], [false, true], ...Array.from({ length: 7 }, () => [true, false])],
  );
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a meeting's vote comes with the pages beside it, but not of many votes, of another paper, or where the run can't spare it", async () => {
  const vote = "Ayes: four. Noes: one.";
  const one = pagesOf(40, { 25: vote });
  const ten = pagesOf(40, Object.fromEntries(Array.from({ length: 10 }, (_, n) => [15 + 2 * n, vote])));
  const [meeting, report] = ["City meeting of 3 May 2051", "Report on roofs"];
  const near = [9, 10, 11];
  assert.deepEqual((await first({ [meeting]: one }, [at(meeting, 10)])).pages, { [meeting]: [...near, 24, 25, 26] });
  assert.deepEqual((await first({ [meeting]: ten }, [at(meeting, 10)])).pages, { [meeting]: near });
  assert.deepEqual((await first({ [report]: one }, [at(report, 10)])).pages, { [report]: near });
  // Of 50 pages three are read, and 37 more would leave too few for the words.
  const short = await first({ [meeting]: one }, [at(meeting, 10)], 50);
  assert.deepEqual([short.pages, short.run.pages], [{ [meeting]: near }, 47]);
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("a second look reads on in the papers it has, nearest pages first, others whole or not at all, and leaves enough of the run", async () => {
  const papers = { long: pagesOf(20), most: pagesOf(4), little: pagesOf(30) };
  const read = [
    ...Array.from({ length: 8 }, (_, n) => at("long", n)),
    ...[0, 1, 2].map((n) => at("most", n)),
    at("little", 0),
  ];
  const before = {
    papers: Object.keys(papers).map((id) => ({ id, title: id })),
    lines: [{ paper: "long", address: "page 2", text: "Page 1." }],
  };
  const further = async (pages: number) => {
    const { looks, run, left } = record(papers, [], { looks: 100, pages });
    const found = { unread: [], read: read.map(keyOf) };
    const got = await searchedFurther(
      QUESTION,
      [],
      found,
      "here",
      looks,
      room(6_000),
      () => true,
      null,
      [],
      before,
      left,
    );
    return { pages: numbers(got.papers), left: run.pages };
  };
  const on = Array.from({ length: 12 }, (_, n) => 8 + n);
  assert.deepEqual((await further(200)).pages, { long: on, most: [3] });
  // Three pages are read again beside the line, and four bring the next three.
  assert.deepEqual(await further(27), { pages: { long: [8, 9, 10] }, left: 20 });
});
