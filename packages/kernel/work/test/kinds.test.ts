// Declaring a kind of work, and reading ids from outside.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import { type CallerClass, declareOp, describeOp } from "@civicsmith/kernel-ops";
import {
  declareWorkKind,
  type ProposalHeld,
  type Proposed,
  parseProposed,
  parseWorkProposalId,
  parseWorkRequestId,
} from "../contract.ts";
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
    declareOp<Proposed<Candidate>, "one", JsonValue & ProposalHeld, string, "authored">({
      owner: pkg("finds"),
      name: "find_adopt",
      nature: "authored",
      weight: { rung: "reasoned", neverUndone: false, effectOutside: false },
      classes: ["interface"],
      applies: "one",
      target: null,
      dryRun: false,
      parse: parseProposed,
    }),
  );
  // @ts-expect-error: the receiver's type admits only an op that proposes.
  assert.throws(() => declareWorkKind("find_records", authored, false), TypeError);
});

// canon:p4f8rw — A package asks for looking; a member or the assistant does it; a member's act decides
test("a receiver that does not admit both the member's class and the assistant's is refused", () => {
  const admitting = (classes: CallerClass[]) =>
    value(
      declareOp<Proposed<Candidate>, "one", JsonValue & ProposalHeld, string, "propose">({
        owner: pkg("finds"),
        name: "find_receive",
        nature: "propose",
        classes,
        applies: "one",
        target: null,
        dryRun: false,
        parse: parseProposed,
        model: RECEIVES,
      }),
    );
  for (const classes of [["interface"], ["assistant"], ["interface", "scheduler"]] satisfies CallerClass[][])
    refusedWith(declareWorkKind("find_records", admitting(classes), false), "work_receiver_closed", classes.join());
  value(declareWorkKind("find_records", admitting(["assistant", "operator", "interface"]), false));
});

test("a request's id and a proposal's are read back from outside only in the form work makes, and never one as the other", () => {
  const forms = [
    { word: "work", read: parseWorkRequestId, code: "work_request_id_malformed" },
    { word: "proposal", read: parseWorkProposalId, code: "work_proposal_id_malformed" },
  ] as const;
  for (const { word, read, code } of forms) {
    const id = `${word}-${"0123456789abcdef".repeat(2)}`;
    assert.equal(value<string, string, object>(read(id)), id);
    const malformed: unknown[] = [
      undefined,
      null,
      7,
      {},
      "",
      `${word}-`,
      `${word}-${"0".repeat(31)}`,
      `${word}-${"0".repeat(33)}`,
      `${word}-${"A".repeat(32)}`,
      `${word}-${"g".repeat(32)}`,
      `${word.toUpperCase()}-${"0".repeat(32)}`,
      ` ${word}-${"0".repeat(32)}`,
      `${word}-${"0".repeat(32)}\n`,
      `${word === "work" ? "proposal" : "work"}-${"0".repeat(32)}`,
    ];
    for (const given of malformed)
      refusedWith<string, string, object>(read(given), code, `${word}: ${JSON.stringify(given)}`);
  }
});
