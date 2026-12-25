import assert from "node:assert/strict";
import { writeSpreadsheet } from "@civicsmith/found-formats";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { casesObject } from "@civicsmith/workers-test/cases";
import { cellsIn, interpretedParts, openPart } from "../../contract.ts";
import { docxOf } from "./files.ts";
import { SHEET } from "./pieces.ts";
import { type World, world } from "./world.ts";

const range = (sheet: string, cells: string) => ({ kind: "sheet-range", ref: cells, sheet, range: cells });
async function shown(w: World, document: string, part: JsonValue, fromRow: number | null = null) {
  await w.done("ann", openPart, { document, part });
  const { cells, nextRow } = await w.done("ann", cellsIn, { document, part, fromRow });
  return { cells: cells.map(({ row, column, text, formula }) => [row, column, text, formula]), nextRow };
}
const refused = async (w: World, document: string, part: JsonValue) => {
  const answer = await w.ask("ann", cellsIn, { document, part, fromRow: null });
  return answer.ok ? assert.fail("the cells were given") : answer;
};

export const Cases = casesObject({
  // canon:b29evm — In a CSV, row 1 is row 1, and a header is a reading, never assumed
  // canon:2qbz34 — Interpretation of structured data is selective, and what is interpreted is stated on the document page
  "the cells of a delimited file's interpreted range are read from the file, its first row a row like any other":
    async (state, env) => {
      const w = await world(state, env, { text: true });
      const file = "Fund,Amount\nGeneral,100\n,250";
      const document = await w.bring(file);
      await w.read(document, "delimited", file);
      const part = range("csv", "A1:B3");
      assert.equal((await refused(w, document, part)).code, "part_not_interpreted");
      assert.equal((await refused(w, document, { kind: "document", ref: "all" })).code, "not_cells");
      assert.deepEqual(await shown(w, document, part), {
        cells: [
          [1, 1, "Fund", null],
          [1, 2, "Amount", null],
          [2, 1, "General", null],
          [2, 2, "100", null],
          [3, 2, "250", null],
        ],
        nextRow: null,
      });
      // A narrower range of an interpreted part needs no opening of its own.
      const narrower = await w.done("ann", cellsIn, { document, part: range("csv", "B2:B3"), fromRow: 3 });
      assert.deepEqual(
        narrower.cells.map(({ row, column, text }) => [row, column, text]),
        [[3, 2, "250"]],
      );
      await w.settle();
      const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
      assert.deepEqual(items[0]?.kinds[0], { kind: "cells", state: { stands: "done", found: 5, resolved: null } });
    },
  // canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
  "a workbook's cells are given with their formulas beside the value the file kept": async (state, env) => {
    const w = await world(state, env, { text: true });
    const written = writeSpreadsheet(
      [
        {
          name: SHEET,
          rows: [
            [{ text: "Paving" }, { number: "40" }],
            [{ text: "Total" }, { formula: "SUM(B1:B1)", cached: { number: "40" } }],
          ],
        },
      ],
      null,
    );
    if (!written.ok) assert.fail("the workbook was not written");
    const document = await w.bring(written.bytes);
    await w.read(document, "xlsx", ["Paving 40", "Total 40"]);
    assert.deepEqual((await shown(w, document, range(SHEET, "A1:B2"))).cells, [
      [1, 1, "Paving", null],
      [1, 2, "40", null],
      [2, 1, "Total", null],
      [2, 2, "40", "SUM(B1:B1)"],
    ]);
  },
  // canon:ktanx7 — Refusals teach: what is wrong, why, in the member's own terms
  "a file that can't be read for its cells says why, and its part does": async (state, env) => {
    const w = await world(state, env, { text: true });
    const document = await w.bring("no workbook at all");
    await w.read(document, "xlsx", ["Paving 40"]);
    const part = range(SHEET, "A1:B2");
    await w.done("ann", openPart, { document, part });
    const { code, facts } = await refused(w, document, part);
    assert.equal(code, "cells_unreadable");
    const [reason] = facts ?? [];
    assert.deepEqual([reason?.name, reason?.owner], ["reason", "@civicsmith/found-formats"]);
    await w.settle();
    const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
    assert.deepEqual(items[0]?.kinds[0], { kind: "cells", state: { stands: "not_done", why: reason?.code } });
  },
  "a table of a word-processing document gives each cell the words of its paragraphs": async (state, env) => {
    const w = await world(state, env, { text: true });
    const file = docxOf([
      "Before",
      [
        ["Fund", "Amount"],
        ["General", "100"],
      ],
      "After",
    ]);
    const document = await w.bring(file);
    await w.readFile(document, "docx", file);
    const table = { kind: "doc-table", ref: "table 1", table: 0 };
    assert.deepEqual((await shown(w, document, table)).cells, [
      [1, 1, "Fund", null],
      [1, 2, "Amount", null],
      [2, 1, "General", null],
      [2, 2, "100", null],
    ]);
    assert.deepEqual((await shown(w, document, { ...table, cell: "B2" })).cells, [[2, 2, "100", null]]);
    // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
    await w.readFile(document, "docx", docxOf(["Before", "After"]));
    await w.settle();
    const { items } = await w.done("ann", interpretedParts, { document, after: null, limit: 9 });
    assert.deepEqual(items[0]?.kinds[0], { kind: "cells", state: { stands: "not_done", why: "place_gone" } });
  },
});
