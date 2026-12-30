// What a case says that it leaves out of the timeline, or that shows a duty's law to have ended, held to the case itself.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument, LeftOutOfCase } from "@civicsmith/slice-case-document";
import type { CaseLeg, CitedOccurrence } from "@civicsmith/slice-case-facts";
import { recordsNamed } from "../contract.ts";
import {
  caseOf,
  contentLeg,
  digest,
  document,
  facts,
  faultsOf,
  finding,
  LEASE,
  LEASE_ID,
  MINUTES,
  MINUTES_ID,
  target,
} from "./support.ts";

const NOTHING: LeftOutOfCase = {
  ...{ rules: [], evidence: [], suggestions: [], events: [], ends: [] },
  ...{ others: false, othersAside: false },
};
const duty = (ended: CitedOccurrence["ended"] | null): CaseLeg => ({
  target: target({ kind: "occurrence", obligation: "DUT-2026-0001-post-agenda", occurrence: "2024-03-01" }),
  ...{ role: "supports", ground: null, facts: facts() },
  occurrence: {
    ...{ duty: "Post the agenda", owedBy: "The clerk", owedTo: null, due: null, heldIn: [MINUTES] },
    ...(ended == null ? {} : { ended }),
  },
});
const holding = (ended: CitedOccurrence["ended"] | null, leftOut: Partial<LeftOutOfCase>, over = {}): CaseDocument => ({
  ...caseOf({ chain: [finding({ legs: [contentLeg(MINUTES, MINUTES_ID, "Approved."), duty(ended)] })] }),
  leftOut: { ...NOTHING, ...leftOut },
  ...over,
});
const faults = (one: CaseDocument) => faultsOf(one, "left_out_inconsistent");

// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
test("an event left out isn't in the timeline, is said once and has its document in the case", () => {
  const when = { value: "2024-02-20", precision: "day", zone: "America/Los_Angeles" } as const;
  const event = { when, what: "Contract.", source: { material: LEASE } };
  assert.deepEqual(faults(holding(null, { events: [event] })), []);
  const other = { ...event, when: { ...when, value: "2024-02-21" } };
  assert.deepEqual(
    faults(holding(null, { events: [event] }, { timeline: { theyDid: [other], weDid: [] } })),
    [],
    "another day is another event",
  );
  const elsewhere = digest("a paper the case lacks");
  for (const [events, material, theyDid] of [
    [[event], LEASE, [event]],
    [[event, event], LEASE, []],
    [[{ ...event, what: " " }], LEASE, []],
    [[{ ...event, source: { material: elsewhere } }], elsewhere, []],
  ] as const)
    assert.deepEqual(faults(holding(null, { events }, { timeline: { theyDid, weDid: [] } })), [{ material }]);
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  const list = document(LEASE, LEASE_ID, { travels: { as: "private_list" } });
  const materials = [document(MINUTES, MINUTES_ID), list];
  assert.deepEqual(faultsOf(holding(null, { events: [event] }, { materials }), "private_list_told"), [
    { material: LEASE },
  ]);
});

// canon:xpbt1b — What would fall due after its source ended is no longer owed
test("that a duty's law ended is shown by the case, or by what it names as left out, and by one of the two alone", () => {
  const ended = { lastDay: "2024-02-29", exact: true, shownIn: [] };
  const shown = { ...ended, shownIn: [LEASE] };
  const memo = { is: "document", title: "Ordinance 12", sha256: digest("the ordinance"), place: null } as const;
  const end = { finding: "lease", leg: 1, thing: memo };
  const rule = {
    is: "rule",
    norm: "LAW-2026-0099-repeal" as Id<string>,
    title: "Repeal",
    citedAs: "Ord. 12",
    portion: null,
  } as const;
  const lacking = { finding: "lease", leg: 1 };
  for (const sound of [
    holding(shown, {}),
    holding(ended, { ends: [end] }),
    holding(ended, { ends: [{ ...end, thing: rule }] }),
  ])
    assert.deepEqual(faults(sound), []);
  assert.deepEqual(faults(holding(ended, {})), [lacking]);
  for (const [says, ends, place] of [
    [ended, [end, end], lacking],
    [ended, [{ ...end, thing: { ...memo, title: " " } }], lacking],
    [ended, [{ ...end, thing: { ...memo, sha256: LEASE } }], lacking],
    [shown, [end], lacking],
    [null, [end], lacking],
    [shown, [{ ...end, leg: 0 }], { finding: "lease", leg: 0 }],
    [shown, [{ ...end, leg: 7 }], { finding: "lease" }],
    [shown, [{ ...end, finding: "none" }], {}],
  ] as const)
    assert.deepEqual(faults(holding(says, { ends })), [place], JSON.stringify([says, ends]));
  const elsewhere = digest("a paper the case lacks");
  assert.deepEqual(faultsOf(holding({ ...ended, shownIn: [elsewhere] }, {}), "material_unlisted"), [
    { ...lacking, material: elsewhere },
  ]);
  // canon:6mfsp9 — A document that lists private persons by race, ethnicity, sex, age or the like is published with a case where it was public, and not at all where it wasn't
  const materials = [document(MINUTES, MINUTES_ID), document(LEASE, LEASE_ID, { travels: { as: "private_list" } })];
  assert.deepEqual(faultsOf(holding(shown, {}, { materials }), "private_list_told"), [{ ...lacking, material: LEASE }]);
  const published = {
    is: "published_finding",
    case: "CASE-2026-0009-other" as Id<"CASE">,
    edition: 1,
    finding: "INQ-2026-0009-other" as Id<"INQ">,
    address: "https://example.org/other",
  } as const;
  const named = recordsNamed(holding(ended, { ends: [{ ...end, thing: published }] }));
  assert.ok(named.some(({ id, as }) => id === published.case && as === "case"));
});
