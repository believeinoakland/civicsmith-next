// What an AI is told of a table's columns, and which lines of a table only add up others. Every table here is invented.

import assert from "node:assert/strict";
import { test } from "node:test";
import { columnsOf, columnsSaid } from "../src/columns.ts";
import { sumLinesOf } from "../src/sum-lines.ts";
import { tableOf } from "../src/table.ts";

const column = (cells: readonly string[]) => {
  const rows = cells.map((one) => [one]);
  const [facts] = columnsOf(tableOf(["H"], rows), new Set());
  assert.ok(facts !== undefined);
  return facts;
};

// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
test("a column is told by the first kind that fits all its filled cells, with its empty ones, its range and its cells in order", () => {
  const cases: readonly (readonly [readonly string[], string])[] = [
    [
      ["1/5/2041", "", "January 5, 2040"],
      "days; 1 of 3 cells empty; 2 different; from January 5, 2040 to 1/5/2041; all its values: 'January 5, 2040', '1/5/2041'",
    ],
    [["4711", "0815"], "identifiers, each different; no cell empty; 2 different; all its values: '0815', '4711'"],
    [["815", "471"], "numbers; no cell empty; 2 different; from 471 to 815; all its values: '471', '815'"],
    [["4711", "4711"], "numbers; no cell empty; 1 different; from 4711 to 4711; all its values: '4711'"],
    [
      ["$1,200", "30", "-5.50"],
      "numbers; no cell empty; 3 different; from -5.50 to $1,200; all its values: '-5.50', '30', '$1,200'",
    ],
    [
      ["b2", "A-10", "A-1"],
      "identifiers, each different; no cell empty; 3 different; all its values: 'A-1', 'A-10', 'b2'",
    ],
    [["B2", "A 1"], "words; no cell empty; 2 different; all its values: 'A 1', 'B2'"],
    [["n/a", "5", "5"], "words; no cell empty; 2 different; all its values: '5', 'n/a'"],
    [[`5 O'Neil "x"`], `words; no cell empty; 1 different; all its values: '5 O'Neil "x"'`],
    [["", ""], "nothing; 2 of 2 cells empty; 0 different"],
  ];
  for (const [cells, told] of cases) assert.equal(column(cells).line, `A, headed "H": ${told}`);
});

test("of 40 different cells all are shown, and of 41 six, or twelve of words, spread over their order and never the first", () => {
  const down = (many: number) => Array.from({ length: many }, (_, n) => many - n);
  const words = (many: number) => down(many).map((n) => `word ${String(n).padStart(2, "0")}`);
  assert.ok(column(down(40).map(String)).isAllShown);
  assert.ok(column(words(40)).line.includes("; 40 different; all its values: 'word 01', 'word 02', "));
  const some = column(down(41).map(String));
  assert.equal(some.isAllShown, false);
  assert.ok(some.line.endsWith("; from 1 to 41; some of its cells: '4', '11', '18', '24', '31', '38'"));
  const shown = ["02", "06", "09", "12", "16", "19", "23", "26", "30", "33", "36", "40"].map((n) => `'word ${n}'`);
  assert.ok(column(words(41)).line.endsWith(`; 41 different; some of its cells: ${shown.join(", ")}`));
});

test("lines that only add up others count for nothing in what is told, and stand in one line at the end", () => {
  const rows = ["Parks 10", "Roads 20", "Total 30"].map((row) => row.split(" "));
  const said = (written: readonly (readonly string[])[]) => {
    const table = tableOf(["Who", "Paid"], written);
    const { lines } = sumLinesOf(table);
    return columnsSaid(columnsOf(table, lines), lines.size).split("\n");
  };
  const told = [
    "The columns, each by its letter and its heading, with what the program found in its cells. A heading may not fit the cells below it:",
    `A, headed "Who": words; no cell empty; 2 different; all its values: 'Parks', 'Roads'`,
    `B, headed "Paid": numbers; no cell empty; 2 different; from 10 to 20; all its values: '10', '20'`,
  ];
  assert.deepEqual(said(rows.slice(0, 2)), told);
  assert.deepEqual(said(rows), [
    ...told,
    "1 more row in the table only adds up others. The program leaves it out by itself, and nothing above counts it.",
  ]);
  assert.deepEqual(said([...rows, ["Grand total", "30"]]), [
    ...told,
    "2 more rows in the table only add up others. The program leaves them out by itself, and nothing above counts them.",
  ]);
});

test("a line only adds up others by its words or its sum, and never with a name, a day or a year of its own", () => {
  const groups = "Parks|a|10, Parks|b|20, Parks total||30, Roads|c|5, Roads|d|6, Roads total||11, ||41";
  const halves = "North|1, East|2, First half|3, South|4, West|5, Second half|9, Whole|12";
  /** The rows, those that only add up others, and each that adds up with its parts. */
  const cases: readonly (readonly [string, string, string])[] = [
    ["Parks|10, Roads|20, Total|30", "r03", "r03=r01+r02"],
    ["Parks|10, |, TOTAL:|31", "r03", ""],
    ["Parks|10, Roads|20, |30", "r03", "r03=r01+r02"],
    ["Parks|10, Roads|20, All|30", "", "r03=r01+r02"],
    ["Parks|2040|10, Parks|2041|20, |2042|30", "", "r03=r01+r02"],
    ["Parks|2040|10, Roads|2040|20, |2040|30", "r03", "r03=r01+r02"],
    ["Parks|1/4/2041|10, Roads|1/4/2041|20, |1/5/2041|30", "", "r03=r01+r02"],
    [groups, "r03 r06 r07", "r03=r01+r02 r06=r04+r05 r07=r03+r06"],
    ["Parks|a|10, Parks|b|20, Parks|Total|30", "r03", "r03=r01+r02"],
    ["Parks|a|10, Parks|b|20, Parks|Total|31", "", ""],
    ["Parks|10, Roads total|20", "", ""],
    [halves, "", "r03=r01+r02 r06=r04+r05 r07=r03+r06"],
    ["Parks|0, Roads|0, |0", "", ""],
    ["Parks|10, Roads|5, Zoo|€5, |15", "", ""],
  ];
  for (const [written, lines, sums] of cases) {
    const rows = written.split(", ").map((row) => row.split("|"));
    const found = sumLinesOf(tableOf(["One", "Two", "Three"].slice(0, rows[0]?.length), rows));
    const added = found.totals.map(({ row, of }) => `${row}=${of.join("+")}`);
    assert.deepEqual([[...found.lines].join(" "), added.join(" ")], [lines, sums], written);
  }
  assert.deepEqual(sumLinesOf(tableOf(["One"], [])), { lines: new Set(), totals: [] });
});
