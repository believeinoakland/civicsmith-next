// How a case tells of a cited duty whose law had ended and of an event left out of its timeline, on a draft, in the file of
// a review copy and to its owners.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord, say } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import type { LeftOutOfCase } from "@civicsmith/slice-case-document";
import type { CaseLeg, ChainFinding, CitedOccurrence } from "@civicsmith/slice-case-facts";
import { ceremony } from "../src/ceremony.ts";
import { besideIt, dutiesEnded } from "../src/review-file.ts";
import { at, beside, checked, copy, DRAFT, draft, evidence, PROJECT, page, standing } from "./a-draft.ts";
import { drawn, yes } from "./drawn.ts";

/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
type Duty = Extract<CaseLeg, { readonly occurrence: CitedOccurrence }>;
type Digest = CitedOccurrence["heldIn"][number];
const CODE = id<Digest>("ab".repeat(32));
/** A leg on a duty whose law had ended. */
const onDuty = (ended: NonNullable<CitedOccurrence["ended"]>): Duty => ({
  target: { kind: "occurrence", obligation: id("DUT-1"), occurrence: "2041" },
  occurrence: {
    ...{ duty: "File the report", owedBy: "Port Office", owedTo: null, due: null, heldIn: [CODE], ended },
  },
  ...{ role: "supports", ground: null },
  facts: { own: { capture: [], connection: [] }, hunch: false, independentOf: [], applied: [] },
});
const finding = (key: string, claim: string, leg: Duty): ChainFinding => ({
  ...{ key, claim, inquiry: id("INQ-1"), question: "Was it filed?", version: "first", legs: [leg] },
  ...{ againstOffice: null, falsifier: { stated: "A report." }, grounds: [], appliedToClaim: [] },
  ...{ independence: { state: "undetermined", shared: [] }, concludedUnder: "in_force", dividedFrom: null },
});
const LEFT: LeftOutOfCase = {
  ...{ rules: [], evidence: [], suggestions: [], others: false, othersAside: false },
  events: [
    {
      when: { value: "2041-05-02", precision: "day", zone: "America/Los_Angeles" },
      what: "A meeting, concerning Harbor Board.",
      source: { material: CODE },
    },
  ],
  ends: [
    {
      ...{ finding: "two", leg: 0 },
      thing: { is: "rule", norm: id("STD-1"), title: "Repeal", citedAs: "Ord. 77", portion: null },
    },
  ],
};
const FACTS = {
  leftOut: LEFT,
  materials: [],
  findings: null,
  chain: [
    finding("one", "No report was filed", onDuty({ lastDay: "2041-06-30", exact: true, shownIn: [CODE] })),
    finding("two", "No notice was posted", onDuty({ lastDay: "2041-07-31", exact: false, shownIn: [] })),
  ],
} satisfies Parameters<typeof besideIt>[0];

// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:xpbt1b — What would fall due after its source ended is no longer owed
test("a draft names an event left out, and what shows that a duty's law ended, among what Civicsmith states", () => {
  const { keys } = at({ copy: copy({ copy: { evidence: { facts: evidence({ leftOut: LEFT }), undrawn: [] } } }) });
  assert.deepEqual(
    keys.filter((key) => key.startsWith("screen.published.left_out-")),
    ["title", "whose", "end", "event"].map((name) => `screen.published.left_out-${name}`),
  );
});

test("the file of a review copy says of each duty that its law ended and what shows it, and names what was left out", () => {
  assert.deepEqual(dutiesEnded(FACTS, "one"), [
    `File the report: ${say({ key: "screen.published.due-ended", values: { day: "June 30, 2041" } })}`,
    `${say("screen.published.ended-shown")} ${say("screen.published.a-document")}`,
  ]);
  assert.deepEqual(dutiesEnded(FACTS, "two"), [
    `File the report: ${say({ key: "screen.published.due-ended-latest", values: { day: "July 31, 2041" } })}`,
  ]);
  const beside = besideIt(FACTS);
  const end = say({ key: "screen.published.left_out-end", values: { leg: 1, finding: "two" } });
  const event = say("screen.published.left_out-event");
  for (const one of [
    // One that isn't among the case's findings has no number, and is named by its claim before the sentence.
    `No notice was posted<br>${end} Ord. 77.`,
    `${event} May 2, 2041: A meeting, concerning Harbor Board.<br>${say("screen.published.a-document")}`,
  ])
    assert.ok(beside.includes(one), one);
});

// canon:cg6zej — Publication ceremony
// canon:q0306b — Evidence that points the other way may be left out of a case only if the case says so, and no conclusion conflicts with it
test("an owner is told of the end beside what the case leaves out, and of one that the case shows among the rest", () => {
  type Ended = Extract<CaseNotice, { readonly notice: "duty_ended" }>;
  const its: Pick<Ended, "notice" | "finding" | "leg" | "lastDay" | "exact" | "thing"> = {
    ...{ notice: "duty_ended", finding: id("INQ-1"), leg: 0, lastDay: "2041-06-30", exact: true, thing: null },
  };
  const told = (one: Ended) =>
    drawn(ceremony, {
      ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
      readings: {
        ...{ standing: standing("owner"), draft: yes(draft()), copy: copy(), drafts: yes(page([])) },
        ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
        ...{ check: beside(checked({ notices: [one], replaces: null, over: "o" })), prepared: beside(page([])) },
      },
    });
  const others = told({ ...its, of: id("INFO-9"), stated: "others" });
  assert.ok(others.says("screen.publish.left-owners") && !others.says("screen.publish.notices"));
  assert.ok(others.says(codeWord("case-checks", "others")) && others.says("screen.publish.ended-way"));
  const shown = told({ ...its, exact: false, of: id("INFO-9"), stated: "shown" });
  assert.ok(shown.says("screen.publish.notices") && !shown.says("screen.publish.left-owners"));
  assert.ok(shown.says("screen.publish.ended-latest") && !shown.says("screen.publish.ended-way"));
  const nothing = told({ ...its, of: null, stated: "others" });
  assert.ok(nothing.says("screen.publish.ended-unshown") && !nothing.says("screen.publish.ended-way"));
});
