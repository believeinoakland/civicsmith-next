// What a result says of its groups where the cells show that they put next to no rows together, or all of them into one. The tables
// are invented and the replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { tableRecipe } from "../contract.ts";
import { drive, inTurn, type Replies } from "./driven.ts";
import { HANDED } from "./pin.ts";

type Given = { readonly [id: string]: JsonValue };
const COUNT: Given = {
  ...{ "can't": null, always: [], any: [], group: "none", of: "none" },
  ...{ take: "count", result: null, sort: "none", order: "none", most: null },
};
const tableOf = (headings: readonly string[], rows: readonly (readonly string[])[]) =>
  tableRecipe(HANDED, {
    ...{ title: "", headings, question: "How many of each?" },
    rows: rows.map((cells, n) => ({ id: `m-${n + 1}`, cells })),
  });
const PAID = tableOf(
  ["Who", "Kind", "Paid", "Note"],
  [
    ["Fir", "fee", "12", ""],
    ["Oak", "fee", "27", ""],
    ["Fir", "rent", "35", "late"],
    ["Elm", "rent", "58", "early"],
  ],
);
/** 20 rows: 18 names that differ, and one that stands twice. */
const NAMES = tableOf(
  ["Name", "Set"],
  Array.from({ length: 20 }, (_, n) =>
    n < 2 ? ["Ash", "twin"] : [`${"BCDEFGHIJKLMNOPQRST"[n - 2]}ob`, n === 2 ? "next" : "rest"],
  ),
);
const is = (column: string, value: string): Given => ({ always: [{ column, test: "is", value }] });
/** The grouping of a recipe given again as often as it is asked, and what came out. */
const made = (table: typeof PAID, parts: Given) => drive(table, inTurn({ ...COUNT, ...parts })).result;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("groups that are one, or of a column of which nearly every cell differs, are told with their numbers", () => {
  const all = { group: "A" };
  const few: readonly (readonly [typeof PAID, Given, number, number])[] = [
    [PAID, { group: "C" }, 4, 4],
    [PAID, { ...is("A", "Fir"), take: "sum", of: "C", group: "A" }, 2, 1],
    [PAID, { ...is("B", "fee"), group: "D" }, 2, 1],
    [PAID, { group: "C", result: { test: "more than", value: "9" } }, 4, 4],
    [NAMES, all, 20, 19],
    [NAMES, { ...all, always: [{ column: "B", test: "is one of", value: ["twin", "next"] }] }, 3, 2],
    [NAMES, { ...all, ...is("B", "twin") }, 2, 1],
  ];
  for (const [table, parts, rows, groups] of few) {
    const { came, grouping } = made(table, parts);
    assert.deepEqual([came?.is, grouping], ["groups", { rows, groups }], JSON.stringify(parts));
  }
  const none: readonly Given[] = [
    {},
    { ...is("A", "Oak"), group: "A" },
    { ...is("A", "Fir"), group: "A", take: "list" },
    { take: "names", of: "A" },
    { take: "sum", group: "C" },
  ];
  for (const parts of none) assert.equal(made(PAID, parts).grouping, null, JSON.stringify(parts));
  const put = drive(PAID, inTurn({ ...COUNT, group: "C" }, { group: "A" }));
  assert.deepEqual([put.sent.length, put.result.came?.is, put.result.grouping], [2, "groups", null]);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("that names which were read leave one group is told once they are read, and was never sent back", () => {
  const recipe = { ...COUNT, group: "A", always: [{ column: "A", test: "read", value: "needles" }] };
  const reading =
    (isRead: boolean): Replies =>
    ({ said }, { list }) => {
      if (list === "first") return recipe;
      const names = [...said.matchAll(/^(v\d+): (\w+)$/gm)].map(([, id, name]) => [
        id,
        name === "Fir" ? "keep" : "leave",
      ]);
      return isRead ? Object.fromEntries(names) : undefined;
    };
  const { sent, result } = drive(PAID, reading(true));
  assert.deepEqual(
    sent.map(({ list }) => list),
    ["first", "second"],
  );
  assert.deepEqual([result.came?.is, result.grouping], ["groups", { rows: 2, groups: 1 }]);
  const unread = drive(PAID, reading(false)).result;
  assert.deepEqual([unread.notCarried, unread.grouping], ["names_unread", null]);
});
