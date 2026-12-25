// What this package declares of its tables and ops, held to what its contract and its CLAUDE.md say may leave, what a
// purge clears and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.ATTESTATIONS_PACKAGE;
const where = (holds: (table: (typeof tables)[number]) => boolean) =>
  tables
    .filter(holds)
    .map((table) => String(table.name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("what others can check a capture by leaves, and the last number given is marked for administrators", () => {
  assert.deepEqual(
    where((table) => table.exportClass === "exported"),
    ["attestation", "saving", "team_key", "team_receipt", "unsaved", "wanted"],
  );
  assert.deepEqual(
    where((table) => table.exportClass === "administrators_only"),
    ["last_number"],
  );
  assert.deepEqual(
    Object.keys(contract.ATTESTATIONS_READINGS.tables).sort(),
    where(() => true),
  );
});

test("a purge leaves the setting for archive saves, the team's keys and the last number given", () => {
  assert.deepEqual(
    where((table) => table.purge === "exempt"),
    ["last_number", "saving", "team_key"],
  );
});

test("the assistant's class reaches the setting for archive saves alone, and no other class but a session's any", () => {
  const ops = Object.values(contract).flatMap((item) =>
    typeof item === "object" && item !== null && "description" in item ? [describeOp(item as never)] : [],
  );
  assert.equal(ops.length, 5);
  const open = (to: string) =>
    ops.filter(({ classes }) => classes.includes(to as never)).map(({ name }) => String(name));
  assert.deepEqual(open("assistant"), ["archive_saving"]);
  assert.deepEqual([...open("operator"), ...open("scheduler"), ...open("stranger")], []);
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  assert.deepEqual(
    ops.filter(({ weight }) => weight?.effectOutside).map(({ name }) => String(name)),
    ["request_archive_save"],
  );
});
