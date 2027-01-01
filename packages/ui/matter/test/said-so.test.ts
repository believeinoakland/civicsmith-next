// What Matter says of whose duty it was, of what put a breach right where a case would publish it, and of where a document's
// signer is recorded. It needs no browser.
import assert from "node:assert/strict";
import test from "node:test";
import { codeWord } from "@civicsmith/edge-words";
import type { Entity } from "@civicsmith/substrate-entities";
import type { Chosen, Found } from "@civicsmith/ui-apart";
import type { Reading } from "@civicsmith/ui-shell";
import { withPicked } from "../src/cause.ts";
import { type Making, NOTHING_YET } from "../src/making-seen.ts";
import { matter } from "../src/matter.ts";
import { namedByJudged } from "../src/matter-seen.ts";
import { drawn, whole } from "./drawn.ts";
import { AT, CASES, carried, cure, determination, NO_HARM, OWN, UNDONE, yes } from "./given.ts";

const COMMON = { own: yes(OWN), court: yes({ tell: false, told: [] }) };
const clerk = (id: string): Entity => ({
  ...{ id: id as Entity["id"], kind: "office", label: "City Clerk", aliases: [], identifiers: [] },
  ...{ registered: AT as Entity["registered"], removed: [] },
});
const UNREAD: Reading<never> = { is: "unreached" };
/** The act being set beside its rules, for the project or in the place of another. */
const making = (change: Partial<Making>, readings: Readonly<Record<string, Reading<never>>>) =>
  drawn(matter, {
    ...{ subject: "new", within: "PROJ-1", memory: { making: { ...NOTHING_YET, ...change } } },
    readings: { ...COMMON, comparisons: yes({ given: [], each: [] }), ...readings },
  });
const counted = ({ keys }: { readonly keys: readonly string[] }, key: string) =>
  keys.filter((one) => one === key).length;
const APART = "screen.subject.added-on";

// canon:b2hfhj — There is one entity per person across every role and every source
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("whose duty it was is told from another office of the name, as it is looked for and once it is chosen", () => {
  const [one, other] = [clerk("ENT-1"), clerk("ENT-2")];
  const bodies = yes({
    items: [one, other],
    next: null,
    who: { [one.id]: UNREAD, [other.id]: UNREAD },
  } satisfies Found);
  const looking = { slot: "office", words: "clerk", document: null, name: null };
  assert.equal(counted(making({ looking }, { bodies }), APART), 2);
  const office = { id: "ENT-1", shown: { is: "text", text: "City Clerk" } } as unknown as Making["office"];
  const shared: Chosen = { entity: one, others: { is: "read", value: { shared: true, who: null } } };
  for (const inPlaceOf of [null, "DETR-1"]) {
    assert.equal(counted(making({ office, inPlaceOf }, { officeApart: yes(shared) }), APART), 1);
    const untold: Chosen = { entity: one, others: UNREAD };
    assert.ok(making({ office, inPlaceOf }, { officeApart: yes(untold) }).says("screen.apart.others-unread"));
  }
});

const page = (change: object, readings: Readonly<Record<string, Reading<never>>> = {}, memory: object = {}) =>
  drawn(matter, {
    ...{ subject: "DETR-1", memory },
    readings: {
      ...{ ...COMMON, harm: yes({ given: NO_HARM, each: [] }) },
      judged: whole({ determination: determination(change) }, namedByJudged([])),
      ...readings,
    },
  });
// canon:b2hfhj — There is one entity per person across every role and every source
test("whose duty it was is told from another office of the name on the page of what was set beside it too", () => {
  const shared: Chosen = { entity: clerk("ENT-1"), others: { is: "read", value: { shared: true, who: null } } };
  const whose = yes({ given: {}, each: [yes(shared)] });
  assert.deepEqual([counted(page({}), APART), counted(page({}, { whose }), APART)], [0, 1]);
});
const ONCE_CARRIED = "screen.matter.published-cure-carried";

// canon:nh6ewp — The published form of an obligation-against-act finding
test("as a case would publish it the office's undoing stands, and that a case says it only once carried, or why none can", () => {
  const undone = page({ curedBy: [cure(UNDONE)] });
  assert.deepEqual([counted(undone, "screen.matter.cure-undone"), counted(undone, ONCE_CARRIED)], [2, 1]);
  const over = page({ curedBy: [cure(UNDONE, { stands: false, because: "not_the_office" })] });
  assert.deepEqual([counted(over, "screen.matter.cure-undone"), counted(over, ONCE_CARRIED)], [1, 0]);
  const out = { why: "event_withdrawn", paper: null, cannotGo: null };
  const waiting = yes({
    given: { determination: determination() },
    each: [
      yes({
        given: { cases: CASES.slice(0, 1), next: null },
        each: [yes({ carried: [carried({ cure: "cure-1" }, { out })], past: [] })],
      }),
    ],
  });
  const none = page({ curedBy: [cure(UNDONE)] }, { waiting });
  assert.deepEqual(
    [counted(none, ONCE_CARRIED), counted(none, codeWord("case-checks", "event_withdrawn"))],
    [0, 2],
    "above, where it waits, and here",
  );
});

// canon:pqeqn9 — A determination may rest on findings of a held case, and says so
test("of an outcome on a finding that isn't published yet it is said which edition can state it", () => {
  const { rests } = determination();
  const key = "screen.matter.published-waits-finding";
  assert.deepEqual([page({}).says(key), page({ rests: rests.slice(0, 1) }).says(key)], [true, false]);
});

// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
test("the form for an act undone leads to the office's timeline, where who signed the document is recorded", () => {
  const open = {
    ...{ does: "cure", place: "cure harm STD-1 7.2", determination: "DETR-1", project: "PROJ-1", office: "ENT-1" },
    ...{ rule: { norm: "STD-1", portion: "7.2" }, nth: 1, by: "undone", later: null, passage: null, looking: null },
  };
  const { says, text } = page({}, {}, { open });
  assert.ok(says("screen.matter.cure-who-signed") && text.includes("/app/timeline/ENT-1"));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("of an act whose event was withdrawn nobody is offered to look again or to set out another", () => {
  const act = { ...determination().act, withdrawn: true };
  const moved = { stirred: ["event_moved"] };
  const [before, after] = [page(moved), page({ ...moved, act })].map(({ says }) => [
    says("screen.matter.replace"),
    says("screen.matter.look-again"),
    !says("screen.matter.anew-withdrawn"),
  ]);
  assert.deepEqual(
    [before, after],
    [
      [true, true, true],
      [false, false, false],
    ],
  );
});

test("a passage is taken once, however often it is chosen", () => {
  const one = { ...UNDONE.undone, shown: { is: "text", text: "the notice" } } as never;
  assert.equal(withPicked(withPicked([], one), one).length, 1);
});
