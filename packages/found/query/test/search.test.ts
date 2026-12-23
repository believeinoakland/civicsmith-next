import assert from "node:assert/strict";
import { test } from "node:test";
import {
  bearsOn,
  conditionStands,
  dateHeld,
  type FieldCondition,
  type Holding,
  instantHeld,
  keysHeld,
  type Look,
  numberHeld,
  type PageAsk,
  type Searched,
  type SearchSource,
  type Stands,
  searchCount,
  searchPage,
  validDuring,
} from "../contract.ts";

const ZONE = "America/Los_Angeles";
type Asked = FieldCondition extends infer C ? (C extends unknown ? Omit<C, "field"> : never) : never;
const stands = (held: Holding | null, asked: Asked, zone: string | null = ZONE): Stands =>
  conditionStands(held, { field: "f", ...asked } as FieldCondition, zone);
const is = (compared: "=" | ">" | ">=" | "<" | "<=", value: string | number): Asked => ({ is: compared, value });
const between = (from: string | number, to: string | number): Asked => ({ is: "between", from, to });

type Case = readonly [what: string, held: Holding | null, asked: Asked, stands: Stands, zone?: string | null];
const judged = (cases: readonly Case[]): void => {
  for (const [what, held, asked, expected, zone] of cases)
    assert.equal(stands(held, asked, zone === undefined ? ZONE : zone), expected, `${what}: ${JSON.stringify(asked)}`);
};

// canon:8ghvb1 — Undetermined is a first-class answer
// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("a field holding nothing meets no condition, and one undetermined meets only the asking for it", () => {
  const unknown: Holding = { holds: "undetermined" };
  const ungraded: Holding = { holds: "grade", letter: null };
  judged([
    ["nothing", null, { is: "present" }, false],
    ["nothing", null, is("=", "undetermined"), false],
    ["undetermined", unknown, { is: "present" }, "undetermined"],
    ["undetermined, and none there", { ...unknown, present: false }, { is: "present" }, false],
    ["undetermined, and none there", { ...unknown, present: false }, is("=", "x"), "undetermined"],
    ["undetermined", unknown, is("=", "x"), "undetermined"],
    ["undetermined", unknown, is("=", "undetermined"), true],
    ["ungraded", ungraded, { is: "present" }, "undetermined"],
    ["ungraded", ungraded, is("=", "undetermined"), true],
    ["ungraded", ungraded, is("<=", "B"), "undetermined"],
    ["a date undetermined", dateHeld(null), is("=", "2026-01-01"), "undetermined"],
  ]);
});

// canon:0ych53 — A search for a grade and above returns that grade and stronger ones
test("texts match by words, keys whole, a grade by its strength with A the strongest, and a number by how it stands", () => {
  const texts: Holding = { holds: "text", texts: ["Notice of award"] };
  const grade: Holding = { holds: "grade", letter: "B" };
  judged([
    ["texts", texts, { is: "matching", match: { op: "term", text: "award", prefix: false } }, true],
    ["texts", texts, { is: "matching", match: { op: "term", text: "awa", prefix: false } }, false],
    ["keys", keysHeld("a", null, "b"), is("=", "b"), true],
    ["keys", keysHeld("a", undefined), is("=", "A"), false],
    ["grade", grade, is("=", "B"), true],
    ["grade", grade, is(">=", "B"), true],
    ["grade", grade, is(">=", "C"), true],
    ["grade", grade, is(">", "B"), false],
    ["grade", grade, is("<", "A"), true],
    ["grade", grade, is("<=", "C"), false],
    ["grade", grade, is("=", "undetermined"), false],
    ["number", numberHeld(3), is(">=", 3), true],
    ["number", numberHeld(3), between(4, 9), false],
    ["number", { holds: "number", order: 3, stands: () => "undetermined" }, is("=", 3), "undetermined"],
  ]);
  assert.equal(keysHeld(null, undefined), null);
});

// canon:25jh66 — Comparison is three-valued: before, after or undetermined
test("a date holds, fails or is undetermined by the instants it covers, days read in the zone given", () => {
  const month = dateHeld({ value: "2026-03", precision: "edtf", zone: ZONE });
  const evening = instantHeld("2026-03-11T06:30:00.250Z");
  judged([
    ["a month", month, between("2026-03-01", "2026-03-31"), true],
    ["a month", month, is("=", "2026-03-10"), "undetermined"],
    ["a month", month, is(">", "2026-03-31"), false],
    ["a month", month, is("<", "2026-04-01"), true],
    ["a month", month, is(">=", "2026-03-15"), "undetermined"],
    ["an open end", { holds: "date", from: Date.parse("2026-03-01"), to: null }, is("<", "2027-01-01"), "undetermined"],
    ["the evening before in the zone", evening, is("=", "2026-03-10"), true],
    ["the evening before in the zone", evening, is("=", "2026-03-11"), false],
    ["within the second typed", evening, is("=", "2026-03-11T06:30:00Z"), true],
    ["no zone to read a day in", evening, is("=", "2026-03-10"), "undetermined", null],
    ["an instant needs no zone", evening, is(">", "2026-03-11T06:29:59Z"), true, null],
  ]);
});

test("whole days compare as days with no zone, and an instant within a day they may be settles nothing", () => {
  const days = (first: string | null, last: string | null): Holding => ({ holds: "days", first, last });
  judged([
    ["a day", days("2026-03-10", "2026-03-10"), is("=", "2026-03-10"), true, null],
    ["a stretch", days("2026-03-01", "2026-03-31"), is("=", "2026-03-10"), "undetermined", null],
    ["a stretch", days("2026-03-01", "2026-03-31"), is("<=", "2026-03-31"), true, null],
    ["no last known", days("2026-03-01", null), is(">=", "2026-03-01"), true, null],
    ["no last known", days("2026-03-01", null), is("<", "2026-04-01"), "undetermined", null],
    ["neither known", days(null, null), is("=", "2026-03-10"), "undetermined", null],
    ["neither known", days(null, null), { is: "present" }, true, null],
    ["an instant of that day", days("2026-03-10", "2026-03-10"), is("=", "2026-03-10T20:00:00Z"), "undetermined"],
    ["an instant of the day after", days("2026-03-10", "2026-03-10"), is("<", "2026-03-11T20:00:00Z"), true],
    [
      "an instant with no zone",
      days("2026-03-10", "2026-03-10"),
      is("<", "2026-03-11T20:00:00Z"),
      "undetermined",
      null,
    ],
  ]);
});

// canon:zxbwkb — Validity is read only through the engine's one "valid at" read
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
test("a validity holds in the days asked where it holds on any of them, a stretch between their ends included", () => {
  const valid = (from: string | null, to: string | null) => ({
    valid: { from, to, precision: "day" as const, zone: ZONE },
  });
  const on = { from: "2026-01-01", to: "2026-12-31" };
  assert.equal(validDuring(valid("2026-05-01", "2026-05-31"), on, ZONE), true);
  assert.equal(validDuring(valid("2027-05-01", "2027-05-31"), on, ZONE), false);
  assert.equal(validDuring(null, on, ZONE), false);
  assert.equal(validDuring(valid("2026-05-01", "2026-05-31"), on, null), "undetermined");
});

// ---- pages and counts ----

type Held = {
  readonly id: string;
  readonly n?: number | null;
  readonly type?: string;
  readonly entity?: string;
  readonly during?: Stands;
  readonly from?: number;
};

const record = (one: Held): Searched<{ readonly name: string }> => ({
  place: { at: "k", id: one.id },
  type: one.type ?? "thing",
  concerns: () => (one.entity === undefined ? [] : [one.entity]),
  cites: () => [{ document: "D-1" }],
  texts: () => [one.id],
  field: (name) =>
    name === "when"
      ? { holds: "date", from: null, to: 0, ...(one.from === undefined ? {} : { order: one.from }) }
      : one.n === undefined
        ? null
        : one.n === null
          ? { holds: "undetermined" }
          : numberHeld(one.n),
  during: () => one.during ?? true,
  item: () => ({ name: one.id }),
});

const source =
  (held: readonly Held[]): SearchSource<{ readonly name: string }> =>
  (after) =>
    held.filter((one) => after === null || one.id > after.id).map(record);

const ASK: PageAsk<string> = {
  types: null,
  terms: null,
  entities: null,
  documents: null,
  fields: [],
  on: null,
  order: null,
  after: null,
  limit: 2,
};
const LOOK: Look = {
  zone: ZONE,
  most: 100,
  places: /^k$/,
  fields: [
    { name: "n", holds: "number", sortable: true },
    { name: "when", holds: "date", sortable: true },
  ],
};

function walked(held: readonly Held[], ask: Partial<PageAsk<string>>, look: Partial<Look> = {}): readonly string[][] {
  const pages: string[][] = [];
  let after: string | null = null;
  for (let turn = 0; turn < 20; turn++) {
    const read: ReturnType<typeof searchPage<{ readonly name: string }, string>> = searchPage(
      source(held),
      { ...ASK, ...ask, after },
      { ...LOOK, ...look },
    );
    if (!read.ok) return assert.fail(read.code);
    pages.push([...read.value.items.map((item) => item.name), read.value.scanned]);
    after = read.value.next;
    if (after === null) return pages;
  }
  return assert.fail("the pages never ended");
}

// canon:t144kd — Every sort ends in a stable tiebreak on the item's id, and every field listed as sortable can be sorted on
test("pages follow each other in either order, equal records by their id and those with no value last both ways", () => {
  const held = [{ id: "a", n: 2 }, { id: "b" }, { id: "c", n: 1 }, { id: "d", n: 2 }, { id: "e", n: null }];
  assert.deepEqual(walked(held, {}), [
    ["a", "b", "whole"],
    ["c", "d", "whole"],
    ["e", "whole"],
  ]);
  const by = (descending: boolean) =>
    walked(held, { order: { field: "n", descending } })
      .flat()
      .filter((one) => one !== "whole");
  assert.deepEqual(by(false), ["c", "a", "d", "b", "e"]);
  assert.deepEqual(by(true), ["a", "d", "c", "b", "e"]);
  // An open start is last where the source orders by none, and first where it orders it so.
  const open = [{ id: "a", from: 5 }, { id: "b" }, { id: "c", from: Number.NEGATIVE_INFINITY }];
  const when = walked(open, { order: { field: "when", descending: false }, limit: 1 });
  assert.deepEqual(
    when.map(([id]) => id),
    ["c", "a", "b"],
  );
});

// canon:13fwm1 — The tally is bounded and publishes its bound
test("a look cut at its bound says so, goes on in the source's order, and in another covers no more", () => {
  const held = ["a", "b", "c", "d", "e"].map((id, n) => ({ id, n: 9 - n }));
  assert.deepEqual(walked(held, { limit: 10 }, { most: 2 }), [
    ["a", "b", "bounded"],
    ["c", "d", "bounded"],
    ["e", "whole"],
  ]);
  assert.deepEqual(walked(held, { limit: 10, order: { field: "n", descending: false } }, { most: 2 }), [
    ["b", "a", "bounded"],
  ]);
  assert.deepEqual(searchCount(source(held), ASK, { zone: ZONE, most: 2 }), { n: 2, undetermined: 0, bounded: true });
  assert.deepEqual(searchCount(source(held), ASK, { zone: ZONE, most: 5 }), { n: 5, undetermined: 0, bounded: false });
});

test("a position is read only in the order it was made in and in the form the source gives", () => {
  const held = [
    { id: "a", n: 1 },
    { id: "b", n: 2 },
  ];
  const n = { field: "n", descending: false };
  const made = (order: PageAsk<string>["order"]) => {
    const read = searchPage(source(held), { ...ASK, order, limit: 1 }, LOOK);
    return read.ok && read.value.next !== null ? read.value.next : assert.fail("a page follows");
  };
  const refused: [PageAsk<string>["order"], string][] = [
    [null, made(n)],
    [n, made(null)],
    [{ ...n, descending: true }, made(n)],
    [null, "nowhere"],
    [null, '["other","a"]'],
    [null, "[1]"],
    [n, '["zz","a","n",false]'],
    [n, '[1,"a","n",false,1]'],
  ];
  for (const [order, after] of refused)
    assert.deepEqual(searchPage(source(held), { ...ASK, order, after }, LOOK), {
      ok: false,
      code: "position_malformed",
    });
});

// canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
test("every part of an ask narrows it, and what is undetermined is answered marked and counted apart", () => {
  const held: Held[] = [
    { id: "a", n: 1, entity: "E-1" },
    { id: "b", n: null, entity: "E-1", during: "undetermined" },
    { id: "c", n: 1, entity: "E-2" },
    { id: "d", n: 1, entity: "E-1", type: "other" },
    { id: "e", n: 1, entity: "E-1", during: false },
  ];
  const ask = {
    ...ASK,
    types: ["thing"],
    entities: ["E-1"],
    documents: ["D-1"],
    fields: [{ field: "n", is: "=", value: 1 }] as const,
    on: { from: "2026-01-01", to: "2026-01-02" },
  };
  const read = searchPage(source(held), ask, LOOK);
  assert.deepEqual(read.ok && read.value.items, [
    { name: "a", undeterminedAt: false, undetermined: [] },
    { name: "b", undeterminedAt: true, undetermined: ["n"] },
  ]);
  assert.deepEqual(searchCount(source(held), ask, LOOK), { n: 1, undetermined: 1, bounded: false });
  const none = searchCount(source(held), { ...ask, terms: { op: "term", text: "z", prefix: false } }, LOOK);
  assert.deepEqual(none, { n: 0, undetermined: 0, bounded: false });
  assert.deepEqual(
    held.map((one) => bearsOn(record(one), ask)),
    [true, true, false, false, true],
  );
  assert.equal(bearsOn(record({ id: "a" }), { ...ASK, documents: ["D-2"] }), false);
});
