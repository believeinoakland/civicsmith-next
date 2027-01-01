// What stands beside a condition or a limit without being asked for: a remark is dropped, and whatever may change which rows are
// kept goes back. And what is proven of a grouping once names were read. The tables are invented: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { tableRecipe } from "../contract.ts";
import { readyOf } from "../src/carried-out.ts";
import { type Condition, limitOf } from "../src/conditions.ts";
import { groupProofs } from "../src/group-proof.ts";
import { tableOf } from "../src/table.ts";
import { drive, inTurn } from "./driven.ts";
import { HANDED } from "./pin.ts";

const HEADINGS = ["Who", "Kind", "Paid"];
const ROWS = [
  ["Parks", "fee", "11"],
  ["Roads", "fee", "23"],
  ["Parks", "rent", "31"],
  ["Zoo", "rent", "47"],
];
const ready = readyOf(tableOf(HEADINGS, ROWS));
const PARKS: Condition = { column: "A", test: "is", value: "Parks" };
const MORE = { test: "more than", value: "5" };

// canon:bgsqf1 — An AI's reply is taken in any form whose meaning is plain, and nothing in it is guessed
test("a remark beside a condition or a limit is dropped, and anything else there sends it back", () => {
  const idle: readonly { readonly [name: string]: JsonValue }[] = [
    { why: "not the zoo" },
    { Reason: "as asked" },
    { _comment: null },
    { unless: null },
    { not: false },
    { Not: " False" },
  ];
  for (const beside of idle) {
    const repairs = ["field_dropped"];
    assert.deepEqual(ready.conditions.always([{ ...PARKS, ...beside }]), { value: [PARKS], repairs, findings: [] });
    assert.deepEqual(limitOf({ ...MORE, ...beside }), { value: MORE, repairs, findings: [] });
  }
  const turning: readonly { readonly [name: string]: JsonValue }[] = [
    ...[true, "true", "yes", "", null, 0, [], { value: "Zoo" }].map((not) => ({ not })),
    ...[{ Not: "true" }, { " NOT": "True" }, { negate: "true" }, { negated: false }, { exclude: "Zoo" }],
    ...[{ vlaue: "Zoo" }, { operator: "is not" }, { or: "Zoo" }, { of: "C" }, { description: "only large ones" }],
    ...[{ unless: "" }, { why: true }],
  ];
  for (const beside of turning) {
    const [condition, limit] = [
      { ...PARKS, ...beside },
      { ...MORE, ...beside },
    ];
    const back = (given: JsonValue) => [{ code: "not_offered", words: JSON.stringify(given) }];
    const { value, findings } = ready.conditions.always([condition]);
    assert.deepEqual([value, findings], [null, back(condition)]);
    assert.equal(ready.conditions.any([[condition]]).value, null);
    assert.deepEqual([limitOf(limit).value, limitOf(limit).findings], [null, back(limit)]);
  }
});

test("a condition turned round by a text goes back, and no row is kept by its opposite", () => {
  const rows = ROWS.map((cells, n) => ({ id: `r-${n + 1}`, cells }));
  const made = tableRecipe(HANDED, { title: "", headings: HEADINGS, rows, question: "Who but Parks was paid?" });
  const turned = {
    ...{ "can't": null, always: [{ ...PARKS, not: "true" }], any: [], group: "none", of: "none" },
    ...{ take: "list", result: null, sort: "none", order: "none", most: null },
  };
  const unread = drive(made, inTurn(turned)).result;
  assert.deepEqual([unread.recipe, unread.came, unread.notCarried], [null, null, "not_answered"]);
  const { sent, result } = drive(made, inTurn(turned, { always: [{ ...PARKS, test: "is not" }] }));
  assert.equal(sent.length, 2);
  assert.deepEqual(result.came, { is: "rows", isWhole: true, rows: ["r-2", "r-4"] });
});

// canon:24z7dk — Only what the program can prove wrong and can't put right goes back to an AI
test("one figure of only the first few rows goes back, and isn't made of all rows", () => {
  const rows = ROWS.map((cells, n) => ({ id: `r-${n + 1}`, cells }));
  const made = tableRecipe(HANDED, { title: "", headings: HEADINGS, rows, question: "What do the two largest make?" });
  const summed = {
    ...{ "can't": null, always: [], any: [], group: "none", of: "C", take: "sum" },
    ...{ result: null, sort: "none", order: "none", most: null },
  };
  const cases: readonly (readonly [{ readonly [id: string]: JsonValue }, string | null])[] = [
    [{}, null],
    [{ sort: "C", order: "down" }, null],
    [{ most: 1 }, null],
    [{ sort: "result", order: "down", most: 1 }, null],
    [{ most: 2 }, "at_fault"],
    [{ sort: "C", order: "down", most: 2 }, "at_fault"],
    [{ sort: "result", order: "down", most: 2 }, "at_fault"],
    [{ sort: "C", order: "down", most: 1 }, "at_fault"],
    [{ group: "A", sort: "result", order: "down", most: 2 }, null],
  ];
  for (const [parts, why] of cases) {
    const { sent, result } = drive(made, inTurn({ ...summed, ...parts }));
    assert.equal(sent.length > 1, why !== null, JSON.stringify(parts));
    assert.equal(result.notCarried, why, JSON.stringify(parts));
  }
  const first = { ...summed, sort: "C", order: "down", most: 2 };
  const { sent, result } = drive(made, inTurn(first, { take: "list", most: 2 }, { take: "list", of: "none" }));
  assert.ok(sent[1]?.said.includes(`You gave 2 here, and "sum" for "take". The two don't go together.`));
  assert.deepEqual(result.came, { is: "rows", isWhole: true, rows: ["r-4", "r-3"] });
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("that a grouping makes one group is proven once the names are read, and not before", () => {
  const proofOf = groupProofs(ready);
  const read = { always: [{ column: "A", test: "read", value: "green" } as const], any: [] };
  assert.equal(proofOf("B", read), null);
  const keeping =
    (...kept: readonly string[]) =>
    (_column: string, _looksFor: string, name: string): boolean =>
      kept.includes(name);
  assert.deepEqual(proofOf("A", read, keeping("Parks")), { is: "one_group", rows: 2 });
  assert.equal(proofOf("B", read, keeping("Parks")), null);
  assert.equal(proofOf("B", read, keeping("Zoo")), null);
  assert.deepEqual(proofOf("C", read), { is: "few_together" });
});
