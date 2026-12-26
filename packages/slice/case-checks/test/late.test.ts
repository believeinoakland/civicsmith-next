// What a gap found since in another team's work is told by.
import assert from "node:assert/strict";
import { test } from "node:test";
import { gapLate } from "../src/late.ts";

// canon:8p0q9n — The first shelf has a required core, each item a task for the project's owner until done
test("each gap of a leg has a key of its own, the same while more or fewer of its files are lacking", () => {
  const at = { finding: "inq-1", leg: 0 };
  const since = "2026-01-01T00:00:00.000Z" as never;
  const lacking = (part: number, files: number) =>
    gapLate(at, { is: { code: "file_missing", part, cause: "not_sent", files, first: [`a${files}`] } as never }, since);
  const [one, again, other] = [lacking(1, 2), lacking(1, 5), lacking(2, 2)];
  assert.equal(one.key, again.key);
  assert.notEqual(one.key, other.key);
  assert.match(one.key, /^gap_found inq-1 0 [0-9a-f]{64}$/);
  assert.deepEqual(one.values, { ...at, missing: "file_missing" });
});
