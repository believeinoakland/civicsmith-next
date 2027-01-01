// Cells of a file of one table, as a CSV file is, whose only sheet has no name of its own.

import assert from "node:assert/strict";
import { test } from "node:test";
import { writeCompleteEdition } from "../contract.ts";
import { caseOf, contentLeg, digest, extent, finding, KEY, MINUTES, MINUTES_ID, passage } from "./support.ts";

const shown = (place: object): string => {
  const leg = contentLeg(MINUTES, MINUTES_ID, "x", {
    passages: [passage(MINUTES, "x", { extent: extent({ ref: "x", ...place }) })],
  });
  const text = writeCompleteEdition(
    caseOf({ chain: [finding({ legs: [leg] })] }),
    digest("the signed text"),
    [KEY],
    null,
  );
  return /In document 1, at (.*?), labeled /.exec(text)?.[1] ?? assert.fail("no place");
};

// canon:78563s — The complete edition has no length limit and is ordered so a reader can stop early
test("cells of a file of one table are told without a sheet, and those of a workbook with the sheet's name", () => {
  const range = { kind: "sheet-range", range: "A1:B2" };
  assert.equal(shown({ kind: "sheet-cell", ref: "csv!B2", sheet: "csv", cell: "B2" }), "cell B2");
  assert.equal(shown({ ...range, ref: "csv!A1:B2", sheet: "csv" }), "cells A1:B2");
  assert.equal(shown({ ...range, ref: "Dues!A1:B2", sheet: "Dues" }), "cells A1:B2 of sheet Dues");
});
