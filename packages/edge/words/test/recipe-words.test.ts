// What a member is told of a table's recipe and of what came out. The tables are invented.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Part, ProposedRecipe, RowCondition, TableRecipe } from "@civicsmith/found-ai-jobs";
import { recipeWords, say } from "../contract.ts";

const HEADINGS = ["Department", "Paid", "Vendor", "Paid ", ""];
const NO_FAULT: Part = { faults: [], open: null };
const LIST: ProposedRecipe = {
  ...{ always: [], any: [], group: null, take: "list", of: null },
  ...{ limit: null, sort: null, order: null, most: null },
};
/** What came of a recipe: of `all` rows the first `kept` are kept, and after them stand the lines that add up others. */
const made = (
  [all, kept]: readonly [number, number],
  recipe: Partial<ProposedRecipe>,
  over: Partial<TableRecipe> = {},
): TableRecipe => ({
  cant: null,
  rows: [
    ...Array.from({ length: all }, (_, n) => ({ row: `k${n}`, keeps: n < kept })),
    ...(over.sums ?? []).map((row) => ({ row, keeps: null })),
  ],
  recipe: { ...LIST, ...recipe },
  parts: {
    ...{ cant: NO_FAULT, always: NO_FAULT, any: NO_FAULT, group: NO_FAULT, of: NO_FAULT, take: NO_FAULT },
    ...{ limit: NO_FAULT, sort: NO_FAULT, order: NO_FAULT, most: NO_FAULT },
  },
  came: { is: "rows", isWhole: true, rows: Array.from({ length: kept }, (_, n) => `k${n}`) },
  ...{ notCarried: null, apart: [], twice: [], passed: [], sums: [] },
  ...{ read: [], absent: [], alike: [], cut: null, days: [], grouping: null },
  ...over,
});
const said = (one: TableRecipe): readonly string[] => recipeWords(one, HEADINGS).map(({ says }) => say(says));
const PARKS: RowCondition = { column: 0, test: "is", values: ["Parks"] };

// canon:fahg3b — The assistant may propose a recipe, a table's types or structure, and explain lint; each is a proposal a member adopts
test("rows kept, what is taken of them, a limit, their order and how many are said in everyday words", () => {
  const paid: RowCondition = { column: 1, test: "between", values: ["500", "12500"] };
  const sums = made(
    [2000, 132],
    {
      ...{ always: [PARKS, paid], group: 2, take: "sum", of: 1, limit: { test: "more", values: ["5000"] } },
      ...{ sort: "result", order: "down", most: 5 },
    },
    { cut: { shown: 6, of: 23 } },
  );
  assert.deepEqual(said(sums), [
    "Of 2,000 rows 132 are kept: those whose 'Department' is 'Parks' and whose 'Paid' (the first) is from 500 to 12,500 (both included).",
    "The numbers in 'Paid' (the first) are added up for each 'Vendor'.",
    "Only those are given whose figure is more than 5000 (not 5000 itself).",
    "The largest is at the top.",
    "Only the first 6 of 23 are given. Asked for: 5. The others share the last place.",
  ]);
  assert.deepEqual(
    recipeWords(sums, HEADINGS).map(({ about }) => about),
    ["always", "take", "limit", "sort", "most"],
  );

  // Conditions joined by "or", beside one that holds for all; and a word of the AI's, which no sentence has.
  const words = { byAi: "PLANTED" };
  const joined: Partial<ProposedRecipe> = {
    always: [{ column: 2, test: "is_filled" }],
    any: [
      [PARKS, { column: 3, test: "less", values: ["2041-07-01"] }],
      [{ column: 0, test: "one_of", values: ["Roads", words] }],
    ],
    take: "count",
  };
  const absent = { absent: [{ column: 0, words }] };
  const beside = [
    "The rows kept are counted.",
    "What was looked for in 'Department' has a word that none of its cells has. It stands beside this.",
  ];
  assert.deepEqual(said(made([10, 3], joined, absent)), [
    "Of 10 rows 3 are kept: those whose 'Vendor' isn't empty, and of these only those whose 'Department' is 'Parks' and whose 'Paid' (the second) is before 7/1/2041 (not that day itself), or those whose 'Department' is one of these: 'Roads', a word that none of its cells has.",
    ...beside,
  ]);
  assert.deepEqual(said(made([10, 10], joined, absent)), [
    "All 10 rows meet this: 'Vendor' isn't empty; and also this: 'Department' is 'Parks' and 'Paid' (the second) is before 7/1/2041 (not that day itself); or 'Department' is one of these: 'Roads', a word that none of its cells has.",
    ...beside,
  ]);
});

test("none, one and all of the rows are said as such, and each test by a number, a day and a word", () => {
  const kept = (of: readonly [number, number], ...always: readonly RowCondition[]) => said(made(of, { always }))[0];
  const vendor: RowCondition = { column: 2, test: "is", values: ["0012"] };
  assert.equal(kept([2000, 2000]), "All 2,000 rows are kept.");
  assert.equal(kept([1, 1]), "The only row is kept.");
  assert.equal(kept([1, 1], vendor), "The only row meets this: 'Vendor' is '0012'.");
  assert.equal(kept([1, 0], vendor), "The only row isn't kept. What was looked for: 'Vendor' is '0012'.");
  assert.equal(kept([9, 1], vendor), "1 of 9 rows is kept. What was looked for: 'Vendor' is '0012'.");
  const cases: readonly (readonly [RowCondition, string])[] = [
    [{ column: 4, test: "is_empty" }, "column 5 (it has no heading) is empty"],
    [{ column: 2, test: "is_not", values: ["2041"] }, "'Vendor' isn't 2041"],
    [{ column: 2, test: "one_of", values: ["-10000.50"] }, "'Vendor' is -10,000.50"],
    [{ column: 2, test: "less", values: ["5"] }, "'Vendor' is less than 5 (not 5 itself)"],
    [{ column: 2, test: "at_most", values: ["5"] }, "'Vendor' is 5 or less"],
    [{ column: 2, test: "at_least", values: ["5"] }, "'Vendor' is 5 or more"],
    [{ column: 2, test: "at_most", values: ["2041-12-31"] }, "'Vendor' is 12/31/2041 or earlier"],
    [{ column: 2, test: "more", values: ["2041-12-31"] }, "'Vendor' is after 12/31/2041 (not that day itself)"],
    [{ column: 2, test: "at_least", values: ["2041-12-31"] }, "'Vendor' is 12/31/2041 or later"],
  ];
  for (const [condition, expected] of cases)
    assert.equal(kept([9, 0], condition), `None of 9 rows is kept. What was looked for: ${expected}.`);
  // Of none no order is said. Where all there are share the last place, it is said that more are given than were asked for.
  const sorted = { sort: 1, order: "down" } as const;
  assert.deepEqual(said(made([9, 0], { ...sorted, always: [vendor] })).slice(1), ["Every row kept is given."]);
  assert.equal(
    said(made([3, 3], { ...sorted, most: 2 })).at(-1),
    "3 are given. Asked for: 2. The others share the last place.",
  );
});

test("what an AI read, the day gone by, and what may be missing or counted twice stand after it", () => {
  const looksFor = { byAi: "PLANTED" };
  const cells = [true, false, false].map((keeps, n) => ({ cell: `name ${n}`, keeps, rows: 1 }));
  const names = made(
    [10, 2],
    { always: [{ column: 2, test: "read", looksFor }], take: "names", of: 2, sort: 2, order: "up" },
    { read: [{ column: 2, looksFor, cells }], apart: ["names_once", "order_by_letters"] },
  );
  assert.deepEqual(said(names), [
    "Of 10 rows 2 are kept: those whose 'Vendor' fits, as an AI read it.",
    "An AI read which cells of 'Vendor' fit. Kept: 1 of 3. Each stands below.",
    "Each different name or word in 'Vendor' is given once.",
    "They are in the order of 'Vendor', the letter A at the top.",
    "What has nothing there, or nothing that can be read, stands at the end.",
  ]);
  const last = made(
    [5, 5],
    { take: "last", of: 3, sort: 3, order: "down", most: 1 },
    {
      days: [{ column: 3, span: ["1/5/2041", "3/1/2041"], cells: [] }],
      passed: [
        { row: "k1", column: 3, why: "empty" },
        { row: "k2", column: 1, why: "unread" },
        { row: "k3", column: 1, why: "unread" },
      ],
      ...{ alike: [{ column: 2, cells: ["Acme", "ACME"] }], sums: ["sum"], cut: { shown: 1, of: 2 } },
      twice: [
        { row: "k1", column: 1, of: ["k2", "k3"] },
        { row: "k4", column: 1, of: ["k2", "k3"] },
      ],
    },
  );
  assert.deepEqual(said(last), [
    "All 5 rows are kept.",
    "Of the rows kept the one with the latest day in 'Paid' (the second) is given. Where several have that day, all of them are.",
    "They are in the order of 'Paid' (the second), the latest at the top.",
    "Only the first of 2 is given.",
    "This goes by 'Paid' (the second), from 1/5/2041 to 3/1/2041.",
    "This is without 2 rows whose 'Paid' (the first) can't be read.",
    "This is without 1 row that has nothing in 'Paid' (the second).",
    "These look like one in 'Vendor', and are taken for different ones: 'Acme', 'ACME'.",
    "1 row was left out as a line that sums up others.",
    "2 rows that are counted are each as much as some others together. Some or all of those are counted too, so something may be counted twice. They stand below.",
  ]);
});

test("that each row is a group, that nearly each is, or that all are one, is said after what is taken", () => {
  const grouped = (kept: number, groups: number, group = 2) => {
    const one = made([30, kept], { group, take: "count" }, { grouping: { rows: kept, groups } });
    return recipeWords(one, HEADINGS)
      .slice(1)
      .map(({ about, says }) => [about, say(says)]);
  };
  assert.deepEqual(grouped(2, 1, 4), [
    ["take", "The rows kept are counted for each column 5 (it has no heading)."],
    ["group", "In column 5 (it has no heading) all 2 rows kept are the same, so there is only one group."],
  ]);
  assert.deepEqual(grouped(4, 4)[1], [
    "group",
    "In 'Vendor' no two of the 4 rows kept are the same, so each is a group of its own.",
  ]);
  assert.deepEqual(grouped(20, 19)[1], [
    "group",
    "Nearly every entry in 'Vendor' is different. The 20 rows kept make 19 groups.",
  ]);
});

test("where nothing came out one sentence says why, and what an AI wrote stands in none", () => {
  const nothing = { recipe: null, came: null };
  assert.deepEqual(said(made([3, 0], {}, { ...nothing, cant: { byAi: "PLANTED" }, notCarried: "no_column_tells" })), [
    "The AI says that no column of this table tells what was asked. What it says stands beside this. Nothing was worked out.",
  ]);
  assert.deepEqual(said(made([3, 0], {}, { ...nothing, notCarried: "not_answered" })), [
    "Not every part of the recipe has an answer.",
  ]);
  assert.deepEqual(said(made([3, 0], {}, { came: null, notCarried: "names_unread" })), [
    "Some of the names that had to be read have no answer, so nothing is shown.",
  ]);
});
