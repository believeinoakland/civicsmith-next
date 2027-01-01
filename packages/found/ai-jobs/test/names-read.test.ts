// Names in a table that an AI has to read before a row is kept or left: which are asked about, in what words, and what comes out
// where all, some or none of them have an answer. The tables are invented and the replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { tableRecipe } from "../contract.ts";
import { type Recipe, readyOf } from "../src/carried-out.ts";
import type { Condition } from "../src/conditions.ts";
import { namesToRead } from "../src/names-to-read.ts";
import { tableOf } from "../src/table.ts";
import { drive, type Replies } from "./driven.ts";
import { HANDED, pinOf } from "./pin.ts";

const PAID = {
  title: "Payments, 2041",
  headings: ["Payee", "Kind", "Paid"],
  rows: [
    { id: "k-1", cells: ["Bay  School", "fee", "$11"] },
    { id: "k-2", cells: ["Lowell School", "fee", "$23"] },
    { id: "k-3", cells: ["Ash Gravel", "fee", "$31"] },
    { id: "k-4", cells: ["Bay School", "fee", "$5"] },
    { id: "k-5", cells: ["Elm Paper", "rent", "$47"] },
    { id: "k-6", cells: ["", "fee", "$59"] },
    { id: "k-7", cells: ["Hill School", "", "$3"] },
  ],
  question: "What did schools get in fees?",
};
const LIST: { readonly [id: string]: JsonValue } = {
  ...{ "can't": null, always: [], any: [], group: "none", of: "none" },
  ...{ take: "list", result: null, sort: "none", order: "none", most: null },
};
const SCHOOLS = { column: "A", test: "read", value: "schools, not their suppliers" };
const FEES = { ...LIST, always: [{ column: "B", test: "is", value: "fee" }, SCHOOLS], take: "sum", of: "C" };

/** The recipe first, and then "keep" for each name that `isKept` says, without an answer for those of which it says nothing. */
const answering =
  (recipe: typeof LIST, isKept: (name: string) => boolean | undefined): Replies =>
  ({ said }, { list }) => {
    if (list === "first") return recipe;
    const named = new Map([...said.matchAll(/^(v\d+): (.*)$/gm)].map(([, id = "", name = ""]) => [id, isKept(name)]));
    return Object.fromEntries(
      [...named].flatMap(([id, keeps]) => (keeps === undefined ? [] : [[id, keeps ? "keep" : "leave"]])),
    );
  };
const isSchool = (name: string): boolean => name.endsWith("School");

// canon:b7szx9 — Five jobs are asked through the exchange first: a rule beside the record, another account, two editions of a text, a table, and evidence for and against a claim
test("the message to the letter, with its pin, and a figure of the names that were kept", () => {
  const made = tableRecipe(HANDED, PAID);
  const { sent, first, second, result } = drive(made, answering(FEES, isSchool));
  assert.ok(made.ok);
  assert.equal(made.mostMore, 4);
  // Mixed by a lot that is always the same.
  const lot = (name: string): string => HANDED.digest(JSON.stringify(["A", name]));
  const names = ["Bay School", "Lowell School", "Ash Gravel"].sort((one, other) => (lot(one) < lot(other) ? -1 : 1));
  // The words of docs/engineering/slices/port/owed/ai-table-words.md, to the letter.
  const asking = `A member asks of a table: "What did schools get in fees?" For the answer a program keeps rows by what their cell in the column "Payee" holds. That has to be read. What to look for: "schools, not their suppliers". Below are 3 different values of that column, each with its id. Say of each "keep" where it is what is looked for, and "leave" where it isn't. Go by what to look for alone; the program sees to every other condition of the question.`;
  assert.deepEqual(
    sent.slice(1).map(({ told, said }) => [told, said]),
    [
      [
        "The rules.",
        `${asking}\n\n[T1] Payments, 2041 (id T1), values of the column "Payee"\nv1: ${names[0]}\nv2: ${names[1]}\nv3: ${names[2]}\n\n${asking}\n\nAnswer with one JSON object and nothing else, with exactly these fields:\n- "v1", "v2", "v3": "keep" or "leave"`,
      ],
    ],
  );
  const [job] = made.more(first) ?? [];
  assert.ok(job !== undefined);
  assert.deepEqual(
    [job.version, pinOf(job, new Map()), second[0]?.ended],
    ["3", "b2e4c6c73138571e7d04c98ae73fe8ff7f49b9794bf0dec10f9fee66d594f2e4", "met"],
  );

  assert.deepEqual(result.came, { is: "figure", isWhole: true, figure: "$39" });
  const cells = [
    { cell: "Bay  School", keeps: true, rows: 2 },
    { cell: "Lowell School", keeps: true, rows: 1 },
    { cell: "Ash Gravel", keeps: false, rows: 1 },
  ];
  assert.deepEqual(result.read, [{ column: 0, looksFor: { byAi: "schools, not their suppliers" }, cells }]);
  // Nobody was asked about the seventh row's name, since its empty cell leaves it out. It is told all the same.
  assert.deepEqual(result.passed, [
    { row: "k-6", column: 0, why: "empty" },
    { row: "k-7", column: 1, why: "empty" },
  ]);
});

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("only names are asked about on which the other conditions leave a row to hang, each once for each thing looked for", () => {
  const ready = readyOf(
    tableOf(
      ["", "", ""],
      [
        ["Bay", "fee", "11"],
        ["Low", "fee", "23"],
        ["Ash", "rent", "soon"],
        ["", "fee", "5"],
      ],
    ),
  );
  const read = (value: string): Condition => ({ column: "A", test: "read", value });
  const is = (value: string): Condition => ({ column: "B", test: "is", value });
  const isMore: Condition = { column: "C", test: "more than", value: "20" };
  const none: Recipe = {
    ...{ always: [], any: [], group: "none", take: "list", of: "none" },
    ...{ limit: "none", sort: "none", order: "none", most: "none" },
  };
  const cases: readonly (readonly [Partial<Recipe>, readonly string[]])[] = [
    [{}, []],
    [{ always: [read("s")] }, ["A s: Bay Low Ash"]],
    [{ always: [is("rent"), read("s")] }, ["A s: Ash"]],
    [{ always: [is("gift"), read("s")] }, []],
    [{ any: [[isMore], [read("s")]] }, ["A s: Bay Ash"]],
    [
      {
        any: [
          [is("fee"), read("s")],
          [is("rent"), read("t")],
        ],
      },
      ["A s: Bay Low", "A t: Ash"],
    ],
    [{ any: [[read("s")], [read("s"), is("rent")]] }, ["A s: Bay Low Ash"]],
  ];
  for (const [parts, expected] of cases) {
    const readings = namesToRead(ready, { ...none, ...parts });
    const told = readings.map(({ column, looksFor, names }) => `${column} ${looksFor}: ${names.join(" ")}`);
    assert.deepEqual(told, expected, JSON.stringify(parts));
  }
});

test("nothing comes out while one name has no answer, and with no name to read nobody is asked", () => {
  const unread = [null, "names_unread", []];
  const some = drive(
    tableRecipe(HANDED, PAID),
    answering(FEES, (name) => (name === "Ash Gravel" ? undefined : isSchool(name))),
  ).result;
  assert.deepEqual([some.came, some.notCarried, some.passed], unread);
  assert.deepEqual(
    some.read[0]?.cells.map(({ keeps }) => keeps),
    [true, true, null],
  );
  assert.deepEqual(
    some.rows.map(({ keeps }) => keeps),
    [null, null, null, null, false, false, false],
  );
  const nobody = drive(tableRecipe(HANDED, PAID), (_, { list }) => (list === "first" ? FEES : undefined)).result;
  assert.deepEqual([nobody.came, nobody.notCarried, nobody.passed], unread);

  const gifts = { ...LIST, always: [{ column: "B", test: "is", value: "gift" }, SCHOOLS] };
  const none = drive(tableRecipe(HANDED, PAID), answering(gifts, isSchool));
  assert.deepEqual(
    [none.second, none.result.came, none.result.read],
    [[], { is: "rows", isWhole: true, rows: [] }, []],
  );
});

test("many names are asked about in several messages, and too many in none", () => {
  const tableOfNames = (many: number) => ({
    ...{ title: "", headings: ["Who"], question: "How many are there?" },
    rows: Array.from({ length: many }, (_, n) => ({ id: `k${n}`, cells: [`word ${n}`] })),
  });
  const counted = { ...LIST, always: [SCHOOLS], take: "count" };
  const all = drive(
    tableRecipe(HANDED, tableOfNames(130)),
    answering(counted, () => true),
  );
  assert.deepEqual(
    all.second.map((came) => came?.elements.length),
    [60, 60, 10],
  );
  assert.deepEqual(all.result.came, { is: "figure", isWhole: true, figure: "130" });

  // More wordings for one column than messages were said to be the most.
  const any = ["a", "b", "c"].map((value) => [{ ...SCHOOLS, value }]);
  const tooMany = drive(
    tableRecipe(HANDED, tableOfNames(5)),
    answering({ ...counted, always: [], any }, () => true),
  );
  assert.deepEqual([tooMany.second, tooMany.result.notCarried, tooMany.result.read], [[], "too_much_to_read", []]);
  const large = tableRecipe(HANDED, tableOfNames(2400));
  assert.ok(large.ok);
  assert.equal(large.mostMore, 39);
});
