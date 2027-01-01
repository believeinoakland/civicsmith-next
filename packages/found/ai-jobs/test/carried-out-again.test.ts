// A result's recipe carried out on its own table and on others, and messages that are the same whatever digest a caller hands in.
// The tables are invented and the replies are written here: no AI is asked.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/found-ai-exchange";
import { carriedOut, tableRecipe } from "../contract.ts";
import { drive, type Replies } from "./driven.ts";
import { HANDED } from "./pin.ts";

const tableOf = (...rows: readonly string[]) => ({
  headings: ["Who", "Kind", "Paid", "Amount"],
  rows: rows.map((row) => ({ id: row.slice(0, 2), cells: row.slice(3).split("|") })),
});
const OWN = tableOf(
  "a1 Bay School|fee|1/5/2041|$10",
  "a2 Ash Gravel|fee|2/5/2041|$20",
  "a3 Elm School|rent|3/5/2041|$40",
  "a4 bay hall|fee|3/5/2041|$5",
);
const OTHER = tableOf(
  "z1 Oak School|fee|6/1/2042|$7",
  "z2 Fir Paper|fee|5/1/2042|$9",
  "z3 Oak School|gift|7/1/2042|$100",
);

type Given = { readonly [id: string]: JsonValue };
const LIST: Given = {
  ...{ "can't": null, always: [], any: [], group: "none", of: "none" },
  ...{ take: "list", result: null, sort: "none", order: "none", most: null },
};
const isSchool = (name: string): boolean => name.endsWith("School");
/** This recipe, and then of each name whether it is a school. */
const answering =
  (parts: Given): Replies =>
  ({ said }, { list }) =>
    list === "first"
      ? { ...LIST, ...parts }
      : Object.fromEntries(
          [...said.matchAll(/^(v\d+): (.*)$/gm)].map(([, id = "", name = ""]) => [
            id,
            isSchool(name) ? "keep" : "leave",
          ]),
        );
/** The recipe of a result on its own table, and what came out there. */
const proposed = (parts: Given) => {
  const input = { ...OWN, title: "", question: "Who was paid?" };
  const { recipe, came, notCarried } = drive(tableRecipe(HANDED, input), answering(parts)).result;
  assert.ok(recipe !== null);
  return { recipe, out: { came, notCarried } };
};
const SCHOOLS: Given = { always: [{ column: "A", test: "read", value: "schools" }] };
const IS_FEE: Given = { always: [{ column: "B", test: "is", value: "fee" }] };
const byName = (_column: number, _looksFor: string, cell: string): boolean => isSchool(cell);
const rows = (...of: readonly string[]) => ({ is: "rows", isWhole: true, rows: of });

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a result's recipe gives the same again on its own table, and on another what that one holds", () => {
  const more = { test: "more than", value: 6 };
  const sums = { group: "B", take: "sum", of: "D", result: more, sort: "result", order: "down" };
  const cases: readonly (readonly [Given, unknown])[] = [
    [IS_FEE, rows("z1", "z2")],
    [
      sums,
      {
        ...{ is: "groups", isWhole: true },
        groups: [
          { cell: "gift", figure: "$100" },
          { cell: "fee", figure: "$16" },
        ],
      },
    ],
    [
      { ...IS_FEE, take: "count" },
      { is: "figure", isWhole: true, figure: "2" },
    ],
    [{ take: "last", of: "C" }, rows("z3")],
    [{ group: "B", take: "first", of: "C" }, rows("z2", "z3")],
    [
      { take: "names", of: "B" },
      {
        ...{ is: "names", isWhole: true },
        names: [
          { cell: "fee", rows: 2 },
          { cell: "gift", rows: 1 },
        ],
      },
    ],
    [{ sort: "C", order: "up", most: 2 }, rows("z2", "z1")],
    [SCHOOLS, rows("z1", "z3")],
    // A word that no cell has there.
    [{ always: [{ column: "B", test: "is", value: "rent" }] }, rows()],
  ];
  for (const [parts, there] of cases) {
    const { recipe, out } = proposed(parts);
    assert.ok(out.came !== null);
    assert.deepEqual(carriedOut(OWN, recipe, byName), out, JSON.stringify(parts));
    assert.deepEqual(carriedOut(OTHER, recipe, byName), { came: there, notCarried: null }, JSON.stringify(parts));
  }
});

test("nothing comes out while nobody said what a name is, and a table may have no row", () => {
  const { recipe } = proposed(SCHOOLS);
  const said = (_column: number, _looksFor: string, cell: string) => (cell === "Fir Paper" ? null : isSchool(cell));
  assert.deepEqual(carriedOut(OTHER, recipe, said), { came: null, notCarried: "names_unread" });
  const asked: unknown[] = [];
  carriedOut(OTHER, recipe, (...of) => asked.push(of) > 0);
  assert.deepEqual(asked[0], [0, "schools", "Oak School"]);

  const empty = tableOf();
  assert.deepEqual(
    carriedOut(empty, recipe, () => null),
    { came: rows(), notCarried: null },
  );
  const count = proposed({ ...IS_FEE, take: "count" }).recipe;
  assert.deepEqual(carriedOut(empty, count, byName).came, { is: "figure", isWhole: true, figure: "0" });
  assert.throws(() => carriedOut({ headings: ["Who"], rows: [] }, count, byName), /a column that the table hasn't/);
});

test("no message hangs on the digest that a caller hands in", () => {
  const words = Array.from({ length: 61 }, (_, n) => `word ${n}`);
  const input = {
    ...{ title: "", headings: ["Who"], question: "How many are there?" },
    rows: words.map((word) => ({ id: word, cells: [word] })),
  };
  const sentWith = (digest: (text: string) => string) =>
    drive(tableRecipe({ ...HANDED, digest }, input), answering({ ...SCHOOLS, take: "count" })).sent.map(
      ({ told, said }) => ({ told, said }),
    );
  const sent = sentWith(HANDED.digest);
  assert.deepEqual(
    sentWith((text) => text),
    sent,
  );
  const names = sent.slice(1).map(({ said }) => [...said.matchAll(/^v\d+: (.*)$/gm)].map(([, name = ""]) => name));
  assert.deepEqual(
    names.map(({ length }) => length),
    [60, 1],
  );
  // All of them, and not as they stand in the table.
  assert.deepEqual(new Set(names.flat()), new Set(words));
  assert.notDeepEqual(names.flat(), words);
});
