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
// canon:m99y27 — A source's records leave the team only in a complete copy, locked with the passphrases of the members who may see them
// canon:5871np — A team's copy is complete with an administrator's signature, and a reduced one without
test("no table is cleared by a purge; what is held of a source leaves locked, and the words that show genuine never", () => {
  const { tables } = contract.SOURCES_PACKAGE;
  const left: Readonly<Record<string, string>> = {
    ...{ paid: "exported", genuine: "exported", made_from: "exported", begun: "exported" },
    ...{ genuine_words: "never", cut: "never", telling: "never", changed: "never", place: "never" },
  };
  assert.ok(Object.keys(left).every((name) => tables.some((table) => table.name === name)));
  for (const { name, purge, exportClass, derivedFrom, bundleColumn } of tables)
    assert.deepEqual(
      [name, purge, exportClass, derivedFrom, bundleColumn],
      [name, "exempt", left[name] ?? "leaves_locked", [], null],
    );
});

// canon:k08zk3 — The doorbell is the one route into a team's copy that needs no account, token or session
test("no op admits the assistant, the scheduler or the operator, and a person with no account reaches one alone", () => {
  assert.equal(ops.length, 23);
  for (const machine of ["assistant", "scheduler", "operator"] as const)
    assert.deepEqual(
      named(({ classes }) => classes.includes(machine)),
      [],
    );
  assert.deepEqual(
    named(({ classes }) => classes.includes("stranger")),
    ["answer_as_source"],
  );
  assert.deepEqual(
    named(({ classes }) => !classes.includes("interface")),
    ["answer_as_source"],
  );
});

// canon:9vk4q9 — Expunging is a named member's act on one of four grounds
test("what destroys is terminal and never undone, and what only keeps that something happened carries no rung", () => {
  assert.deepEqual(
    named(({ weight }) => weight?.rung === "terminal" && weight.neverUndone),
    ["expunge_detail", "mark_paid_result"],
  );
  assert.deepEqual(
    named(({ weight }) => weight !== null && weight.rung === null),
    ["answer_as_source", "read_consent_evidence", "read_detail"],
  );
});

test("the limits are the ones stated", () => {
  assert.deepEqual([contract.DETAIL_MAX, contract.SERVICE_MAX], [400, 200]);
});
