// What fetch declares of its tables and ops, held to what its contract and its CLAUDE.md say may leave, what a purge
// clears and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.FETCH_PACKAGE;
const where = (holds: (table: (typeof tables)[number]) => boolean) =>
  tables
    .filter(holds)
    .map((table) => String(table.name))
    .sort();

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("a held address and the archives' rows of it leave, hosts' paces only marked for administrators, and the rest never", () => {
  assert.deepEqual(
    where((table) => table.exportClass === "exported"),
    ["held_address", "held_index_row"],
  );
  assert.deepEqual(
    where((table) => table.exportClass === "administrators_only"),
    ["allowance", "host", "last_number"],
  );
  assert.deepEqual(
    Object.keys(contract.FETCH_READINGS.tables).sort(),
    where((table) => table.exportClass !== "never"),
  );
});

// canon:pn1b6y — A cool-off survives a purge of the record
test("a purge leaves hosts' paces and the last number given to an attempt", () => {
  assert.deepEqual(
    where((table) => table.purge === "exempt"),
    ["allowance", "host", "last_number"],
  );
});

test("the assistant's class reaches nothing, and the operator's hosts' paces alone", () => {
  const ops = Object.values(contract).flatMap((item) =>
    typeof item === "object" && item !== null && "description" in item ? [describeOp(item as never)] : [],
  );
  assert.equal(ops.length, 2);
  const open = (to: string) =>
    ops.filter(({ classes }) => classes.includes(to as never)).map(({ name }) => String(name));
  assert.deepEqual(open("operator").sort(), ["host_paces", "set_host_appetite"]);
  assert.deepEqual([...open("assistant"), ...open("scheduler"), ...open("stranger")], []);
});
