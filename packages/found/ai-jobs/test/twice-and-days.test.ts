// What is told beside what came out of a table: a row counted that adds up others, whichever of these are counted too, and a
// column of days that the recipe went by though most of its cells are something else. The tables are invented.

import assert from "node:assert/strict";
import { test } from "node:test";
import { daysOf, outOf, type Recipe, readyOf } from "../src/carried-out.ts";
import { tableOf } from "../src/table.ts";

const ready = (rows: readonly string[]) =>
  readyOf(
    tableOf(
      ["", ""],
      rows.map((row) => row.split(" ")),
    ),
  );
const LIST: Recipe = {
  ...{ always: [], any: [], group: "none", take: "list", of: "none" },
  ...{ limit: "none", sort: "none", order: "none", most: "none" },
};

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("a row that adds up others is told wherever it stands, by those of them that are counted", () => {
  const twice = (rows: readonly string[], ...left: readonly string[]) => {
    const always = left.map((value) => ({ column: "A", test: "is not", value }) as const);
    const { twice: told } = outOf(ready(rows), { ...LIST, always, take: "sum", of: "B" }, null);
    return told.map(({ row, of }) => `${row}=${of.join("+")}`);
  };
  const above = ["Both $42", "Oak $30", "Elm $12"];
  assert.deepEqual(twice(above), ["r01=r02+r03"]);
  assert.deepEqual(twice(above, "Elm"), ["r01=r02"]);
  assert.deepEqual(twice(above, "Oak", "Elm"), []);
  assert.deepEqual(twice(["Both $42", "Oak $30", "Elm $12", "Ash (5)"], "Elm"), []);
  // One that adds up two rows and their sum.
  assert.deepEqual(twice(["North $10", "South $20", "Oak $30", "All $60"], "Oak"), ["r04=r01+r02"]);
});

test("a column of which few cells are days is gone by where these make the groups, the names or the order", () => {
  const bills = ready(["Ash 1/5/2041", "Elm pending", "Oak pending", "Fir 2/5/2041", "Bay unpaid"]);
  const named = { column: "A", test: "is one of", value: ["Ash", "Fir"] } as const;
  const days = (parts: Partial<Recipe>) => {
    const recipe = { ...LIST, ...parts };
    return daysOf(bills, recipe, outOf(bills, recipe, null).came?.lines ?? []).map(({ column }) => column);
  };
  const byDays: readonly Partial<Recipe>[] = [
    { group: "B", take: "count" },
    { take: "names", of: "B" },
    { sort: "B", order: "up" },
  ];
  for (const parts of byDays) assert.deepEqual(days({ ...parts, always: [named] }), ["B"], JSON.stringify(parts));
  const unpaid = { column: "B", test: "is", value: "pending" } as const;
  for (const parts of byDays) assert.deepEqual(days({ ...parts, always: [unpaid] }), [], JSON.stringify(parts));
});
