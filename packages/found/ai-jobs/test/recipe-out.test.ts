// What comes out of a recipe on a table, as the program carries it out: none, one and several rows, and cells that aren't there or
// aren't read. The tables are invented.

import assert from "node:assert/strict";
import { test } from "node:test";
import { outOf, type Recipe, readyOf } from "../src/carried-out.ts";
import type { Condition } from "../src/conditions.ts";
import { tableOf } from "../src/table.ts";

type Cells = readonly (readonly string[])[];
const LIST: Recipe = {
  ...{ always: [], any: [], group: "none", take: "list", of: "none" },
  ...{ limit: "none", sort: "none", order: "none", most: "none" },
};
const out = (cells: Cells, parts: Partial<Recipe>) => {
  const headings = (cells[0] ?? []).map(() => "");
  return outOf(readyOf(tableOf(headings, cells)), { ...LIST, ...parts }, null);
};
/** Each line by its first row with its figure, after "part:" where it isn't the whole; then each row passed over, its column, and
 *  "-" where its cell is empty or "?" where it isn't read. Or why nothing came out. */
const told = (cells: Cells, parts: Partial<Recipe>): string => {
  const { came, notCarried, passed } = out(cells, parts);
  const lines = came?.lines.map(({ row, figure }) => (figure === null ? row : `${row}=${figure}`)) ?? [notCarried];
  const beside = passed.map(({ row, column, why }) => `${row}${column}${why === "empty" ? "-" : "?"}`);
  return [...(came?.isWhole === false ? ["part:"] : []), ...lines, ...beside].join(" ");
};
const is = (column: string, value: string): Condition => ({ column, test: "is", value });
const up = (sort: string) => ({ sort, order: "up" }) as const;
const down = (sort: string) => ({ sort, order: "down" }) as const;

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a figure, groups, rows and names are calculated from the cells, limited, and put in order", () => {
  const towns = [
    ["Oak", "1/5/2041", "$10.50", "ada"],
    ["elm", "January 5, 2041", "$1,000", "Zoe"],
    ["Oak", "1/2/2041", "-$0.50", "Émile"],
    ["elm", "12/30/2040", "$3", ""],
  ];
  const cases: readonly (readonly [Partial<Recipe>, string])[] = [
    [{}, "r01 r02 r03 r04"],
    [{ take: "sum", of: "C" }, "r01=$1,013.00"],
    [{ take: "count" }, "r01=4"],
    [{ group: "A", take: "sum", of: "C", ...down("result") }, "r02=$1,003 r01=$10.00"],
    [{ group: "A", take: "sum", of: "C", limit: { test: "more than", value: "1000" } }, "r02=$1,003"],
    [{ group: "A", take: "sum", of: "C", limit: { test: "more than", value: "2000" } }, ""],
    [{ group: "A", take: "count", ...up("A") }, "r02=2 r01=2"],
    // One day written in two ways is one day, and two rows of the last day are both last.
    [{ group: "B", take: "count" }, "r01=2 r03=1 r04=1"],
    [{ take: "last", of: "B" }, "r01 r02"],
    [{ take: "first", of: "B" }, "r04"],
    [{ group: "A", take: "first", of: "B" }, "r03 r04"],
    [{ group: "A", take: "first", of: "B", ...up("B") }, "r04 r03"],
    [up("C"), "r03 r04 r01 r02"],
    [down("D"), "r02 r03 r01 r04"],
    [{ take: "names", of: "A" }, "r01 r02"],
    [{ take: "names", of: "D", ...up("D") }, "r01 r03 r02"],
    [{ group: "A", take: "count", ...up("B") }, "order_not_of_groups"],
    // None kept, and one.
    [{ always: [is("A", "Zoo")] }, ""],
    [{ always: [is("A", "Zoo")], take: "names", of: "A" }, ""],
    [{ always: [is("A", "Zoo")], take: "count" }, "=0"],
    [{ always: [is("A", "Zoo")], take: "sum", of: "C" }, "=$0"],
    [{ always: [is("A", "Zoo")], group: "A", take: "count" }, ""],
    [{ always: [is("D", "ada")], take: "sum", of: "C" }, "r01=$10.50 r04D-"],
  ];
  for (const [parts, expected] of cases) assert.equal(told(towns, parts), expected, JSON.stringify(parts));
  const names = (cells: Cells, parts: Partial<Recipe>) =>
    out(cells, { take: "names", of: "A", ...parts }).came?.lines.map(({ row, rows }) => [row, rows.length]);
  const days = [["1/5/2041"], [""], ["12/30/2040"], ["January 5, 2041"]];
  assert.deepEqual(names(days, up("A")), [
    ["r03", 1],
    ["r01", 2],
  ]);
});

test("a row without a usable cell is passed over and told, and where none is usable nothing comes out", () => {
  const paid = [
    ["Oak", "$5", "1/5/2041"],
    ["Elm", "(500)", ""],
    ["Ash", "€7", "soon"],
    ["Fir", "", "1/6/2041"],
  ];
  const cases: readonly (readonly [Cells, Partial<Recipe>, string])[] = [
    [paid, { take: "sum", of: "B" }, "part: r01=$5 r02B? r03B? r04B-"],
    [paid, { take: "last", of: "C" }, "part: r04 r02C- r03C?"],
    [paid, up("C"), "r01 r04 r02 r03"],
    [paid, { ...up("C"), most: 1 }, "part: r01 r02C- r03C?"],
    [paid, { always: [is("A", "Elm")], take: "sum", of: "B" }, "amount_unread r02B?"],
    // An empty cell surely meets no condition; of one that isn't read nobody can tell.
    [paid, { always: [is("C", "2041-01-05")], take: "count" }, "r01=1 r02C-"],
    [
      paid,
      { always: [{ column: "B", test: "less than", value: "9" }], take: "count" },
      "part: r01=1 r02B? r03B? r04B-",
    ],
    [[["none"], ["$5"], ["none"], ["$7"]], { take: "sum", of: "A" }, "part: r02=$12 r01A? r03A?"],
    [[["$5"], ["7"]], { take: "sum", of: "A" }, "units_mixed"],
    [[["$5"], ["7"]], up("A"), "units_mixed"],
    [[["€1,000"], ["€200"]], up("A"), "order_unread"],
    [[["2041-07"], ["2040-11"]], up("A"), "r02 r01"],
    [[["5/6/2041"], ["13/5/2041"]], { take: "first", of: "A" }, "day_unread r01A? r02A?"],
  ];
  for (const [cells, parts, expected] of cases) assert.equal(told(cells, parts), expected, JSON.stringify(parts));
});

test("the first few have all that share the last place, and what a recipe of found/calc can't say is told", () => {
  const few = (most: number) => {
    const { came, cut } = out([["9"], ["7"], ["7"], ["5"]], { ...down("A"), most });
    return [came?.lines.length, cut];
  };
  assert.deepEqual(few(2), [3, { shown: 3, of: 4 }]);
  assert.deepEqual(few(4), [4, null]);
  const any: Recipe["any"] = [[is("A", "9")], [{ column: "A", test: "is empty", value: null }]];
  const { apart } = out([["9"], ["7"]], { any, take: "names", of: "A", ...down("A"), most: 1 });
  assert.deepEqual(apart, ["rows_joined", "cells_empty", "names_once", "first_few"]);
});

test("a name written in two ways is told, and the outcome isn't the whole", () => {
  const cells = [
    ["Acme", "$5"],
    ["ACME", "$6"],
    ["Zoo", "$7"],
  ];
  const alike = (parts: Partial<Recipe>, table: Cells = cells) => {
    const made = out(table, parts);
    return [made.came?.isWhole, made.alike];
  };
  const both = (...of: readonly string[]) => [false, [{ column: "A", cells: of }]];
  assert.deepEqual(alike({ group: "A", take: "sum", of: "B" }), both("Acme", "ACME"));
  assert.deepEqual(alike({ always: [is("A", "Acme")], take: "count" }), both("ACME", "Acme"));
  const named: Condition = { column: "A", test: "is one of", value: ["Acme", "ACME"] };
  assert.deepEqual(alike({ always: [named], take: "count" }), [true, []]);
  assert.deepEqual(alike({ take: "count" }), [true, []]);
  // An accent written as a sign of its own looks the same: that is one name.
  const accents = [["Caf\u00e9"], ["Cafe\u0301"], ["CAF\u00c9"]];
  assert.deepEqual(alike({ take: "names", of: "A" }, accents), both("Cafe\u0301", "CAF\u00c9"));
});

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a row that is as much as others counted with it is told, by those of its parts that are counted too", () => {
  const plain = [
    ["Oak, north", "$10"],
    ["Oak, south", "$20"],
    ["Oak", "$30"],
    ["Elm, north", "$5"],
    ["Elm, south", "$7"],
    ["Elm", "$12"],
    ["Both", "$42"],
  ];
  const twice = (cells: Cells, parts: Partial<Recipe>) =>
    out(cells, parts).twice.map(({ row, letter, of }) => `${row}${letter}=${of.join("+")}`);
  const sum = { take: "sum", of: "B" } as const;
  const each = ["r03B=r01+r02", "r06B=r04+r05", "r07B=r03+r06"];
  assert.deepEqual(twice(plain, sum), each);
  assert.deepEqual(twice(plain, { take: "count" }), each);
  const without = (...names: readonly string[]): readonly Condition[] =>
    names.map((value) => ({ column: "A", test: "is not", value }));
  assert.deepEqual(twice(plain, { ...sum, always: without("Oak", "Elm") }), ["r07B=r01+r02+r04+r05"]);
  assert.deepEqual(twice(plain, { ...sum, always: without("Oak", "Elm", "Oak, north") }), ["r07B=r02+r04+r05"]);
  // One that stands above what it sums up.
  const above = [
    ["Both", "$42"],
    ["Oak", "$30"],
    ["Elm", "$12"],
  ];
  assert.deepEqual(twice(above, sum), ["r01B=r02+r03"]);
});
