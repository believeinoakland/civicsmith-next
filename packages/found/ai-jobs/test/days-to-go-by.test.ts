// What a table's recipe gives by every other column of days. The tables are invented and the replies are written here: no AI is
// asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { daysToGoBy, tableRecipe } from "../contract.ts";
import { drive } from "./driven.ts";
import { HANDED } from "./pin.ts";

const SCHOOLS = {
  title: "Payments",
  headings: ["School", "Paid", "Billed", "Amount"],
  rows: [
    { id: "s1", cells: ["North Hill", "3/5/2051", "1/9/2051", "$50"] },
    { id: "s2", cells: ["Bay Street", "6/9/2051", "12/1/2050", "$70"] },
    { id: "s3", cells: ["North Hill", "1/2/2052", "11/3/2051", "$41"] },
    { id: "s4", cells: ["Lowell", "9/1/2051", "", "$20"] },
  ],
  question: "Which schools were paid the most in 2051?",
};
type Given = { readonly [id: string]: JsonValue };
const LIST: Given = {
  ...{ "can't": null, always: [], any: [], group: "none", of: "none" },
  ...{ take: "list", result: null, sort: "none", order: "none", most: null },
};
const daysFor = (parts: Given, table = SCHOOLS) => {
  const { result } = drive(tableRecipe(HANDED, table), ({ said }, { list }) =>
    list === "first"
      ? { ...LIST, ...parts }
      : Object.fromEntries([...said.matchAll(/^(v\d+): /gm)].map(([, id = ""]) => [id, "keep"])),
  );
  return daysToGoBy(result, table);
};
const on = (test: string, value: JsonValue, column = "B") => ({ column, test, value });
const IN_2051 = on("between", ["2051-01-01", "2051-12-31"]);

// canon:3sjajj — What was decided for a member in an AI's work is changed where it stands in the data, by pressing it
test("a year's rows by the other day, with where the day stands in the result", () => {
  const most: Given = { always: [IN_2051], group: "A", take: "sum", of: "D", sort: "result", order: "down" };
  assert.deepEqual(daysFor(most), [
    {
      ...{ column: 1, span: ["3/5/2051", "1/2/2052"], example: "6/9/2051" },
      stands: { rows: ["s1", "s2", "s4"], said: [{ part: "always", condition: 0 }] },
      others: [
        {
          ...{ column: 2, span: ["12/1/2050", "11/3/2051"], example: "1/9/2051" },
          came: { is: "groups", isWhole: true, groups: [{ cell: "North Hill", figure: "$91" }] },
          ...{ notCarried: null, isSame: false, isOtherFigure: true },
        },
      ],
    },
  ]);
  const inGroups: Given = {
    any: [[on("is", "Lowell", "A")], [on("is", "Bay Street", "A"), IN_2051]],
    sort: "B",
    order: "up",
  };
  assert.deepEqual(daysFor(inGroups)[0]?.stands.said, [{ part: "any", group: 1, condition: 1 }, { part: "sort" }]);
});

test("what comes out by each other day is told, the same or not, and none is an empty list", () => {
  const named = on("read", "hills", "A");
  const cases: readonly (readonly [Given, string])[] = [
    // The last is the same row, though by the other day one row has an empty cell.
    [{ take: "last", of: "B" }, "1>2 same s3"],
    [{ take: "first", of: "B" }, "1>2 other s2"],
    [{ sort: "B", order: "up" }, "1>2 other s2 s1 s3 s4"],
    [{ take: "count", always: [on("at least", "2040-01-01")] }, "1>2 other $ 3"],
    [{ take: "sum", of: "D", always: [on("at least", "2040-01-01"), on("is not", "Lowell", "A")] }, "1>2 same = $161"],
    // By two columns of days, each has the other.
    [{ always: [on("at least", "2051-06-01")], sort: "C", order: "up" }, "1>2 other s3, 2>1 other s2 s4 s3"],
    // By the other day a name hangs on it that nobody read.
    [{ always: [on("less than", "2051-04-01"), named] }, "1>2 names_unread"],
    [{ always: [on("at least", "2052-01-01"), named] }, "1>2 other"],
    [{ take: "count" }, ""],
    [{ always: [on("is", "Zoo", "A")], take: "last", of: "B" }, "1>2 same"],
  ];
  for (const [parts, expected] of cases) {
    const told = daysFor(parts).flatMap(({ column, others }) =>
      others.map(({ column: other, came, notCarried, isSame, isOtherFigure }) => {
        const lines = came?.is === "rows" ? came.rows : came?.is === "figure" ? [came.figure] : [];
        const figure = isOtherFigure === null ? [] : [isOtherFigure ? "$" : "="];
        const how = isSame === null ? [notCarried] : [isSame ? "same" : "other", ...figure];
        return [`${column}>${other}`, ...how, ...lines].join(" ");
      }),
    );
    assert.equal(told.join(", "), expected, JSON.stringify(parts));
  }
  const oneDay = {
    ...{ ...SCHOOLS, headings: ["School", "Paid"] },
    rows: SCHOOLS.rows.map(({ id, cells }) => ({ id, cells: cells.slice(0, 2) })),
  };
  const [only, ...more] = daysFor({ take: "last", of: "B" }, oneDay);
  assert.deepEqual([only?.column, only?.others, more], [1, [], []]);
});
