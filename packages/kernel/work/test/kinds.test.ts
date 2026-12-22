// Declaring a kind of work, and reading a request id from outside.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, describeOp } from "@civicsmith/kernel-ops";
import { declareWorkKind, type Proposed, parseWorkRequestId } from "../contract.ts";
import { type Candidate, kindOf, pkg, RECEIVES, receiver, refusedWith, value } from "./support.ts";

test("a kind carries its name, its receiving op as described and whether accepting it vouches", () => {
  const op = receiver(pkg("finds"), "find_receive");
  const kind = value(declareWorkKind("find_records", op, true));
  assert.equal(kind.name, "find_records");
  assert.deepEqual(kind.receiver, describeOp(op));
  assert.equal(kind.vouches, true);
  assert.equal(kindOf(pkg("finds"), "check_2").vouches, false);
});

test("a kind's name that is not lower-case words joined by underscores is refused", () => {
  const op = receiver(pkg("finds"), "find_receive");
  for (const name of ["", "Find", "find-records", "find__records", "_find", "find_", "find records", "fínd", "a\n"])
    refusedWith(declareWorkKind(name, op, false), "work_kind_malformed", JSON.stringify(name));
});

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
test("an authored op cannot be named as a kind's receiver, and one passed past the types is a defect", () => {
  const authored = value(
    declareOp<Proposed<Candidate>, "one", JsonValue, string, "authored">({
      owner: pkg("finds"),
      name: "find_adopt",
      nature: "authored",
      weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      parse: (input) => ({ ok: true, value: input as Proposed<Candidate> }),
    }),
  );
  // @ts-expect-error: the receiver's type admits only an op that proposes.
  assert.throws(() => declareWorkKind("find_records", authored, false), TypeError);
});

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
test("a receiver that does not admit both the member's class and the assistant's is refused", () => {
  const admitting = (classes: CallerClass[]) =>
    value(
      declareOp<Proposed<Candidate>, "one", JsonValue, string, "propose">({
        owner: pkg("finds"),
        name: "find_receive",
        nature: "propose",
        classes,
        applies: "one",
        target: null,
        dryRun: false,
        parse: (input) => ({ ok: true, value: input as Proposed<Candidate> }),
        model: RECEIVES,
      }),
    );
  for (const classes of [["interface"], ["assistant"], ["interface", "scheduler"]] satisfies CallerClass[][])
    refusedWith(declareWorkKind("find_records", admitting(classes), false), "work_receiver_closed", classes.join());
  value(declareWorkKind("find_records", admitting(["assistant", "operator", "interface"]), false));
});

test("a request id is read back from outside only in the form work makes", () => {
  const id = `work-${"0123456789abcdef".repeat(2)}`;
  assert.equal(value(parseWorkRequestId(id)), id);
  const malformed: unknown[] = [
    undefined,
    null,
    7,
    {},
    "",
    "work-",
    `work-${"0".repeat(31)}`,
    `work-${"0".repeat(33)}`,
    `work-${"A".repeat(32)}`,
    `work-${"g".repeat(32)}`,
    `WORK-${"0".repeat(32)}`,
    ` work-${"0".repeat(32)}`,
    `work-${"0".repeat(32)}\n`,
  ];
  for (const given of malformed)
    refusedWith(parseWorkRequestId(given), "work_request_id_malformed", JSON.stringify(given));
});
