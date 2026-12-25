// What the team may sign for another package, judged by its kind's text alone.
import assert from "node:assert/strict";
import { test } from "node:test";
import { parseStatementKind } from "../contract.ts";

// canon:9s2frx — The team signs its own receipt for an archive-sourced capture
test("a statement's kind is words, a slash and a version, and never the receipt's own in any version", () => {
  for (const kind of ["week-seal/1", "docket/12"])
    assert.deepEqual(parseStatementKind(kind), { ok: true, value: kind });
  for (const kind of ["capture-receipt/1", "capture-receipt/2", "Week/1", "week", "week/0", "a--b/1", "a/1\n", null])
    assert.deepEqual(parseStatementKind(kind), { ok: false, code: "statement_kind_malformed" }, String(kind));
});
