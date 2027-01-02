// What the page of an event says of withdrawing it as recorded by mistake: the form, with whose word it is; what stands
// there afterward, and bringing it back; and what stands beside a rule or a duty that goes by it. From given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { Match, ObligationId } from "@civicsmith/substrate-obligations";
import type { Attestation, CascadeReach, Event, EventId, EventPutRight, Participant } from "@civicsmith/substrate-time";
import { keysIn, type Reading } from "@civicsmith/ui-shell";
import { metBy } from "../src/due-met.ts";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { timeline } from "../src/timeline.ts";
import type { Memory } from "../src/timeline-page.ts";
import { withdrawnBehind } from "../src/timeline-withdrawn.ts";
import { asksOf, shown } from "./shown.ts";

type By = EventPutRight["recorded"][number];
const AT = "2026-12-30T10:00:00.000Z" as By["at"];
const [ANN, BEN] = ["ann", "ben"] as unknown as readonly [By["by"], By["by"]];
const WORD: Attestation = {
  ...{ id: "ATT-1" as Attestation["id"], by: { testimony: { author: ANN, basis: "I was there." } } },
  ...{ directness: "direct", grade: { scale: "testimony", letter: "D", author: ANN }, governs: true },
};
const ROW: Attestation = { ...WORD, by: { sourceRow: { system: "legistar", key: "77" } } };
const SIGNER: Participant = {
  ...{ id: "PAR-1" as Participant["id"], entity: "ENT-7" as Participant["entity"], role: "signatory" },
  ...{ attestation: WORD.id, vote: null },
};
const event = (attestation: Attestation): Event => ({
  ...{ id: "EVT-2" as EventId, kind: "signing", kindBy: null, status: "scheduled", statusBy: null, putOff: false },
  ...{ when: { value: "2026-09-01", precision: "day", zone: "UTC" }, where: null, participants: [SIGNER] },
  ...{ concerns: [], within: null, attestations: [attestation], aliases: [], removed: [], participantsRemoved: [] },
});
const SIGNING = event(WORD);
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: () => "unseen",
};
const named = <T>(given: T): Reading<Named<T>> => ({ is: "read", value: { given, names: NAMES } });
const UNKNOWN: Reading<never> = { is: "refused", refusal: { code: "event_unknown" }, op: null };
const putRight = (some: Partial<EventPutRight> = {}) =>
  named<EventPutRight>({
    participants: [],
    joined: [],
    parted: [],
    recorded: [],
    withdrawn: null,
    undone: [],
    ...some,
  });
const WITHDRAWN = { by: ANN, at: AT, reason: "It never took place.", was: SIGNING };
const CASCADE: CascadeReach = { flagged: [], named: [], unreached: [{ fact: SIGNING.id, why: "other_scope" }] };

const LOST = {
  ...{ obligation: "DUT-3" as ObligationId, act: "Post the minutes", occurrence: "OCC-9" as Match["occurrence"] },
  overdue: true,
};
const page = (
  memory: Partial<Memory>,
  right: Reading<unknown>,
  own: Event = SIGNING,
  goes: Reading<readonly (typeof LOST)[]> = { is: "read", value: [] },
) =>
  shown(
    timeline,
    own.id,
    {
      own: named(own),
      right,
      goes,
      stated: { is: "read", value: [] },
      [`about-${own.id}`]: named({ items: [own], more: false, next: null }),
    },
    memory,
  );
const gone = (right: Reading<unknown>, memory: Partial<Memory> = {}) =>
  shown(timeline, SIGNING.id, { own: UNKNOWN, right, [`about-${SIGNING.id}`]: UNKNOWN }, memory);

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("the form tells whose word is withdrawn and how many, and a register's row has the way to say what became of it", () => {
  const recorded = [ANN, BEN, ANN].map((by) => ({ by, at: AT }));
  assert.equal(page({}, putRight({ recorded })).of(OPS.withdrawEvent).length, 0);
  const open = page({ form: "withdraw" }, putRight({ recorded }));
  assert.deepEqual(
    ["withdraw-says", "withdraw-whose", "withdraw-count", "withdraw-joined"].map((one) =>
      open.says(`screen.timeline.${one}`),
    ),
    [1, 1, 2, 0],
  );
  for (const one of ['"member":"ann","count":2', '"member":"ben","count":1']) assert.ok(open.text.includes(one), one);
  const [withdraw] = open.of(OPS.withdrawEvent);
  assert.deepEqual(withdraw?.args({ reason: "why" }), { event: "EVT-2", reason: "why" });
  withdraw?.then?.({ written: { cascade: CASCADE } });
  const after = open.remembered[0] ?? {};
  assert.deepEqual([after.form, after.unmarked], ["", true]);
  const row = page({ form: "withdraw" }, putRight({ recorded }), event(ROW));
  assert.deepEqual([row.of(OPS.withdrawEvent).length, row.says("screen.timeline.withdraw-register")], [0, 1]);
  assert.ok(row.text.includes('"register-became"'));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("the form lists the duties that lose what the event set off, and which are overdue, before the button comes", () => {
  const told = (goes: Reading<readonly (typeof LOST)[]>) => {
    const open = page({ form: "withdraw" }, putRight(), SIGNING, goes);
    const says = ["withdraw-duties", "withdraw-overdue", "withdraw-asks"].map((one) =>
      open.says(`screen.timeline.${one}`),
    );
    return [...says, open.of(OPS.withdrawEvent).length];
  };
  const other = { ...LOST, obligation: "DUT-4" as ObligationId, overdue: false };
  assert.deepEqual(told({ is: "read", value: [LOST, other] }), [1, 1, 1, 1]);
  assert.deepEqual(told({ is: "read", value: [other] }), [1, 0, 0, 1]);
  assert.deepEqual(told({ is: "read", value: [] }), [0, 0, 0, 1]);
  assert.deepEqual(told({ is: "waiting" }), [0, 0, 0, 0]);
  assert.deepEqual(told({ is: "unreached" }), [0, 0, 0, 1]);
  const { text } = page({ form: "withdraw" }, putRight(), SIGNING, { is: "read", value: [LOST] });
  for (const one of ["Post the minutes", "/app/due-date/DUT-3/OCC-9"]) assert.ok(text.includes(one), one);
  assert.ok(!("goes" in asksOf(timeline, SIGNING.id)));
  assert.ok("goes" in asksOf(timeline, SIGNING.id, { form: "withdraw" }));
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("a withdrawn event's page tells what it was, by whom and why, and brings it back; any other reads as absent", () => {
  const of = ({ says }: ReturnType<typeof gone>) =>
    ["absent", "withdrawn", "withdrawn-by", "right-unread"].map((one) => says(`screen.timeline.${one}`));
  const told = gone(putRight({ withdrawn: WITHDRAWN }), { unmarked: true });
  assert.deepEqual(of(told), [0, 1, 1, 0]);
  assert.deepEqual([told.says("time.signing"), told.says("screen.timeline.unmarked")], [1, 1]);
  for (const one of ["It never took place.", "Name of ENT-7"]) assert.ok(told.text.includes(one), one);
  const [back] = told.of(OPS.bringEventBack);
  assert.deepEqual(back?.args({}), { event: "EVT-2" });
  back?.then?.({ written: { event: SIGNING, cascade: { ...CASCADE, unreached: [] } } });
  assert.equal(told.remembered[0]?.unmarked, false);
  assert.deepEqual(of(gone(UNKNOWN)), [1, 0, 0, 0]);
  assert.deepEqual(of(gone({ is: "waiting" })), [0, 0, 0, 0]);
  assert.deepEqual(of(gone({ is: "unreached" })), [0, 0, 0, 1]);
  assert.ok("right" in asksOf(timeline, SIGNING.id));
});

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("where the member still sees the event, what was withdrawn of it stands under what was put right", () => {
  const some = page({}, putRight({ withdrawn: WITHDRAWN }));
  assert.deepEqual(
    ["right", "withdrawn-some", "withdrawn", "absent"].map((one) => some.says(`screen.timeline.${one}`)),
    [1, 1, 0, 0],
  );
  assert.deepEqual(some.of(OPS.bringEventBack)[0]?.args({}), { event: "EVT-2" });
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("a rule tells who withdrew an event that it goes by, and why; a duty leads to one, and doesn't call it unread", () => {
  const rule = withdrawnBehind([WITHDRAWN]);
  assert.ok(rule !== null && withdrawnBehind([]) === null);
  const [keys, text] = [keysIn(rule), JSON.stringify(rule)];
  assert.ok(keys.includes("screen.standard.withdrawn-event") && keys.includes("screen.timeline.withdrawn-by"));
  assert.ok(text.includes("It never took place.") && text.includes("/app/timeline/EVT-2"));
  const match: Match = {
    ...{ occurrence: "OCC-1" as Match["occurrence"], version: 1, event: SIGNING.id, exception: null, payment: null },
    ...{ reason: "The minutes say so.", by: "ana" as Match["by"], at: "2026-02-10T16:00:00Z" as Match["at"] },
  };
  const duty = { state: "undetermined", reason: "match_unsure", met: null, match, evidence: [] } as const;
  const said = (matched: Reading<Event>) => {
    const all: readonly string[] = keysIn(metBy({ ...duty, matched }) ?? assert.fail("nothing"));
    return ["screen.explore.an-event", "screen.subject.name-unread"].map((one) => all.includes(one));
  };
  assert.deepEqual(said(UNKNOWN), [true, false]);
  assert.deepEqual(said({ is: "unreached" }), [false, true]);
});
