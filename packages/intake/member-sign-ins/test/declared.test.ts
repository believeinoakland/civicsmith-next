// What this package declares of its tables and ops, held to what its contract and its CLAUDE.md say may leave, what a
// purge clears and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const { tables } = contract.MEMBER_SIGN_INS_PACKAGE;

// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("no row of any table ever leaves the team", () => {
  assert.deepEqual([...new Set(tables.map(({ exportClass }) => exportClass))], ["never"]);
});

test("a purge leaves whose browser is whose, the places in it and what of it is still to be destroyed", () => {
  assert.deepEqual(
    tables
      .filter(({ purge }) => purge === "exempt")
      .map(({ name }) => String(name))
      .sort(),
    ["forgetting", "login", "owner"],
  );
});

test("no class but a member's session reaches anything", () => {
  const ops = Object.values(contract).flatMap((item) =>
    typeof item === "object" && item !== null && "description" in item ? [describeOp(item as never)] : [],
  );
  assert.equal(ops.length, 10);
  for (const { name, classes } of ops) assert.deepEqual([...classes], ["interface"], String(name));
  // canon:n22xc8 — Anything that becomes visible outside the team says so at the moment it is taken
  assert.deepEqual(
    ops.filter(({ weight }) => weight?.effectOutside).map(({ name }) => String(name)),
    ["begin_own_browser_fetch"],
  );
});
