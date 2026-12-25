// What the package declares of its tables and its ops, held to what its contract says may leave and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { lockMyPart, openMyPart, partsAsked, SOURCE_PARTS_PACKAGE, sourcePartStanding } from "../contract.ts";

// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
test("a purge clears the mark of a copy being taken and nothing else, and that a copy was put back is all that ever leaves", () => {
  const { tables } = SOURCE_PARTS_PACKAGE;
  const cleared = tables.filter(({ purge }) => purge !== "exempt").map(({ name }) => name);
  assert.deepEqual(cleared, ["under_way"]);
  const leaving = tables.filter(({ exportClass }) => exportClass !== "never");
  assert.deepEqual(
    leaving.map(({ name, exportClass }) => [name, exportClass]),
    [["put_back", "exported"]],
  );
});

// canon:21ce86 — The rungs, in order: reversible, reasoned, terminal, attested, irreversible
test("a member's own session alone reaches the ops, and opening a part is told to be for good", () => {
  for (const { description } of [partsAsked, lockMyPart, sourcePartStanding, openMyPart])
    assert.deepEqual(description.classes, ["interface"]);
  assert.equal(openMyPart.description.weight?.neverUndone, true);
  assert.equal(lockMyPart.description.weight?.neverUndone, false);
});
