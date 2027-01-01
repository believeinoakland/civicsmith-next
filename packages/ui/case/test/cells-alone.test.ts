// A place in a file of one table, as a CSV file is, told by its cells alone, on a page and in the file of a review copy;
// and one in a sheet with a name of its own, as its reader names it.
import assert from "node:assert/strict";
import test from "node:test";
import type { LeftOutOfCase, LeftOutThing } from "@civicsmith/slice-case-document";
import { called, said } from "@civicsmith/ui-shell";
import { placedAt } from "../src/case-home.ts";
import { besideIt } from "../src/review-file.ts";

type Document = Extract<LeftOutThing, { readonly is: "document" }>;
type Place = NonNullable<Document["place"]>;
const CELL: Place = { kind: "sheet-cell", ref: "csv!B2", sheet: "csv", cell: "B2" };
const RANGE: Place = { kind: "sheet-range", ref: "csv!A1:C4", sheet: "csv", range: "A1:C4" };
const NAMED: Place = { kind: "sheet-cell", ref: "Dues!B2", sheet: "Dues", cell: "B2" };
/** What the file of a review copy says of a place left out of it. */
function filed(place: Place): string {
  const thing: Document = { is: "document", title: "Roster", sha256: "ab".repeat(32) as Document["sha256"], place };
  const leftOut: LeftOutOfCase = {
    ...{ rules: [], suggestions: [], events: [], ends: [], others: false, othersAside: false },
    evidence: [{ finding: "one", thing }],
  };
  return besideIt({ leftOut, findings: [], chain: [], materials: [] });
}

// canon:ca9j12 — An extent names its kind and carries a form a person can read
test("cells of a CSV file are told alone, and a cell of a named sheet as its reader names it", () => {
  assert.deepEqual(placedAt(CELL), said({ key: "screen.document.cell", values: { cell: "B2" } }));
  assert.deepEqual(placedAt(RANGE), said({ key: "screen.document.cells", values: { cells: "A1:C4" } }));
  assert.deepEqual(placedAt(NAMED), called("Dues!B2"));
  assert.ok(filed(CELL).includes("<br>Roster · Cell B2<br>"));
  assert.ok(filed(RANGE).includes("<br>Roster · Cells A1:C4<br>"));
  assert.ok(filed(NAMED).includes("<br>Roster · Dues!B2<br>"));
});
