// What the program's own search does at its bounds and the run's, and with papers that aren't one text a page.

import assert from "node:assert/strict";
import { test } from "node:test";
import { type Looks, type Room, searchedFor } from "../src/searching.ts";

type Ops = Looks<"here">;
type Unit = Extract<Awaited<ReturnType<Ops["readText"]>>, { readonly ok: true }>["value"]["items"][number];
const unit = (place: Unit["place"], text: string): Unit => ({ place, text, says: "document" });
const onPage = (run: number) => ({ kind: "pdf-page", ref: "page 1", page: 0, run });
const PICTURE = { kind: "image", ref: "image on page 1", page: 0, citedAs: "text" };
const para = (n: number) => ({ kind: "doc-para", ref: `¶${n + 1}`, para: n });
/** A page so long that it is two units, with a picture that was read; and a paper without pages. */
const PAPERS: Readonly<Record<string, readonly Unit[]>> = {
  long: [unit(onPage(0), "First half."), unit(onPage(1), "Second half."), unit(PICTURE, "SOLD")],
  memo: [0, 1, 2, 3, 4, 5].map((n) => unit(para(n), `Paragraph ${n}.`)),
};
type Found = { readonly document: string; readonly place: Unit["place"] };
const ROOM: Room = { documents: 2, text: 10_000, sizeOf: (title, text) => title.length + text.length };

/** A record whose scope holds `total` papers. `found` is what each thing is found on, by its query, `cut` the queries that were
 *  cut, and `searches` and `reads` how many the run has left. */
function record(
  found: Readonly<Record<string, readonly Found[]>>,
  { total = 5, cut = "", searches = 1_000, reads = 1_000 } = {},
) {
  const asked: string[] = [];
  let read = 0;
  const looks: Ops = {
    search: async ({ ask }) => {
      if (asked.length === searches) return { ok: false, code: "bound_spent" };
      asked.push(ask.query);
      const thing = ask.query.split(" (")[0] ?? "";
      const hits = found[thing] ?? [];
      const looked = thing === cut ? "bounded" : "whole";
      const lane = { lane: "passages", searched: true, of: "passages", hits, next: null, looked } as const;
      const documents = hits.map(({ document }) => ({ document, name: document }));
      return { ok: true, value: { lanes: [lane], documents, tally: { allSearched: true }, unread: false } };
    },
    browse: async () => {
      const items = Object.keys(PAPERS).map((id) => ({ id, name: id }));
      return { ok: true, value: { items, total, unread: false } };
    },
    readText: async ({ document, from, limit }) => {
      if (read === reads) return { ok: false, code: "bound_spent" };
      read += 1;
      const units = PAPERS[document] ?? [];
      const isThere = ({ place }: Unit): boolean =>
        from !== null && "place" in from && place.page === from.place.page && place.para === from.place.para;
      const first = from === null ? 0 : units.findIndex(isThere);
      const items = units.slice(first, first + limit);
      return { ok: true, value: { items, next: first + items.length < units.length ? "on" : null } };
    },
  };
  return { looks, asked };
}
const given = (
  papers: readonly { readonly document: string; readonly pages: readonly { readonly text: string }[] }[],
) => papers.map(({ document, pages }) => [document, pages.map(({ text }) => text)]);
const LONG = ["long", ["First half.", "Second half.", "SOLD"]];

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("all that stands on a page goes in, its later parts and its pictures too, and a paper's passages in its order", async () => {
  const whole = await searchedFor("Was it sold?", "here", record({}, { total: 2 }).looks, ROOM);
  assert.ok(whole.ok && whole.isWhole);
  assert.deepEqual(given(whole.papers), [LONG, ["memo", [0, 1, 2, 3, 4, 5].map((n) => `Paragraph ${n}.`)]]);
  assert.equal(whole.pages, 7);
  const hits = [
    { document: "long", place: PICTURE },
    { document: "memo", place: para(4) },
    { document: "memo", place: para(1) },
  ];
  const near = await searchedFor("Was it sold?", "here", record({ "sold*": hits }).looks, ROOM);
  assert.ok(near.ok && !near.isWhole);
  assert.deepEqual(given(near.papers), [LONG, ["memo", [1, 2, 4, 5].map((n) => `Paragraph ${n}.`)]]);
  assert.deepEqual([near.pages, near.found.map(({ isRead }) => isRead)], [5, [true, true, true]]);
});

const NAME = 'NEAR("Marrow" "Finch", 3)';
const ON_LONG = { document: "long", place: onPage(0) };
// canon:13fwm1 — The tally is bounded and publishes its bound
test("a question with a hundred numbers is searched by its first things of each kind, and the others are told as not searched", async () => {
  const numbers = Array.from({ length: 100 }, (_, n) => String(1000 + n));
  const { looks, asked } = record({ [NAME]: [ON_LONG] });
  const got = await searchedFor(`Did Marrow & Finch pay ${numbers.join(", ")}?`, "here", looks, ROOM);
  assert.ok(got.ok);
  assert.deepEqual([asked.length, got.tried.length, got.isCut], [25, 25, true]);
  assert.deepEqual(got.unsearched, numbers.slice(21));
  assert.deepEqual(given(got.papers), [LONG]);
  // What is too long to ask is left out, and the rest asked.
  const other = record({});
  const long = await searchedFor(`Who signed ${"7".repeat(2_000)}?`, "here", other.looks, ROOM);
  assert.ok(long.ok);
  assert.deepEqual([other.asked, long.unsearched, long.isCut], [["sign* (sign*)"], ["7".repeat(2_000)], true]);
});

// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
test("a bound met on the way ends the search with what it has, says what wasn't searched, and calls no paper unreadable", async () => {
  const question = "Did Marrow & Finch pay 1000 or 1001?";
  const found = { [NAME]: [ON_LONG] };
  const got = await searchedFor(question, "here", record(found, { searches: 3 }).looks, ROOM);
  assert.ok(got.ok);
  assert.deepEqual([given(got.papers), got.unsearched, got.isCut], [[LONG], ["Marrow", "Finch", "pay"], true]);
  const unread = await searchedFor(question, "here", record(found, { total: 2, reads: 1 }).looks, ROOM);
  assert.ok(unread.ok);
  assert.deepEqual([unread.isWhole, unread.unreadable, unread.papers], [false, [], []]);
  assert.deepEqual(
    unread.found.map(({ document, isRead }) => [document, isRead]),
    [["long", false]],
  );
});

// canon:5bp3ng — Absence at one level is not evidence of absence at the next
test("a word whose search was cut keeps its pages where no other word stands beside it, and is told as cut", async () => {
  const { looks } = record({ ferry: [{ document: "memo", place: para(5) }], "sink*": [ON_LONG] }, { cut: "ferry" });
  const got = await searchedFor("Did the ferry sink?", "here", looks, ROOM);
  assert.ok(got.ok);
  assert.deepEqual(given(got.papers), [LONG, ["memo", ["Paragraph 5."]]]);
  assert.deepEqual(
    got.tried.map(({ says, found, isCut }) => [says, found, isCut]),
    [
      ["ferry", 1, true],
      ["sink", 1, false],
    ],
  );
  assert.ok(got.isCut);
});
