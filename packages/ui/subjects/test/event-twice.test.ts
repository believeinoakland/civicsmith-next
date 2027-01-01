// What the page of one event says of who took part in it and of what was put right: saying that somebody took no part, what
// was changed before, and the event named by an id that it had before it was joined into another. Drawn from given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { Attestation, CascadeReach, Event, EventPutRight, Participant } from "@civicsmith/substrate-time";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { timeline } from "../src/timeline.ts";
import type { Memory } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

type Put = EventPutRight["participants"][number];
const AT = "2026-12-30T10:00:00.000Z" as Put["at"];
const ANN = "ann" as Put["by"];
const word = (id: string, basis: string): Attestation => ({
  ...{ id: id as Attestation["id"], by: { testimony: { author: ANN, basis } }, directness: "direct" },
  ...{ grade: { scale: "testimony", letter: "D", author: ANN }, governs: id === "ATT-1" },
});
const part = (id: string, entity: string, role: Participant["role"], by: string, vote: string | null = null) =>
  ({
    ...{ id: id as Participant["id"], entity: entity as Participant["entity"], role },
    ...{ attestation: by as Participant["attestation"], vote: vote as Participant["vote"] },
  }) satisfies Participant;
const event = (id: string, kind: Event["kind"], participants: Event["participants"] = []): Event => ({
  ...{ id: id as Event["id"], kind, kindBy: null, status: "scheduled", statusBy: null, putOff: false },
  ...{ when: { value: "2026-09-01", precision: "day", zone: "UTC" }, where: null, participants, concerns: [] },
  ...{ within: null, attestations: [word("ATT-1", "I was there."), word("ATT-2", "I read the roll.")] },
  ...{ aliases: [], removed: [], participantsRemoved: [] },
});
// The same person signed by two sources, and was present by one of them.
const SIGNING = event("EVT-2", "signing", [
  part("PAR-1", "ENT-7", "signatory", "ATT-1"),
  part("PAR-2", "ENT-7", "signatory", "ATT-2"),
  part("PAR-3", "ENT-7", "present", "ATT-1"),
]);
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: () => "unseen",
};
const named = <T>(given: T): Reading<Named<T>> => ({ is: "read", value: { given, names: NAMES } });
const about = (one: Event) => named({ items: [one], more: false, next: null });
const putRight = (...participants: readonly Put[]) =>
  named<EventPutRight>({ participants, joined: [], parted: [], recorded: [], withdrawn: null, undone: [] });
const page = (memory: Partial<Memory> = {}, right: Reading<unknown> = putRight()) =>
  shown(timeline, SIGNING.id, { own: named(SIGNING), right, [`about-${SIGNING.id}`]: about(SIGNING) }, memory);

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("somebody is said to have taken no part in a form of its own, which tells first who will read the reason", () => {
  const closed = page();
  assert.deepEqual([closed.says("screen.timeline.who-no-part"), closed.says("screen.timeline.who-none-says")], [3, 0]);
  assert.equal(closed.of(OPS.withdrawParticipant).length, 0);
  const open = page({ form: "no-part", participant: "PAR-1" });
  assert.deepEqual([open.says("screen.timeline.who-no-part"), open.says("screen.timeline.who-none-says")], [2, 1]);
  assert.equal(open.of(OPS.correctParticipant).length, 0);
  const [withdraw, ...others] = open.of(OPS.withdrawParticipant);
  assert.deepEqual([withdraw?.args({ reason: "why" }), others.length], [{ participant: "PAR-1", reason: "why" }, 0]);
  const cascade: CascadeReach = { flagged: [], named: [], unreached: [{ fact: SIGNING.id, why: "other_scope" }] };
  withdraw?.then?.({ written: { cascade } });
  const after = open.remembered[0] ?? {};
  assert.deepEqual([after.form, after.participant, after.unmarked], ["", "", true]);
  assert.equal(page(after).says("screen.timeline.unmarked"), 1);
});

// canon:vehp3e — Each participant cites the attestation that states it
test("a second source that names the same person in the same part is told beside both, and no other part is", () => {
  assert.equal(page().says("screen.timeline.who-twice"), 2);
});

// canon:vydbpq — A participant resolved again to a different entity is corrected forward, and what depended on it is noticed
test("what was put right is told with its source, who it is now, who did it and why, and unread isn't none", () => {
  const by = { by: ANN, at: AT };
  const { says, text } = page(
    {},
    putRight(
      { ...by, was: part("PAR-4", "ENT-8", "signatory", "ATT-1"), now: null, reason: "They were in Fresno." },
      {
        ...{ ...by, was: part("PAR-5", "ENT-9", "present", "ATT-2"), reason: "Two of one name." },
        now: part("PAR-3", "ENT-7", "present", "ATT-1"),
      },
      // Its source's own later row gave another vote; that source isn't among those the event is read by.
      {
        ...{ ...by, was: part("PAR-6", "ENT-6", "voted", "ATT-9", "aye"), reason: null },
        now: part("PAR-7", "ENT-6", "voted", "ATT-9", "nay"),
      },
      { ...by, was: part("PAR-8", "ENT-5", "voted", "ATT-1"), now: null, reason: null },
    ),
  );
  const told = ["right", "right-by-source", "right-none", "right-instead", "right-by", "right-row"];
  assert.deepEqual(
    told.map((one) => says(`screen.timeline.${one}`)),
    [1, 3, 1, 2, 2, 2],
  );
  for (const one of ["They were in Fresno.", "Two of one name.", "(aye)", "(nay)", "Name of ENT-5"])
    assert.ok(text.includes(one), one);
  const of = (right: Reading<unknown>) =>
    ["screen.timeline.right", "screen.timeline.right-unread", "screen.shell.loading"].map(page({}, right).says);
  const [none, unread, waiting] = [of(putRight()), of({ is: "unreached" }), of({ is: "waiting" })];
  assert.deepEqual([none[0], none[1]], [0, 0]);
  assert.deepEqual([unread[0], unread[1]], [0, 1]);
  assert.deepEqual([waiting[0], waiting[1], (waiting[2] ?? 0) - (none[2] ?? 0)], [0, 0, 1]);
  assert.ok("right" in asksOf(timeline, SIGNING.id) && !("right" in asksOf(timeline, "ENT-1")));
  assert.ok(!("right" in asksOf(timeline, `${SIGNING.id},EVT-1`)));
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("an event named by an id that it had before is told in the heading, alone and beside another", () => {
  const told = (subject: string) => {
    const { says } = shown(timeline, subject, {
      "about-EVT-9": about(SIGNING),
      "about-EVT-1": about(event("EVT-1", "vote")),
    });
    return [says("time.signing"), says("time.vote")];
  };
  assert.deepEqual(told("EVT-9,EVT-1"), [1, 1]);
  assert.deepEqual(told("EVT-9"), [1, 0]);
});
