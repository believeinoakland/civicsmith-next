// What import-keeping declares of its tables, held to what its contract says may leave.
import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { Row } from "@civicsmith/kernel-store";
import * as contract from "../contract.ts";

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what serves this copy alone never leaves, and every table that travels has a reading, which names each file", () => {
  const { tables } = contract.IMPORT_KEEPING_PACKAGE;
  const never = tables.filter(({ exportClass }) => exportClass === "never").map(({ name }) => String(name));
  assert.deepEqual(
    never.sort(),
    [
      ...["carried", "checking", "drop_file", "filing", "gone", "listed", "listed_reason", "listed_stamp"],
      ...["mark", "pages", "progress", "reached", "secret"],
    ].sort(),
  );
  const travels = tables.map(({ name }) => String(name)).filter((name) => !never.includes(name));
  const { tables: readings } = contract.IMPORT_KEEPING_READINGS;
  assert.deepEqual(Object.keys(readings).sort(), travels.sort());
  const digest = sha256("a file");
  const named = (table: string, row: Row) => readings[table]?.read(row, "meaning")?.names;
  assert.deepEqual(named("held", { sha: digest, bytes: 6 }), [
    { held: "file", files: "imported", sha256: digest, size: 6 },
  ]);
  assert.deepEqual(named("edition", { manifest: digest }), [
    { held: "file", files: "imported", sha256: digest, size: null },
  ]);
  assert.equal(readings.held?.read({}, "meaning"), null);
});
