// Declaring a kind of item.
import assert from "node:assert/strict";
import { test } from "node:test";
import { describeOp } from "@civicsmith/kernel-ops";
import { declareItemKind, ITEM_CLASSES } from "../contract.ts";
import {
  ANSWER,
  DECLINE,
  LOOK,
  NOTICED,
  noticedSpec,
  op,
  refusedWith,
  STATUS,
  TO_DO,
  toDoSpec,
  value,
} from "./support.ts";

// canon:r8ep1r — There are three classes of item, and they are not levels of severity
// canon:2fjbrk — The internal names of the three classes are the members' own words
test("there are three classes, named as members see them", () => {
  assert.deepEqual(ITEM_CLASSES, ["noticed", "to_do", "status"]);
});

// canon:aaf77f — A surface never infers a To-do's resolving act from its class
// canon:dn2z24 — Which Noticed items cannot be set aside, and what they offer instead
test("a kind says how its items leave: a to-do by its acts, a noticed item by being set aside, a status item by neither", () => {
  assert.deepEqual(TO_DO.description.resolves, [describeOp(ANSWER), describeOp(DECLINE)]);
  assert.equal(TO_DO.description.setAside, false);
  assert.deepEqual([NOTICED.description.setAside, NOTICED.description.resolves], [true, null]);
  assert.deepEqual([STATUS.description.setAside, STATUS.description.resolves], [false, null]);
});

test("a kind's name, catalog id and codes are held to their forms", () => {
  for (const name of ["", "Reminder", "reminder-due", "_due"])
    refusedWith(declareItemKind(toDoSpec({ name })), "item_kind_malformed", name);
  for (const id of ["", "action", "action-0", "action-01", "Action-1", "action_1", "3"])
    refusedWith(declareItemKind(toDoSpec({ id })), "item_kind_id_malformed", id);
  for (const says of [[], ["said", "said"], ["A sentence."]])
    refusedWith(declareItemKind(toDoSpec({ says })), "said_codes_malformed", says.join());
});

// canon:aaf77f — A surface never infers a To-do's resolving act from its class
test("a to-do kind names an act that resolves it, or says it leaves by the general resolve", () => {
  refusedWith(declareItemKind(toDoSpec({ resolves: [] })), "resolving_act_missing");
  assert.equal(
    value(declareItemKind(toDoSpec({ resolves: "general_resolve" }))).description.resolves,
    "general_resolve",
  );
});

// canon:7e02jj — Who decides a Noticed item, and who resolves a To-do; a machine credential may not resolve
test("only an act for a member alone to author resolves a to-do", () => {
  refusedWith(declareItemKind(toDoSpec({ resolves: [ANSWER, LOOK] })), "resolving_act_closed", "a look");
  const operators = op("rescue", "authored", ["operator"]);
  refusedWith(declareItemKind(toDoSpec({ resolves: [operators] })), "resolving_act_closed", "not a member's");
  for (const machine of ["scheduler", "operator"] as const) {
    const shared = op("shared", "authored", ["interface", machine]);
    refusedWith(declareItemKind(toDoSpec({ resolves: [shared] })), "resolving_act_closed", machine);
  }
});

test("a declaration that leaves out what its class must state is a defect", () => {
  assert.throws(() => declareItemKind(noticedSpec({ setAside: undefined })), TypeError);
  assert.throws(() => declareItemKind(noticedSpec({ aboutBody: undefined })), TypeError);
  assert.throws(() => declareItemKind(noticedSpec({ machineWork: undefined })), TypeError);
  assert.throws(() => declareItemKind(noticedSpec({ class: "warning" })), TypeError);
});
