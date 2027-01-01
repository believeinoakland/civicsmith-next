// A name that stands in two cells of a delimited file is told by those cells.

import assert from "node:assert/strict";
import { test } from "node:test";
import { redactFile } from "../contract.ts";
import { cells, copied, MARK, textOf, utf8 } from "./support.ts";

const type = { declaredType: "text/csv" };

// canon:3m9ae9 — A passage to be removed that still stands elsewhere in the document stops the copy, unless the member lets it stand
test("a first and a last name in two cells stop the copy, which names the cells, and covering them answers it", async () => {
  const file = utf8("a,b,c\nPeter Marsh,x,\nPeter,Marsh,y\nz,Peter,\n");
  const no = await redactFile(file, [cells("csv", "A2")], type);
  assert.ok(!no.ok && no.detail === "still_shown");
  assert.deepEqual([...new Set(no.shownAt.map((e) => e.kind === "sheet-cell" && e.cell))].sort(), ["A3", "B3"]);
  const r = copied(await redactFile(file, [cells("csv", "A2"), cells("csv", "A3:B3")], type));
  assert.equal(textOf(r.bytes), `a,b,c\n${MARK},x,\n${MARK},${MARK},y\nz,Peter,\n`);
  const left = copied(await redactFile(file, [cells("csv", "A2")], { ...type, shownElsewhere: "allow" }));
  assert.ok(left.stillShown.some((e) => e.kind === "sheet-cell" && e.cell === "B3"));
});
