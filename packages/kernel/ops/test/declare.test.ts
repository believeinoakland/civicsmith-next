// Declaring an op: the fences a declaration is held to, and the description every client reads.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { declareOp, describeOp, type ItemOutcome, type OpSpec } from "../contract.ts";
import {
  ATTESTED,
  EVERY_CLASS,
  type NoteArgs,
  type NoteCode,
  opOf,
  parseNote,
  pkg,
  REASONED,
  refusedWith,
  value,
} from "./support.ts";

const base = {
  owner: pkg("notes"),
  name: "note_read",
  classes: EVERY_CLASS,
  nature: "look",
  applies: "one",
  target: null,
  dryRun: false,
  parse: parseNote,
} as const;

test("a declared op publishes what its declaration states, short of its parser", () => {
  const op = opOf("authored", {
    name: "note_edit",
    classes: ["interface", "interface", "scheduler"],
    weight: { rung: null, ground: "machinery", neverUndone: true, effectOutside: false },
    applies: "proceed_and_report",
    target: "note",
    dryRun: true,
  });
  assert.deepEqual(describeOp(op), {
    name: "note_edit",
    owner: "@civicsmith/notes",
    classes: ["interface", "scheduler"],
    nature: "authored",
    weight: { rung: null, ground: "machinery", neverUndone: true, effectOutside: false },
    applies: "proceed_and_report",
    target: "note",
    dryRun: true,
  });
  assert.ok(Object.isFrozen(describeOp(op)) && Object.isFrozen(describeOp(op).classes));
});

test("an op that looks or proposes publishes no weight", () => {
  assert.equal(describeOp(opOf("look")).weight, null);
  assert.equal(describeOp(opOf("propose")).weight, null);
});

// Ported from op-declarations' "a malformed row is refused naming the op, and nothing is registered".
test("a name that is not lower-case words joined by underscores is refused", () => {
  for (const name of ["", "Note_read", "note-read", "note__read", "_note", "note_", "note read", "nöte"])
    refusedWith(declareOp({ ...base, name }), "op_name_malformed", name);
  for (const name of ["note", "note_read", "n0te_2"]) value(declareOp({ ...base, name }));
});

test("a target kind that is not lower-case words joined by underscores is refused", () => {
  for (const target of ["", "Note", "note-kind", "note__kind"])
    refusedWith(declareOp({ ...base, target }), "target_kind_malformed", target);
  value(declareOp({ ...base, target: "note_kind" }));
});

test("an op that admits no class is refused", () => {
  refusedWith(declareOp({ ...base, classes: [] }), "classes_empty");
});

// canon:1jm62j — The assistant never accepts; every write it makes is a proposal
test("an authored op that admits the assistant is refused, whatever its weight; a look or a proposal may admit it", () => {
  for (const weight of [
    REASONED,
    { rung: null, ground: "own_settings", neverUndone: false, effectOutside: false },
  ] as const)
    refusedWith(
      declareOp({ ...base, nature: "authored", weight, classes: ["interface", "assistant"] }),
      "assistant_cannot_author",
    );
  value(declareOp({ ...base, nature: "propose", classes: ["assistant"] }));
  value(declareOp({ ...base, nature: "look", classes: ["assistant"] }));
});

// canon:9exrp4 — An attested act is delivered only by a person's own signed-in session
// canon:xtkpkf — The operator's bearer token reaches the ops as the operator's class
test("an attested op that admits any class but the interface's is refused", () => {
  for (const other of ["stranger", "scheduler", "operator"] as const)
    refusedWith(
      declareOp({ ...base, nature: "authored", weight: ATTESTED, classes: ["interface", other] }),
      "attested_needs_session",
      other,
    );
  value(declareOp({ ...base, nature: "authored", weight: ATTESTED, classes: ["interface"] }));
  value(declareOp({ ...base, nature: "authored", weight: REASONED, classes: ["interface", "operator"] }));
});

test("the fences are checked in the order the codes are listed: name, target, classes, assistant, attested", () => {
  refusedWith(declareOp({ ...base, name: "Bad", target: "Bad", classes: [] }), "op_name_malformed");
  refusedWith(declareOp({ ...base, target: "Bad", classes: [] }), "target_kind_malformed");
  refusedWith(
    declareOp({ ...base, nature: "authored", weight: ATTESTED, classes: ["assistant"] }),
    "assistant_cannot_author",
  );
});

// canon:c9w4tj — A refused item never silently drops out, and nothing in a set half-runs without saying so
test("a set act in an item-wise mode is declared with an answer of one outcome per item", () => {
  const spec: OpSpec<NoteArgs, NoteCode, "authored", "item_by_item"> = {
    ...base,
    name: "notes_archive",
    nature: "authored",
    weight: REASONED,
    classes: ["interface"],
    applies: "item_by_item",
  };
  const op = value(
    declareOp<NoteArgs, "item_by_item", readonly ItemOutcome<JsonValue, string>[], NoteCode, "authored">(spec),
  );
  assert.equal(describeOp(op).applies, "item_by_item");
});
