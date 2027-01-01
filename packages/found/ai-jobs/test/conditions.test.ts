// The conditions of a table's recipe: how what an AI gave is read, and which rows they keep. The table is invented.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { parseDecimal } from "@civicsmith/found-calc";
import { columnsOf } from "../src/columns.ts";
import {
  type Condition,
  Conditions,
  isWithin,
  limitOf,
  mostOf,
  type NameKept,
  placedLimit,
} from "../src/conditions.ts";
import { tableOf } from "../src/table.ts";

const on = (headings: readonly string[], rows: readonly (readonly string[])[]) => {
  const table = tableOf(headings, rows);
  return { table, conditions: new Conditions(columnsOf(table, new Set())) };
};
const { table, conditions } = on(
  ["Who", "Paid", "On", "Nr"],
  [
    ["Parks", "$1,200", "1/5/2041", "1"],
    ["Roads", "30", "2/5/2041", "2"],
    ["", "", "", ""],
    ["Zoo", "n/a", "soon", "3"],
    ["0012", "1,200", "March 1, 2041", "4"],
  ],
);
const one = (column: string, test: Condition["test"], value: Condition["value"]): Condition => ({
  column,
  test,
  value,
});
const [parks, zoo] = [one("A", "is", "Parks"), one("A", "is", "Zoo")];

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("conditions are read in any plain form, and what was read once comes back the same", () => {
  const always: readonly (readonly [JsonValue, readonly Condition[], readonly string[]])[] = [
    [null, [], ["empty_read"]],
    ["none", [], ["empty_read"]],
    [[], [], []],
    [[[]], [], ["empty_read"]],
    [parks, [parks], ["one_as_list"]],
    [[[parks, zoo]], [parks, zoo], ["list_as_one"]],
    [[{ column: "a", test: "IS", value: "parks" }], [parks], ["spelling", "spelling"]],
    [[{ column: "B", test: ">=", value: 30 }], [one("B", "at least", "30")], ["spelling"]],
    [[{ column: "B", test: "less than", value: "$1,200" }], [one("B", "less than", "1200")], ["spelling"]],
    [[{ column: "C", test: "at most", value: "February 5, 2041" }], [one("C", "at most", "2041-02-05")], ["spelling"]],
    [[{ column: "C", test: "is", value: "1/5/2041" }], [one("C", "is", "2041-01-05")], ["spelling"]],
    [[{ column: "B", test: "between", value: [500, "5"] }], [one("B", "between", ["5", "500"])], ["spelling"]],
    [[{ column: "A", test: "is one of", value: "Zoo" }], [one("A", "is one of", ["Zoo"])], ["one_as_list"]],
    [[{ column: "A", test: "is", value: ["Zoo"] }], [zoo], ["list_as_one"]],
    [[{ column: "A", test: "is empty", value: "" }], [one("A", "is empty", null)], ["empty_read"]],
    [[{ column: "A", test: "is", value: "0012" }], [one("A", "is", "0012")], []],
    [[{ ...parks, why: "as asked" }], [parks], ["field_dropped"]],
  ];
  for (const [given, value, repairs] of always) {
    assert.deepEqual(conditions.always(given), { value, repairs, findings: [] });
    assert.deepEqual(conditions.always(value), { value, repairs: [], findings: [] });
  }
  const any: readonly (readonly [JsonValue, readonly (readonly Condition[])[], readonly string[]])[] = [
    [null, [], ["empty_read"]],
    [[], [], []],
    [[[]], [], ["empty_read"]],
    [parks, [[parks]], ["one_as_list"]],
    [[parks], [[parks]], ["one_as_list"]],
    [[[parks], zoo], [[parks], [zoo]], ["one_as_list"]],
    [[[parks, zoo]], [[parks, zoo]], []],
  ];
  for (const [given, value, repairs] of any) {
    assert.deepEqual(conditions.any(given), { value, repairs, findings: [] });
    assert.deepEqual(conditions.any(value), { value, repairs: [], findings: [] });
  }
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("what can't be read, or can't be carried out on its column, goes back, and a flat list under any in both its readings", () => {
  const ways = [JSON.stringify([[parks], [zoo]]), JSON.stringify([[parks, zoo]])];
  assert.deepEqual(conditions.any([parks, zoo]), { value: null, repairs: [], findings: [{ code: "unclear", ways }] });
  const unread: readonly JsonValue[] = [
    "Parks",
    { column: "E", test: "is", value: "Parks" },
    { column: "A", test: "resembles", value: "Parks" },
    { column: "A", test: "is", value: null },
    { column: "A", test: "is", value: ["Parks", "Zoo"] },
    { column: "A", test: "read", value: "x".repeat(601) },
    { ...parks, not: true },
  ];
  for (const given of unread) {
    const { value, findings } = conditions.always([parks, given]);
    const words = JSON.stringify(given);
    const told = words.length > 300 ? `${words.slice(0, 299)}…` : words;
    assert.deepEqual([value, findings], [null, [{ code: "not_offered", words: told }]]);
  }
  const longest = one("A", "read", "x".repeat(600));
  assert.deepEqual(conditions.always([longest]), { value: [longest], repairs: [], findings: [] });
  /** With what stands of it all the same. */
  const atFault: readonly (readonly [JsonValue, Condition | null])[] = [
    [{ column: "B", test: "more than", value: "many" }, null],
    [{ column: "B", test: "between", value: [1] }, null],
    [{ column: "C", test: "more than", value: 5 }, one("C", "more than", "5")],
    [one("D", "read", "schools"), one("D", "read", "schools")],
  ];
  for (const [given, stands] of atFault) {
    const { value, findings } = conditions.always([given]);
    const column = stands?.column ?? "B";
    const words = JSON.stringify(stands ?? given);
    assert.deepEqual(value, stands === null ? null : [stands]);
    assert.deepEqual(findings, [{ code: "not_offered", words, at: [column], isFirm: true }]);
  }
  assert.equal(conditions.always(Array.from({ length: 40 }, () => parks)).value?.length, 40);
  assert.equal(conditions.always(Array.from({ length: 41 }, () => parks)).value, null);
  assert.equal(conditions.any([[parks], []]).value, null);
});

test("a word that no cell has goes back only where not all were shown, and a day whose month nobody can tell is no day", () => {
  const many = on(
    ["Who"],
    Array.from({ length: 41 }, (_, n) => [`word ${n}`]),
  ).conditions;
  const sought = one("A", "is one of", ["word 1", "Zoo", "Zoo"]);
  const absent = [{ column: "A", words: "Zoo" }];
  assert.deepEqual(many.always([sought]), {
    ...{ value: [sought], repairs: [] },
    findings: [{ code: "figure_not_read", words: "Zoo", at: ["A"] }],
  });
  assert.deepEqual(many.absent([sought]), absent);
  const nobody = one("A", "is not", "Nobody");
  assert.deepEqual(conditions.always([nobody]).findings, []);
  assert.deepEqual(conditions.absent([parks, nobody]), [{ column: "A", words: "Nobody" }]);
  const open = on(["On"], [["13/5/2041"], ["5/6/2041"]]).conditions;
  assert.deepEqual(open.always([one("A", "is", "5/6/2041")]).value, [one("A", "is", "5/6/2041")]);
  assert.equal(open.always([one("A", "more than", "5/6/2041")]).value, null);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a row is kept, left, left for an empty cell alone, or neither, where a cell isn't read", () => {
  const names: NameKept = (_, looksFor, name) =>
    looksFor !== "green" ? null : name === "Parks" ? true : name === "Roads" ? false : null;
  /** For each row: kept, left, or the column on which it hangs, after "-" where it is empty and "?" where it isn't read. */
  const kept = (always: readonly Condition[], any: readonly (readonly Condition[])[] = [], rows = table.rows) =>
    rows
      .map(conditions.keeper(always, any, names))
      .map(({ keeps, passed }) =>
        passed === null ? (keeps === true ? "y" : "n") : `${passed.why === "empty" ? "-" : "?"}${passed.column}`,
      )
      .join(" ");
  const cases: readonly (readonly [Condition, string])[] = [
    [parks, "y n -A n n"],
    [one("A", "is not", "Parks"), "n y -A y y"],
    [one("A", "is one of", ["Parks", "Zoo"]), "y n -A y n"],
    [one("A", "is", "12"), "n n -A n n"],
    [one("A", "is", "0012"), "n n -A n y"],
    [one("A", "is empty", null), "n n y n n"],
    [one("A", "isn't empty", null), "y y n y y"],
    [one("B", "is", "1200"), "y n -B n y"],
    [one("B", "less than", "1200"), "n y -B ?B n"],
    [one("B", "at most", "1200"), "y y -B ?B y"],
    [one("B", "more than", "30"), "y n -B ?B y"],
    [one("B", "at least", "30"), "y y -B ?B y"],
    [one("B", "between", ["31", "1200"]), "y n -B ?B y"],
    [one("C", "is", "2041-01-05"), "y n -C n n"],
    [one("C", "more than", "2041-01-05"), "n y -C ?C y"],
    [one("A", "read", "green"), "y n -A ?A ?A"],
  ];
  for (const [condition, rows] of cases) assert.equal(kept([condition]), rows, JSON.stringify(condition));
  const [paid, later] = [one("B", "at least", "30"), one("C", "more than", "2041-01-05")];
  assert.equal(kept([]), "y y y y y");
  assert.equal(kept([paid], [[parks], [later, one("A", "isn't empty", null)]]), "y y -B ?B y");
  assert.equal(kept([], [[zoo, paid], [one("C", "is empty", null)]]), "n n y ?B n");
  // Left for its empty cell, whatever the other would be.
  assert.equal(kept([parks, paid], [], tableOf(["Who", "Paid"], [["", "n/a"]]).rows), "n");
});

test("a limit and how many are read in any plain form, and a result has the program's names and the AI's own words apart", () => {
  const [more, both] = [
    { test: "more than", value: "50000" } as const,
    { test: "between", value: ["1", "9"] } as const,
  ];
  const limits: readonly (readonly [JsonValue, JsonValue, readonly string[]])[] = [
    [null, "none", []],
    [{ test: "more", value: "$50,000" }, more, ["spelling", "spelling"]],
    [{ test: "between", value: [9, 1] }, both, ["spelling"]],
  ];
  for (const [given, value, repairs] of limits) {
    assert.deepEqual(limitOf(given), { value, repairs, findings: [] });
    assert.deepEqual(limitOf(value), { value, repairs: [], findings: [] });
  }
  for (const given of [{ test: "is not", value: 5 }, { test: "at least", value: "1/5/2041" }, 5])
    assert.equal(limitOf(given).value, null);
  assert.deepEqual(
    [null, 5, "5", 0, 2.5].map((given) => mostOf(given).value),
    ["none", 5, 5, null, null],
  );
  const [nine, large] = [parseDecimal("9"), parseDecimal("50000.00")];
  assert.ok(nine !== null && large !== null);
  assert.deepEqual([isWithin(both, nine), isWithin(both, large), isWithin(more, large)], [true, false, false]);
  assert.deepEqual(placedLimit(more), { test: "more", values: ["50000"] });
  const placed = [
    one("A", "is one of", ["Parks", "Nobody"]),
    one("B", "at least", "30"),
    one("C", "isn't empty", null),
    one("A", "read", "green"),
  ].map((each) => conditions.placed(each));
  assert.deepEqual(placed, [
    { column: 0, test: "one_of", values: ["Parks", { byAi: "Nobody" }] },
    { column: 1, test: "at_least", values: ["30"] },
    { column: 2, test: "is_filled" },
    { column: 0, test: "read", looksFor: { byAi: "green" } },
  ]);
});
