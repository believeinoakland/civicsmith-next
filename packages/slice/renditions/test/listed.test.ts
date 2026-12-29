// What is told of a table's columns, and the names that are looked for in other words.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { PersonHeading } from "@civicsmith/found-jurisdictions";
import { type ListedPlaces, listedPlaces, type Table, Tables, tablesTold } from "../src/listed.ts";
import { Names } from "../src/named.ts";

const SAYS: Readonly<Record<string, PersonHeading>> = {
  Name: "who",
  Race: "fact",
  Age: "fact",
  "Applicant Kind": "who",
};
const says = (heading: string) => SAYS[heading] ?? null;
const tableOf = (rows: readonly (readonly string[])[], reader: typeof says | null = says): Table => {
  const tables = new Tables();
  for (const [row, cells] of rows.entries())
    for (const [column, text] of cells.entries())
      tables.add(text, { kind: "sheet-cell", ref: "s", sheet: "s", cell: "A1" }, { table: 0, row, column });
  return tables.read(reader)[0] as Table;
};
const columnsOf = ({ columns }: Table) => columns.map(({ heading, filled, first }) => [heading, filled, first]);

// canon:6mfsp9 — Where a published document lists private persons by race, ethnicity, sex, age or the like, what tells who they are is covered, and so is the race or the like unless it is material to the case
test("a row is a heading's only where it says something of a person; any other may be somebody's, and goes", () => {
  const list = [["Refused in May"], ["Applicant", "", "Decision"], ["Name", "Kind", "Race"], ["Jane Doe", "firm", "B"]];
  const table = tableOf(list);
  assert.deepEqual(
    [[...table.stays], table.above],
    [
      [0, 1, 2],
      ["Refused in May", "Applicant", "Decision"],
    ],
  );
  assert.deepEqual(columnsOf(table), [
    ["Name", 1, ["Jane Doe"]],
    ["Kind", 1, ["firm"]],
    ["Race", 1, ["B"]],
  ]);
  assert.deepEqual(
    table.columns.map((one) => one.says),
    ["who", "who", "fact"],
  );
  // Where the place's language has no words for headings the same columns are told, and none of their rows stays.
  const unread = tableOf(list, null);
  assert.deepEqual([unread.stays.size, unread.columns.length], [0, 3]);
  assert.deepEqual(columnsOf(unread)[1], ["", 2, ["Kind", "firm"]]);
  // A list without headings, and one whose headings go down its first column.
  assert.equal(
    tableOf([
      ["Jane Doe", "B"],
      ["Ann Lee", "W"],
    ]).stays.size,
    0,
  );
  assert.equal(
    tableOf([
      ["Name", "Jane Doe"],
      ["Race", "B"],
      ["Age", "34"],
    ]).stays.size,
    0,
  );
  // A row of several cells above the headings may be of another list.
  assert.deepEqual(
    [
      ...tableOf([
        ["Ann Lee", "W", "42"],
        ["Name", "Race", "Age"],
      ]).stays,
    ],
    [1],
  );
});

test("the tables of race, age or the like are told first, and at most so many", () => {
  const plain = Array.from({ length: 250 }, () =>
    tableOf([
      ["Unit", "Rent"],
      ["4", "900"],
    ]),
  );
  const { tables, tablesMore } = tablesTold([
    ...plain,
    tableOf([
      ["Name", "Age"],
      ["Jane Doe", "34"],
    ]),
  ]);
  assert.deepEqual([tables[0]?.columns[1]?.says, tables.length, tablesMore], ["fact", 200, 51]);
});

test("a name is found by its whole words in any order, with a sign or an initial between them and no more", () => {
  const names = new Names();
  names.addCell("Doe, Jane A.", /(?!)/);
  names.addAcross(["Lee", "James"]);
  names.addCell("Smith", /(?!)/);
  names.addCell("RG-19-012345", /(?!)/);
  const found = (text: string) => names.in(text).map(({ from, to }) => text.slice(from, to));
  for (const [text, all] of [
    ["To JANE DOE, or Doe, Jane A., in May", ["JANE DOE", "Doe, Jane A."]],
    ["Jane B. Doe came", ["Jane B. Doe"]],
    ["Jane saw Doe; Smith had sleep, James Leeds", []],
    ["Mr. James T. Lee, case RG 19-012345", ["James T. Lee", "RG 19-012345"]],
  ] as const)
    assert.deepEqual(found(text), all, text);
});

test("a list of ten thousand people goes as a few ranges, and a name of it is found beneath", async () => {
  const count = 10_000;
  const name = (n: number) =>
    [...String(n).padStart(5, "0")].map((d) => `${"bdfgklmnpr"[Number(d)]}${"aeiou"[Number(d) % 5]}`).join("");
  const rows = Array.from({ length: count }, (_, n) => `${name(n)} ${name(n + count)},Black`);
  const file = new TextEncoder().encode(`Name,Race\n${rows.join("\n")}\n,for ${name(77)} ${name(count + 77)}\n`);
  const cells = new Tables();
  for (const [column, text] of ["Name", "Race"].entries())
    cells.add(text, { kind: "sheet-cell", ref: "csv!A1", sheet: "csv", cell: "A1" }, { table: 0, row: 0, column });
  const [table] = cells.read(says);
  assert.ok(table !== undefined);
  const lists = {
    tables: [{ key: table.key, columns: [{ key: "1", is: "material" }] }],
    names: [],
    visible: [],
  } as const;
  const list = (await listedPlaces(file, "text/csv", {} as never, [table], lists, [])) as ListedPlaces;
  assert.deepEqual(
    list.places.map(({ place }) => place.at === "extent" && (place.extent as { ref: string }).ref),
    [`csv!A2:A${count + 1}`, `csv!B${count + 2}`],
  );
});
