// What the inbox declares of its tables, its ops and its limits, held to what its contract says may leave, what a purge
// clears and who may call.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp, type Op } from "@civicsmith/kernel-ops";
import * as contract from "../contract.ts";

const ops = Object.values(contract).flatMap((item) =>
  typeof item === "object" && item !== null && "description" in item && "classes" in (item.description as object)
    ? [describeOp(item as unknown as Op<unknown, never, never, "look">)]
    : [],
);
const named = (holds: (op: (typeof ops)[number]) => boolean): readonly string[] =>
  ops
    .filter(holds)
    .map(({ name }) => String(name))
    .sort();

// canon:xvmk0h — A source's records are exempt from purge and never leak
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:j69h1r — An export carries every declared table by its export class, naming what travels without rows
test("no table is cleared by a purge, what is held of a source leaves locked, and the gatekeeper alone in every copy", () => {
  const { tables } = contract.INBOX_PACKAGE;
  for (const { name, purge, derivedFrom, bundleColumn } of tables)
    assert.deepEqual([name, purge, derivedFrom, bundleColumn], [name, "exempt", [], null]);
  const of = (exportClass: string) =>
    tables
      .filter((table) => table.exportClass === exportClass)
      .map(({ name }) => String(name))
      .sort();
  assert.deepEqual(of("leaves_locked"), [
    "cleared",
    "content",
    "earlier_key",
    "gone",
    "item",
    "other_digest",
    "removed",
    "source",
  ]);
  assert.deepEqual(of("exported"), ["gatekeeper"]);
  assert.deepEqual(Object.keys(contract.INBOX_READINGS.tables), ["gatekeeper"]);
  assert.equal(of("never").length, tables.length - 9);
});

// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
test("no op admits the assistant, the scheduler or the operator, and a person with no account reaches two", () => {
  assert.equal(ops.length, 11);
  for (const machine of ["assistant", "scheduler", "operator"] as const)
    assert.deepEqual(
      named(({ classes }) => classes.includes(machine)),
      [],
    );
  assert.deepEqual(
    named(({ classes }) => classes.includes("stranger")),
    ["doorbell", "knock"],
  );
  assert.deepEqual(
    named(({ classes }) => !classes.includes("interface")),
    ["knock"],
  );
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("what destroys is terminal and never undone, and what only keeps that something came carries no rung", () => {
  assert.deepEqual(
    named(({ weight }) => weight?.rung === "terminal" && weight.neverUndone),
    ["expunge_item"],
  );
  assert.deepEqual(
    named(({ weight }) => weight !== null && weight.rung === null),
    ["knock"],
  );
});

// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
test("the published limits are the ones stated, and ids carry no count", () => {
  const bounds = { perSender: 5, inAll: 10, minutes: 10 };
  assert.deepEqual([contract.KNOCK_BOUNDS, contract.ANSWER_BOUNDS], [bounds, bounds]);
  assert.deepEqual(
    [contract.KNOCK_BYTES_MAX, contract.SECRET_CHARACTERS_MIN, contract.CONTACT_MAX, contract.DISCARDS_KEPT_DAYS],
    [8_388_608, 20, 300, 7],
  );
  assert.deepEqual([contract.INBOX_ID.form, contract.SOURCE_ID.form], ["opaque", "opaque"]);
});
