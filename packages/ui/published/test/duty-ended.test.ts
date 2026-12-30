// What a published case says of a cited duty whose law had ended, and of an event that its owners left out of the timeline.
import assert from "node:assert/strict";
import test from "node:test";
import type { LeftOutOfCase } from "@civicsmith/slice-case-document";
import type { CaseLeg, CitedOccurrence } from "@civicsmith/slice-case-facts";
import { keysIn, together } from "@civicsmith/ui-shell";
import { legsOf } from "../src/findings.ts";
import { notInIt } from "../src/left-out.ts";

type Digest = CitedOccurrence["heldIn"][number];
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const CODE = id<Digest>("ab".repeat(32));
const NOWHERE = { findings: [], chain: [], materials: [] };

// canon:xpbt1b — What would fall due after its source ended is no longer owed
test("a duty whose law had ended says so and on what day, and which document shows it", () => {
  const said = (ended?: CitedOccurrence["ended"]): readonly string[] => {
    const occurrence: CitedOccurrence = {
      ...{ duty: "File the report", owedBy: "Port Office", owedTo: null, due: null, heldIn: [CODE] },
      ...(ended !== undefined && { ended }),
    };
    const leg: CaseLeg = {
      target: { kind: "occurrence", obligation: id("DUT-1"), occurrence: "2041" },
      ...{ occurrence, role: "supports", ground: null },
      facts: { own: { capture: [], connection: [] }, hunch: false, independentOf: [], applied: [] },
    };
    return keysIn(legsOf(NOWHERE, { legs: [leg] }));
  };
  const exact = said({ lastDay: "2041-06-30", exact: true, shownIn: [CODE] });
  assert.ok(exact.includes("screen.published.due-ended") && exact.includes("screen.published.ended-shown"));
  const latest = said({ lastDay: "2041-06-30", exact: false, shownIn: [] });
  assert.ok(latest.includes("screen.published.due-ended-latest") && !latest.includes("screen.published.ended-shown"));
  assert.ok(!said().some((key) => /ended/.test(key)));
});

// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("what shows an end stands before what can't be told of, and an event left out after it, as in the signed text", () => {
  const leftOut: LeftOutOfCase = {
    ...{ rules: [], evidence: [], suggestions: [], others: true, othersAside: false },
    ends: [
      {
        ...{ finding: "one", leg: 0 },
        thing: { is: "rule", norm: id("STD-1"), title: "Repeal", citedAs: "Ord. 77", portion: null },
      },
    ],
    events: [{ when: null, what: "A meeting, concerning Harbor Board.", source: { material: CODE } }],
  };
  const keys = keysIn(together(notInIt({ ...NOWHERE, leftOut })));
  assert.deepEqual(
    keys.filter((key) => /left_out-(?:end|event|others)|left_out_others/.test(key)),
    ["screen.published.left_out-end", "screen.published.rule-left_out_others", "screen.published.left_out-event"],
  );
});
