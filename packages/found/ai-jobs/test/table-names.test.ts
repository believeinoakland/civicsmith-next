// What an AI is told of a table of up to 60 rows, each name once, and the question on what came out left away. The table is
// invented and the replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { Values } from "@civicsmith/found-ai-exchange";
import { type Handed, tableRecipe } from "../contract.ts";
import { carriedOut } from "../src/carried-out.ts";
import { tableOf } from "../src/table.ts";
import { drive, inTurn, onlyJob } from "./driven.ts";
import { HANDED, pinOf } from "./pin.ts";

const CLUBS = {
  title: "Water for the clubs,\n2041",
  headings: ["Club", "Since", "Liters"],
  rows: [
    { id: "k-1", cells: ["Oak Choir", "1/5/2041", "1,200"] },
    { id: "k-2", cells: ["ash band", "2/9/2041", "300"] },
    { id: "k-3", cells: ["Oak  Choir", "1/20/2041", "450"] },
    { id: "k-4", cells: ["Elm Club", "3/1/2041", "50"] },
    { id: "k-5", cells: ["", "", "2,000"] },
  ],
  question: "Which clubs get water?",
};
const ALL = { r01: "keep", r02: "keep", r03: "keep", r04: "keep", r05: "keep" };
const NAMES = { group: "none", take: "names", of: "A", sort: "A", order: "up" };
const UNSHOWN: Handed = { ...HANDED, showsWhatCameOut: false };
const made = (handed = HANDED) => tableRecipe(handed, CLUBS);
const pinned = (handed = HANDED) => {
  const job = onlyJob(made(handed));
  const standing: Values = new Map(Object.entries({ ...ALL, ...NAMES }));
  return [job.version, pinOf(job, standing)];
};

const QUESTION = `T1 is a table, one row to a line, with the ids of its rows at the left and a letter before the heading of each column. A member asks of it: "Which clubs get water?" Don't work out the answer. Propose the recipe that a program is to follow, of the parts that F1 tells of. For each row, by its id, "keep" where the recipe keeps it, and "leave" where it doesn't. For each of the five parts group, take, of, sort and order, by that word, the label that F1 gives for it; a column is given by its letter.`;
const SHOWN = `[F1] What a recipe is made of
A recipe says how the rows of a table are made into the answer to a question. It has these parts, each named by one word.
The rows it keeps, by their ids: those that the answer is made from, and no others. They are kept before anything is taken of them, so of a first or a last every row is kept among which it is looked for.
group: the column whose equal cells put rows together, or "none" where the rows aren't put into groups.
take: what is taken of each group, or of all the rows kept where there is no group. "sum": the numbers of one column added up. "count": how many rows there are. "first": the one row with the earliest day in one column. "last": the one row with the latest day in one column. "list": every row, as it stands. "names": each different name or word in one column, once, without the empty cells.
of: for sum, the column that is added up; for first and last, the column of the day; for names, the column of the names; "none" for count and list.
sort: what the answer is put in order by: "result" for the sum or the number that was worked out, or else a column; "none" where the question asks for no order.
order: "up" for the smallest, the earliest or the letter A at the top, "down" for the largest or the latest at the top; "none" where sort is none.

[T1] Water for the clubs, 2041
r01 | A: Oak Choir | B: 1/5/2041 | C: 1,200
r02 | A: ash band | B: 2/9/2041 | C: 300
r03 | A: Oak Choir | B: 1/20/2041 | C: 450
r04 | A: Elm Club | B: 3/1/2041 | C: 50
r05 | A: (empty) | B: (empty) | C: 2,000

What the cells hold by their form, as the program read them. A heading may not fit the cells below it:
A, headed "Club": 4 of 5 cells filled, with words; 3 different
B, headed "Since": 4 of 5 cells filled, with days; 4 different
C, headed "Liters": 5 of 5 cells filled, with numbers, thousands marked by commas; 5 different; from 50 to 1,200, without the rows of sums
Rows of sums: r05
Sums made by the program:
r05, C: as much as r01 + r02 + r03 + r04`;

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("both messages, to the letter, and the version that their words have; each name comes out once", () => {
  const { sent, result } = drive(made(), inTurn({ ...ALL, ...NAMES }, { stands: "yes" }));
  assert.deepEqual(
    sent.map(({ told }) => told),
    ["The rules.", "Few rules."],
  );
  assert.equal(
    sent[0]?.said,
    `${QUESTION}

${SHOWN}

${QUESTION}

Answer with one JSON object and nothing else, with exactly these fields:
- "r01", "r02", "r03", "r04", "r05": "keep" or "leave"
- "group", "of": the letter of a column, or "none"
- "take": "sum", "count", "first", "last", "list" or "names"
- "sort": the letter of a column, "result" or "none"
- "order": "up", "down" or "none"`,
  );
  assert.equal(
    sent[1]?.said,
    `A member asks of the table T1: "Which clubs get water?"
Below stand the table, a recipe that the program carried out on it, and what came out.

${SHOWN}

The recipe:
Rows kept: 5 of 5, r01, r02, r03, r04, r05
Put into groups by: nothing
Taken: each different name in A (as 'Oak Choir', 'ash band', 'Elm Club'), once
In order: by A (as 'Oak Choir', 'ash band', 'Elm Club'), from the smallest, the earliest or the letter A

What came out, whole (3 lines, from 5 rows kept):
ash band
Elm Club
Oak Choir

Set what came out beside the question, "Which clubs get water?", and beside what is said above the table and what the cells of a column are. Does it answer the question as it was asked?

Answer with one JSON object and nothing else. Where what came out answers the question as it was asked: {"stands": "yes"}. Where it doesn't: {"stands": "no"}, and in the same object those parts of the recipe that are to change, with any that has to change with them, and no others:
- a row's id: "keep" or "leave"
- "group": the letter of a column, or "none"
- "take": "sum", "count", "first", "last", "list" or "names"
- "of": the letter of a column, or "none"
- "sort": the letter of a column, "result" or "none"
- "order": "up", "down" or "none"`,
  );
  // The empty cell is no name, and nothing is said of it.
  const names = [
    { cell: "ash band", rows: 1 },
    { cell: "Elm Club", rows: 1 },
    { cell: "Oak Choir", rows: 2 },
  ];
  const { came, notCarried, apart, stands, twice, unread } = result;
  assert.deepEqual(
    { came, notCarried, apart, stands, twice, unread },
    {
      ...{ came: { is: "names", names }, notCarried: null, apart: ["names_once", "order_by_letters"] },
      ...{ stands: true, twice: [], unread: [] },
    },
  );
  assert.deepEqual(pinned(), ["2", "9f768a3d0b6fb95c19b7ffbd0c99b6d5ec1a39116d494f003472d898e2029ed5"]);
});

test("in the question on what came out no column has a kind", () => {
  const saidOf = (recipe: { readonly [id: string]: string }) =>
    drive(made(), inTurn({ ...ALL, r04: "leave", r05: "leave", ...recipe }, { stands: "yes" })).sent[1]?.said ?? "";
  const none = { group: "none", sort: "none", order: "none" };
  const sum = saidOf({ ...none, take: "sum", of: "C" });
  assert.ok(
    sum.includes(
      "\nTaken: the numbers of C (as '1,200', '300', '450'), added up; in the rows kept its cells go from 300 to 1,200\n",
    ),
  );
  const list = saidOf({ ...none, take: "list", of: "none" });
  assert.ok(
    list.includes("(3 lines, from 3 rows kept):\nr01 | A: Oak Choir | B: 1/5/2041 | C: 1,200\nr02 | A: ash band |"),
  );
});

test("a model for which it is switched off isn't shown what came out, and its job is another one", () => {
  const { sent, result } = drive(made(UNSHOWN), inTurn({ ...ALL, ...NAMES }));
  assert.deepEqual([sent.length, result.came?.is, result.stands], [1, "names", null]);
  assert.equal(pinned(UNSHOWN)[0], "2-unshown");
});

test("names go with no other column's groups or order", () => {
  const found = (parts: { readonly [id: string]: string }) =>
    [...onlyJob(made()).check(new Map(Object.entries({ ...ALL, ...NAMES, ...parts })))].flatMap(([id, all]) =>
      all.map(({ code, other, isFirm }) => [id, code, other, isFirm]),
    );
  const clash = (one: string, other: string) => [
    [one, "contradicts_itself", other, true],
    [other, "contradicts_itself", one, true],
  ];
  assert.deepEqual(found({}), []);
  assert.deepEqual(found({ group: "A" }), []);
  assert.deepEqual(found({ group: "B" }), clash("group", "take"));
  assert.deepEqual(found({ sort: "B" }), clash("sort", "take"));
  assert.deepEqual(found({ sort: "result" }), clash("sort", "take"));
  assert.deepEqual(found({ of: "none", sort: "none", order: "none" }), clash("take", "of"));
  const { result } = drive(made(), inTurn({ ...ALL, ...NAMES, group: "B" }));
  assert.deepEqual([result.came, result.notCarried], [null, "at_fault"]);
});

test("a day or an accent written in two ways is one name, days stand in their own order, and there may be no name", () => {
  const table = tableOf(["On", "Note"], [["1/5/2041"], [""], ["12/30/2040"], ["January 5, 2041"]]);
  const out = (keeps: readonly string[], of: string) =>
    carriedOut(table, keeps, { group: "none", take: "names", of, sort: of, order: "up" });
  assert.deepEqual(out(["r01", "r02", "r03", "r04"], "A"), {
    is: "names",
    names: [
      { row: "r03", rows: 1 },
      { row: "r01", rows: 2 },
    ],
  });
  const accents = tableOf(["Who"], [["Caf\u00e9"], ["Cafe\u0301"], ["CAF\u00c9"]]);
  const parts = { group: "none", take: "names", of: "A", sort: "none", order: "none" } as const;
  assert.deepEqual(carriedOut(accents, ["r01", "r02", "r03"], parts), {
    is: "names",
    names: [
      { row: "r01", rows: 2 },
      { row: "r03", rows: 1 },
    ],
  });
  assert.deepEqual(out([], "A"), { is: "names", names: [] });
  assert.deepEqual(out(["r01", "r02"], "B"), { is: "names", names: [] });
});
