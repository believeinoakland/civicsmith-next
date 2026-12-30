// What an owner is told of each event of a case's timeline and chooses, what nobody else is told of it, and what a case
// says of the events left out.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { CaseNotice } from "@civicsmith/slice-case-check-forms";
import { eventsBack } from "../src/case-timeline.ts";
import { ceremony } from "../src/ceremony.ts";
import { at, beside, checked, copy, DRAFT, draft, evidence, PROJECT, page, part, standing } from "./a-draft.ts";
import { drawn, yes } from "./drawn.ts";

type Events = Extract<CaseNotice, { readonly notice: "timeline_events" }>["events"];
type Told = Events[number];
type Entry = NonNullable<Parameters<typeof eventsBack>[0]>[number];
/** An id as its owner's type has it. */
const id = <T>(text: string): T => text as unknown as T;
const event = (name: string, stands: Told["stands"], bears: boolean, when: string | null = "2041-05-02"): Told => ({
  ...{ event: id<Told["event"]>(name), bears, stands },
  item: {
    when: when === null ? null : { value: when, precision: "day", zone: "America/Los_Angeles" },
    what: `Meeting ${name}.`,
    source: { material: id("ab".repeat(32)) },
  },
});
const checkedWith = (...events: Events) =>
  beside(checked({ notices: [{ notice: "timeline_events", events } satisfies CaseNotice], replaces: null, over: "o" }));
const OURS = { theyDid: [], weDid: [{ when: null, what: "Edition 1 was published.", source: "team_record" }] };
const drawnCopy = copy({ copy: { evidence: { facts: evidence({ timeline: OURS }), undrawn: [] } } });
const owner = (...events: Events) =>
  at({ standing: standing("owner"), copy: drawnCopy, check: checkedWith(...events) });
const count = (keys: readonly string[], key: string): number => keys.filter((one) => one === key).length;

// canon:1xppq4 — Case
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
test("an owner sees which events bear on a finding, and leaves each out or puts it back", () => {
  const { keys, says } = owner(
    event("one", "in", true),
    event("two", "in", false, null),
    event("three", "named", true),
    event("four", "alike", true),
    event("five", "out", false),
  );
  assert.equal(count(keys, "screen.case.timeline-leave-out"), 2);
  assert.equal(count(keys, "screen.case.timeline-put-back"), 3);
  assert.equal(count(keys, "screen.case.timeline-bears"), 3);
  for (const said of ["named", "alike", "out"] as const)
    assert.equal(count(keys, codeWord("case-checks.event", said)), 1, said);
  for (const said of ["owners", "cited", "out"]) assert.equal(count(keys, `screen.case.timeline-${said}`), 1, said);
  // What the team published of the case stands beside them, and isn't theirs to leave out.
  assert.ok(says(codeWord("case-document", "we_did")) && !says("screen.case.timeline-none"));
});

test("somebody who is no owner sees the timeline as the draft's copy has it, and is told nothing of what is left out", () => {
  const timeline_out = part([{ key: "a", event: "EVT-1" }]);
  const member = at({
    copy: drawnCopy,
    draft: yes(draft({ timeline_out })),
    check: checkedWith(event("one", "in", true)),
  });
  assert.ok(member.says(codeWord("case-document", "we_did")));
  assert.deepEqual(
    member.keys.filter((key) => key.startsWith("screen.case.timeline-")),
    ["screen.case.timeline-means"],
  );
});

test("while the check isn't read an owner is told of no event that it can be left out", () => {
  const { says } = at({ standing: standing("owner"), copy: drawnCopy });
  assert.ok(says(codeWord("case-document", "we_did")) && !says("screen.case.timeline-owners"));
});

// canon:343836 — A write over a stale base is never silently applied
// canon:yw3b6b — A hidden project answers as an id that names nothing
test("what else is left out goes back by its key, an event out of the owner's sight too", () => {
  const words: readonly Entry[] = [
    { key: id("a"), event: id("EVT-1") },
    { key: id("b"), event: { unseen: true } },
  ];
  const [first, other] = [event("EVT-1", "named", true), event("EVT-2", "in", false)];
  assert.deepEqual(eventsBack(words, other), [{ key: "a" }, { key: "b" }, { event: "EVT-2" }]);
  assert.deepEqual(eventsBack(words, first), [{ key: "b" }]);
  assert.equal(eventsBack(words.slice(0, 1), first), null);
  assert.deepEqual(eventsBack(null, other), [{ event: "EVT-2" }]);
  const unseen = at({
    ...{ standing: standing("owner"), copy: drawnCopy, check: checkedWith(other) },
    draft: yes(draft({ timeline_out: part(words.slice(1)) })),
  });
  assert.ok(unseen.says("screen.case.timeline-unseen"));
});

// canon:cg6zej — Publication ceremony
test("the ceremony shows the owners the same, with nothing to press and no bare notice of it", () => {
  const { keys, says } = drawn(ceremony, {
    ...{ subject: PROJECT, within: DRAFT, memory: { kept: { is: "read", held: null } } },
    readings: {
      ...{ standing: standing("owner"), draft: yes(draft()), copy: drawnCopy, drafts: yes(page([])) },
      ...{ court: yes({ tell: false, told: [] }), roster: yes([]), people: yes([]), signings: yes(page([])) },
      ...{ check: checkedWith(event("one", "in", true), event("two", "named", true)), prepared: beside(page([])) },
    },
  });
  assert.equal(count(keys, "screen.case.timeline-bears"), 2);
  assert.ok(says(codeWord("case-checks.event", "named")));
  assert.ok(!says("screen.case.timeline-leave-out") && !says("screen.case.timeline-put-back"));
  assert.ok(!says(codeWord("case-checks.notice", "timeline_events")) && !says("screen.publish.notices"));
});
