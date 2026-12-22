// A recipe from outside, evaluated within a bound: what would take more is refused by code, and nothing else changes.
import assert from "node:assert/strict";
import { test } from "node:test";
import { evaluate, recipe, streamed } from "./support.ts";

const table = (names: readonly string[], rows: readonly object[]) => ({
  fields: names.map((name) => ({ name, type: "string" })),
  rows,
});
const both = (bound: Record<string, ReturnType<typeof table>>) => [
  bound,
  Object.fromEntries(Object.entries(bound).map(([name, one]) => [name, streamed(one)])),
];
const tables = (...names: string[]) => names.map((name) => ({ name, kind: "table" }));

// canon:2gfktb — The same recipe over the same inputs gives the same result
test("a join of many rows by many of one key is refused past the bound, and answered as before within it", () => {
  const many = (n: number) => Array.from({ length: n }, () => ({ k: "x" }));
  const joined = recipe(
    [
      {
        as: "j",
        op: "join",
        left: "l",
        right: "r",
        on: { left: "k", right: "k" },
        crosswalk: { input: "c", left: "a", right: "b" },
      },
    ],
    "j",
    tables("l", "r", "c"),
  );
  const over = (n: number, pairs = 1) =>
    both({
      l: table(["k"], many(n)),
      r: table(["k"], many(n)),
      c: table(["a", "b"], Array(pairs).fill({ a: "x", b: "x" })),
    });
  // Over the row objects' and the streamed tables' reading alike, and by many ways to one pair as by many pairs.
  for (const bound of [...over(20_000), ...over(2_000, 2_000)])
    assert.deepEqual(evaluate(joined, bound, { cells: 1_000_000 }), {
      ok: false,
      code: "work_over_bound",
      step: "j",
      trace: [],
    });
  for (const bound of over(3)) {
    const { result, ...rest } = evaluate(joined, bound, { cells: 1_000 });
    const { result: free, ...same } = evaluate(joined, bound);
    assert.deepEqual(rest, same);
    if (typeof free.rows === "function") assert.deepEqual([...result.rows()], [...free.rows()]);
    else assert.deepEqual(result, free);
  }
});

test("tables made one from another by the thousand, and dates many years apart, are refused past the bound", () => {
  const steps = Array.from({ length: 20_000 }, (_, n) => ({
    as: `s${n}`,
    op: "select",
    from: n === 0 ? "t" : `s${n - 1}`,
    where: [{ field: "k", test: "eq", value: "x" }],
  }));
  for (const bound of both({ t: table(["k"], [{ k: "x" }]) }))
    assert.equal(evaluate(recipe(steps, "s19999", tables("t")), bound, { cells: 1_000_000 }).code, "work_over_bound");

  const dated = {
    fields: ["a", "b"].map((name) => ({ name, type: "date" })),
    rows: Array(100).fill({ a: "0100-01-01", b: "9900-01-01" }),
  };
  const jurisdiction = {
    view: { weekend: { days: ["sat"] }, holidays: Array.from({ length: 9999 }, (_, year) => ({ year, days: [] })) },
    conflicts: [],
  };
  const counted = recipe(
    [{ as: "d", op: "span", from: "t", start: "a", end: "b", unit: "business days" }],
    "d",
    tables("t"),
  );
  assert.equal(evaluate(counted, { t: dated }, { jurisdiction, cells: 1_000_000 }).code, "work_over_bound");
});
