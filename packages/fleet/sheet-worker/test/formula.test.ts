// What is read of a formula: its calls, names, references, and whether it reaches another workbook.

import assert from "node:assert/strict";
import { test } from "node:test";
import { readFormula } from "../src/formula.ts";

test("a formula refers to another workbook by index, file or path, and by nothing that only looks like it", () => {
  for (const formula of [
    "[1]Sheet1!A1",
    "SUM('[2]My Sheet'!A1:B2)",
    "A1+[3]Data!$B$4",
    "[1]!Rate",
    "[Book2.xlsx]Other!A1",
    "'C:\\x\\[Book2.xlsx]Other'!A1",
    "'https://example.org/[Bob''s book.xlsx]Other'!A1",
    "'C:\\x\\Book2.xlsx'!Rate",
    "Table1[Col]+[1]S!A1",
    "Table1['[it''s']]+[1]S!A1",
  ])
    assert.equal(readFormula(formula).external, true, formula);
  for (const formula of [
    "Table1[Col]",
    "Table1[[#This Row],[2019]]",
    "Table1['[1']]!A1",
    '"[1]x"&A1',
    '"[1]Other!A1"',
    "[0]Sheet1!A1",
    "'[0]My Sheet'!A1",
    "[@Col]*2",
    "'Bob''s sheet'!A1",
  ])
    assert.equal(readFormula(formula).external, false, formula);
});

test("a formula's calls, names and references are told apart", () => {
  const read = readFormula(
    `=SUM(A$1:$B2,'My ''1'' Sheet'!C3)+_xlfn._xlws.SORT(@Data!D:E)+LOG10(1E+300)+Rate*Data!Local+TRUE+"NOW()"+$3:4+#REF!+AB12_x`,
  );
  assert.deepEqual(read.functions, ["SUM", "SORT", "LOG10"]);
  assert.deepEqual(
    read.names.map(({ sheet, name }) => [sheet, name]),
    [
      [null, "Rate"],
      ["Data", "Local"],
      [null, "AB12_x"],
    ],
  );
  assert.deepEqual(
    read.references.map((one) => [one.sheet, one.row, one.column, one.lastRow, one.lastColumn, one.intersected]),
    [
      [null, 1, 1, 2, 2, false],
      ["My '1' Sheet", 3, 3, 3, 3, false],
      ["Data", 1, 4, 1_048_576, 5, true],
      [null, 3, 1, 4, 16_384, false],
    ],
  );
});
