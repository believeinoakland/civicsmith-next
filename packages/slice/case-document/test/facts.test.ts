// What a case gives to whoever judges it: what it lists, what a leg rests on, what a determination and a cure come to, and
// the fingerprint of its lens.

import assert from "node:assert/strict";
import { test } from "node:test";
import { sha256 } from "@civicsmith/kernel-grammar";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { capturesOf, cureStands, fellShort, lensFingerprint, listsOf } from "../contract.ts";
import {
  calculation,
  caseOf,
  complied,
  contentLeg,
  cure,
  DREDGING,
  determination,
  digest,
  document,
  everyForm,
  input,
  judged,
  LEASE,
  MINUTES,
  MINUTES_ID,
  passage,
  statement,
  target,
} from "./support.ts";

test("a leg's captures are those it says it rests on, each once, whether the case lists them or not", () => {
  const [first, second] = [document(MINUTES, MINUTES_ID), document(MINUTES, "INFO-2026-0099-another")];
  const made = calculation({
    inputs: [input({ readFrom: [LEASE, MINUTES] }), input({ name: "again", readFrom: [LEASE] })],
  });
  const lists = listsOf(caseOf({ materials: [first, second], calculations: [made] }));
  assert.equal(lists.materials.get(MINUTES), first);

  const unlisted = digest("a file the case does not list");
  assert.deepEqual(capturesOf(lists, contentLeg(unlisted, MINUTES_ID, "x")), [unlisted]);
  const passages = [passage(LEASE, "x"), passage(MINUTES, "y"), passage(LEASE, "z")];
  const undated = contentLeg(LEASE, MINUTES_ID, "", { version: "undetermined", passages });
  assert.deepEqual(capturesOf(lists, undated), [LEASE, MINUTES]);

  const others = everyForm().chain[0]?.legs ?? [];
  const onCalculation = others.find((leg) => leg.target.kind === "calculation");
  assert.ok(onCalculation !== undefined);
  const on = { ...onCalculation, target: target({ kind: "calculation", calculation: made.calculation }) } as CaseLeg;
  assert.deepEqual(capturesOf(lists, on), [LEASE, MINUTES]);
  assert.deepEqual(capturesOf(listsOf(caseOf()), on), []);
  const onFinding = { ...onCalculation, target: target({ kind: "inquiry", inquiry: DREDGING }) } as CaseLeg;
  assert.deepEqual(capturesOf(lists, onFinding), []);
  for (const leg of others)
    if ("standard" in leg) assert.deepEqual(capturesOf(lists, leg), leg.standard.heldIn);
    else if ("occurrence" in leg) assert.deepEqual(capturesOf(lists, leg), leg.occurrence.heldIn);
    else if ("connection" in leg) assert.deepEqual(capturesOf(lists, leg), leg.connection.heldIn);
});

// canon:gvzb94 — An action uses five kinds of link, from a closed list
test("the act that cured stands before or after the breach by both dates, and undetermined where they don't tell", () => {
  const stands = (broke: string | null, cured: string | null) => {
    const when = (value: string | null) =>
      value === null ? null : ({ value, precision: "day", zone: "America/Los_Angeles" } as const);
    const determinations = [
      determination({ act: { ...determination().act, when: when(broke) } }),
      complied({ act: { ...complied().act, when: when(cured) } }),
    ];
    return cureStands(caseOf({ determinations }), cure());
  };
  assert.equal(stands("2024-03-03", "2024-03-02"), "before");
  assert.equal(stands("2024-03-03", "2024-03-04"), "after");
  for (const [broke, cured] of [
    ["2024-03-03", "2024-03-03"],
    [null, "2024-03-04"],
    ["2024-03-03", null],
  ] as const)
    assert.equal(stands(broke, cured), "undetermined");
});

// canon:nh6ewp — The published form of an obligation-against-act finding
test("an act fell short where any one norm was found so, and where none was it did not", () => {
  const kept = judged({ outcome: "compliant" });
  assert.equal(fellShort([kept, judged({ outcome: "noncompliant" })]), true);
  assert.equal(fellShort([kept, judged({ outcome: "unclear" })]), false);
});

// canon:py1hj7 — A published case carries its manifest, stamped in before it is signed
test("the lens fingerprint is of what is in force, in whatever order it is given, and tells nothing of its evidence", () => {
  const [one, two] = [statement(), statement({ id: "s2", text: "Another." })];
  const both = lensFingerprint([one, two]);
  assert.equal(lensFingerprint([two, one]), both);
  assert.equal(
    lensFingerprint([{ ...one, justification: "Other", citations: [], withheld: 9 } as typeof one, two]),
    both,
  );
  for (const other of [{ text: "x" }, { subject: "x" }, { kind: "pattern" as const }, { id: "s9" }])
    assert.notEqual(lensFingerprint([{ ...one, ...other }, two]), both);
  // Made again by anyone from what is printed.
  assert.equal(
    lensFingerprint([one]),
    sha256(JSON.stringify([{ id: one.id, kind: one.kind, subject: one.subject, text: one.text }])),
  );
});
