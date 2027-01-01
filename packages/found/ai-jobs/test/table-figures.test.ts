// What a member is told beside a table's figure: rows whose number is the sum of others counted, cells that nobody read, and an AI's "no".

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { tableRecipe } from "../contract.ts";
import { carriedOut } from "../src/carried-out.ts";
import { tableOf } from "../src/table.ts";
import { drive, onlyJob } from "./driven.ts";
import { HANDED } from "./pin.ts";

type Cells = readonly (readonly string[])[];
function made(cells: Cells) {
  const job = tableRecipe(HANDED, {
    ...{ title: "Paid", question: "How much was paid?" },
    headings: (cells[0] ?? []).map(() => ""),
    rows: cells.map((own, n) => ({ id: `k${n + 1}`, cells: own })),
  });
  assert.ok(job.ok);
  return job;
}
/** The result for a table whose first row is kept where its number is among `keeps`, with what the AI says of what came out. */
function driven(cells: Cells, keeps: readonly number[], parts: { readonly [id: string]: string }, look: JsonValue) {
  const [labels, rows] = [
    (cells[0] ?? []).map((_, n, all) => ["ABC"[n], n === all.length - 1 ? "money" : "category"]),
    cells.map((_, n) => [`r0${n + 1}`, keeps.includes(n + 1) ? "keep" : "leave"]),
  ];
  const first = { ...Object.fromEntries([...labels, ...rows]), group: "none", sort: "none", order: "none", ...parts };
  return drive(made(cells), ({ purpose }) => (purpose === "result" ? look : first));
}
const figure = (of: string) => ({ is: "figure", figure: of });
const YES = { stands: "yes" };

// Nothing but the numbers shows which of these rows sum up others.
const PLAIN = [
  ["Oak, north", "$10"],
  ["Oak, south", "$20"],
  ["Oak", "$30"],
  ["Elm, north", "$5"],
  ["Elm, south", "$7"],
  ["Elm", "$12"],
  ["Both", "$42"],
];
// Of these the cells that are left out show it too.
const WITH_KINDS = [
  ["Oak", "a", "$10"],
  ["Oak", "b", "$20"],
  ["Oak", "", "$30"],
  ["Elm", "a", "$5"],
  ["Elm", "b", "$7"],
  ["Elm", "", "$12"],
  ["Both", "", "$42"],
];

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a member is told which row counted is the sum of others counted, and where it likely sums them up the recipe has a fault", () => {
  const sum = { take: "sum", of: "B" };
  const all = [1, 2, 3, 4, 5, 6, 7];
  const told = (cells: Cells, keeps: readonly number[], parts: { readonly [id: string]: string }) => {
    const { came, twice } = driven(cells, keeps, parts, YES).result;
    return [came, twice.map(({ row, column, of }) => [row, column, ...of])];
  };
  const each = (column: number) => [
    ["k3", column, "k1", "k2"],
    ["k6", column, "k4", "k5"],
    ["k7", column, "k3", "k6"],
  ];
  assert.deepEqual(told(PLAIN, all, sum), [figure("$126"), each(1)]);
  assert.deepEqual(told(PLAIN, [1, 2, 4, 5], sum), [figure("$42"), []]);
  // Of a sum whose parts aren't kept the rows of those are told, and nothing where one of them isn't counted.
  assert.deepEqual(told(PLAIN, [1, 2, 4, 5, 7], sum), [figure("$84"), [["k7", 1, "k1", "k2", "k4", "k5"]]]);
  assert.deepEqual(told(PLAIN, [1, 7], sum), [figure("$52"), []]);
  // One that stands above what it sums up.
  const above = [
    ["Both", "$42"],
    ["Oak", "$30"],
    ["Elm", "$12"],
  ];
  assert.deepEqual(told(above, [1, 2, 3], sum), [figure("$84"), [["k1", 1, "k2", "k3"]]]);
  assert.deepEqual(told(WITH_KINDS, all, { take: "count", of: "none" }), [figure("7"), each(2)]);

  const found = (...keeps: readonly string[]) => {
    const values = new Map([["take", "sum"], ["of", "C"], ...keeps.map((id) => [id, "keep"] as const)] as const);
    return [...onlyJob(made(WITH_KINDS)).check(values)].flatMap(([id, own]) => own.map(({ says }) => [id, says]));
  };
  assert.deepEqual(found("r01", "r07"), [
    [
      "r07",
      'You gave "keep" for this row and for r01, and C of this row is as much as r03 + r06, and C of r03 is as much as r01 + r02, and C of r06 is as much as r04 + r05.',
    ],
  ]);
  assert.deepEqual(found("r03", "r06", "r07"), [
    ["r07", 'You gave "keep" for this row and for r03, r06, and C of this row is as much as r03 + r06.'],
  ]);
});

test("a member is told of cells that the program can't read, kept or not, and nobody calls their column wrong", () => {
  const cells = [
    ["Oak", "$5"],
    ["Elm", "(500)"],
    ["Ash", "€7"],
    ["Fir", ""],
  ];
  const told = (keeps: readonly number[]) => {
    const { came, unread } = driven(cells, keeps, { take: "sum", of: "B" }, YES).result;
    return [came, unread];
  };
  assert.deepEqual(told([1]), [figure("$5"), ["k2", "k3"]]);
  assert.deepEqual(told([1, 2]), [null, ["k2", "k3"]]);

  const job = onlyJob(
    made([
      ["€5", "5.1.2041"],
      ["€7", "6.1.2041"],
    ]),
  );
  const found = (parts: { readonly [id: string]: string }) => [...job.check(new Map(Object.entries(parts)))];
  assert.deepEqual(found({ take: "sum", of: "A", r01: "keep" }), []);
  assert.deepEqual(found({ take: "last", of: "B", r01: "keep" }), []);
});

test("amounts and days that aren't read are put in no order by their letters, nor days whose month may stand second", () => {
  const out = (cells: readonly string[], parts: { readonly take: "list" | "first" }) => {
    const table = tableOf(
      [""],
      cells.map((one) => [one]),
    );
    const by =
      parts.take === "list" ? { of: "none", sort: "A", order: "up" } : { of: "A", sort: "none", order: "none" };
    const came = carriedOut(table, ["r01", "r02"], { group: "none", ...parts, ...by } as Parameters<
      typeof carriedOut
    >[2]);
    return typeof came !== "string" && came.is === "rows" ? came.rows : came;
  };
  assert.equal(out(["€1,000", "€200"], { take: "list" }), "order_unread");
  assert.equal(out(["Jan. 5", "Feb. 3"], { take: "list" }), "order_unread");
  assert.deepEqual(out(["2041-07", "2040-11"], { take: "list" }), ["r02", "r01"]);
  assert.deepEqual(out(["5/6/2041", "4/13/2041"], { take: "first" }), ["r02"]);
  assert.equal(out(["5/6/2041", "13/5/2041"], { take: "first" }), "day_unread");
});

test("that no row answers the question comes out too, and is shown to the AI", () => {
  const none = (parts: { readonly [id: string]: string }) => driven(PLAIN, [], parts, YES);
  const { sent, result } = none({ take: "list", of: "none", sort: "A", order: "up" });
  assert.deepEqual([result.came, result.apart, result.stands], [{ is: "rows", rows: [] }, [], true]);
  assert.ok(sent[1]?.said.includes("\nRows kept: 0 of 7\n"));
  assert.ok(sent[1]?.said.includes("\nWhat came out, whole (0 lines, from 0 rows kept):\nnothing\n"));
  assert.deepEqual(none({ take: "count", of: "none" }).result.came, figure("0"));
  assert.deepEqual(none({ take: "sum", of: "B" }).result.came, figure("$0"));
});

test("a member is told that the AI said no to what came out and had nothing better", () => {
  const stands = (look: JsonValue) => driven(PLAIN, [1, 2], { take: "sum", of: "B" }, look).result.stands;
  assert.equal(stands(YES), true);
  assert.equal(stands({ stands: "no" }), false);
  assert.equal(stands({ stands: "no", of: "A" }), false);
  assert.equal(stands({ stands: "no", r02: "leave" }), null);
  // Half of a change isn't the one that it gave.
  assert.equal(stands({ stands: "no", r02: "leave", take: "the mean" }), false);
  assert.equal(stands({ r02: "leave" }), null);
});
