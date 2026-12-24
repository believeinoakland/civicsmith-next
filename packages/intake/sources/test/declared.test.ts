// What sources declares of its tables, its ops and its limits, held to what its contract says may leave, what a purge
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
// canon:m99y27 — A source's disclosures, details, read log and marks are never exported
test("no table is cleared by a purge, and none is ever exported", () => {
  const { tables } = contract.SOURCES_PACKAGE;
  assert.ok(tables.length > 0);
  for (const { name, purge, exportClass, derivedFrom, bundleColumn } of tables)
    assert.deepEqual([name, purge, exportClass, derivedFrom, bundleColumn], [name, "exempt", "never", [], null]);
});

// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
test("no op admits the assistant, the scheduler or the operator, and a person with no account reaches three", () => {
  assert.equal(ops.length, 33);
  for (const machine of ["assistant", "scheduler", "operator"] as const)
    assert.deepEqual(
      named(({ classes }) => classes.includes(machine)),
      [],
    );
  assert.deepEqual(
    named(({ classes }) => classes.includes("stranger")),
    ["answer_as_source", "doorbell", "knock"],
  );
  assert.deepEqual(
    named(({ classes }) => !classes.includes("interface")),
    ["answer_as_source", "knock"],
  );
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("what destroys is terminal and never undone, and what only keeps that something happened carries no rung", () => {
  assert.deepEqual(
    named(({ weight }) => weight?.rung === "terminal" && weight.neverUndone),
    ["expunge_detail", "expunge_item", "mark_paid_result"],
  );
  assert.deepEqual(
    named(({ weight }) => weight !== null && weight.rung === null),
    ["answer_as_source", "knock", "read_consent_evidence", "read_detail"],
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
  assert.deepEqual([contract.DETAIL_MAX, contract.SERVICE_MAX], [400, 200]);
  assert.deepEqual([contract.INBOX_ID.form, contract.SOURCE_ID.form], ["opaque", "opaque"]);
});
