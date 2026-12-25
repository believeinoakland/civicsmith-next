// What a case gives to whoever judges it: what it lists, what a leg rests on, and what a determination and a cure come to.

import assert from "node:assert/strict";
import { test } from "node:test";
import type { CaseLeg } from "@civicsmith/slice-case-facts";
import { capturesOf, cureStands, fellShort, listsOf } from "../contract.ts";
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
