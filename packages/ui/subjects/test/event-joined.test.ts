// One event recorded twice, on the page of one of them: joining another into it, the row of one joined in with what it
// came with, parting the two, and what is told of that afterward. Drawn from given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type {
  Attestation,
  CascadeReach,
  Event,
  EventPutRight,
  Participant,
  RelationRead,
  Timeline,
} from "@civicsmith/substrate-time";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { timeline } from "../src/timeline.ts";
import type { Memory } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

type Joined = EventPutRight["joined"][number];
const AT = "2026-12-30T10:00:00.000Z" as Joined["at"];
const ANN = "ann" as Joined["by"];
const word = (id: string, basis: string): Attestation => ({
  ...{ id: id as Attestation["id"], by: { testimony: { author: ANN, basis } }, directness: "direct" },
  ...{ grade: { scale: "testimony", letter: "D", author: ANN }, governs: id === "ATT-1" },
});
const signer = (id: string, entity: string, by: string): Participant => ({
  ...{ id: id as Participant["id"], entity: entity as Participant["entity"], role: "signatory" },
  ...{ attestation: by as Participant["attestation"], vote: null },
});
const event = (id: string, kind: Event["kind"], over: Partial<Event> = {}): Event => ({
  ...{ id: id as Event["id"], kind, kindBy: null, status: "scheduled", statusBy: null, putOff: false },
  ...{ when: { value: "2026-09-01", precision: "day", zone: "UTC" }, where: null, participants: [], concerns: [] },
  ...{ within: null, attestations: [word("ATT-1", "I was there.")], aliases: [], removed: [], participantsRemoved: [] },
  ...over,
});
const SIGNING = event("EVT-2", "signing", {
  attestations: [word("ATT-1", "I was there."), word("ATT-2", "I read the roll."), word("ATT-3", "I heard it.")],
  participants: [signer("PAR-1", "ENT-7", "ATT-1"), signer("PAR-2", "ENT-8", "ATT-2")],
});
const [VOTE, AWARD] = [event("EVT-5", "vote"), event("EVT-6", "award")];
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: (id) => (id === VOTE.id ? VOTE : "unseen"),
};
const named = <T>(given: T): Reading<Named<T>> => ({ is: "read", value: { given, names: NAMES } });
const LINK: RelationRead = {
  ...{ id: "REL-1" as RelationRead["id"], kind: "authorizes", from: VOTE.id, to: SIGNING.id },
  ...{ attestation: word("ATT-9", "It says so."), by: ANN, at: AT },
  ...{ assertion: word("ATT-9", "").grade },
  ends: { from: word("ATT-9", "").grade, to: word("ATT-9", "").grade, weaker: word("ATT-9", "").grade },
};
const LINE: Timeline = {
  ...{ over: [], from: null, to: null, asOf: AT, whatTheyDid: [], whatWeDid: [], refused: [], removed: [] },
};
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
const CASCADE: CascadeReach = { flagged: [], named: [], unreached: [{ fact: SIGNING.id, why: "other_scope" }] };
const page = (memory: Partial<Memory> = {}, more: Readonly<Record<string, Reading<unknown>>> = {}) =>
  shown(
    timeline,
    SIGNING.id,
    {
      own: named(SIGNING),
      right: putRight(),
      links: { is: "read", value: { given: LINE, more: { links: named([LINK]) } } },
      [`about-${SIGNING.id}`]: named({ items: [SIGNING], more: false, next: null }),
      ...more,
    },
    memory,
  );
const whom = { words: "", chosen: { id: "ENT-7", label: "Jo Park", kind: "person" } } as unknown as Memory["whom"];

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("another event is joined into the page's own, once whom it concerned and then it itself were chosen", () => {
  assert.equal(page().of(OPS.mergeEvents).length, 0);
  const given = (chosen: string | null, asked: string[] = []) => ({
    chosen: (name: string) => {
      asked.push(name);
      return chosen;
    },
    reason: "why",
  });
  const nobody = page({ form: "same" });
  assert.deepEqual([nobody.says("screen.timeline.same-says"), nobody.says("screen.timeline.same-which")], [1, 0]);
  const MISSING = { missing: "screen.timeline.same-needed" };
  assert.deepEqual(nobody.of(OPS.mergeEvents)[0]?.args(given("EVT-5")), MISSING);

  const happened = named({ items: [SIGNING, VOTE, AWARD], next: "EVT-6", removed: [] });
  const open = page({ form: "same", whom }, { happened });
  for (const one of ['"value":"EVT-5"', '"value":"EVT-6"']) assert.ok(open.text.includes(one), one);
  assert.ok(!open.text.includes('"value":"EVT-2"'), "the page's own isn't offered");
  const [join, ...others] = open.of(OPS.mergeEvents);
  const asked: string[] = [];
  assert.deepEqual(join?.args(given("EVT-5", asked)), { keep: "EVT-2", absorb: "EVT-5", reason: "why" });
  assert.deepEqual([join?.args(given(null)), others.length], [MISSING, 0]);
  page({ form: "same", whom, turnedSame: ["EVT-6"] }, { happened })
    .of(OPS.mergeEvents)[0]
    ?.args(given(null, asked));
  assert.equal(new Set(asked).size, 2, "one chosen on a page isn't the one sent from the next");
  join?.then?.({ written: { event: SIGNING, cascade: CASCADE } });
  const after = open.remembered[0] ?? {};
  assert.deepEqual([after.form, after.turnedSame, after.unmarked], ["", [], true]);

  const only = page({ form: "same", whom }, { happened: named({ items: [SIGNING], next: null, removed: [] }) });
  assert.deepEqual([only.says("screen.timeline.same-none"), only.says("screen.timeline.same-which")], [1, 0]);
  const asks = (memory: Partial<Memory>) => "happened" in asksOf(timeline, SIGNING.id, memory);
  assert.deepEqual([asks({ form: "same", whom }), asks({ form: "same" }), asks({ whom })], [true, false, false]);
});

const JOINED: Joined = {
  ...{ event: VOTE.id, by: ANN, at: AT, reason: "One signing, two notes." },
  attestations: [word("ATT-2", "").id],
  since: { attestations: [word("ATT-3", "").id, word("ATT-4", "").id], relations: [LINK.id] },
};

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("one joined in is told with what it came with, and is parted with what was added since and is ticked", () => {
  const right = putRight({ joined: [JOINED] });
  const closed = page({}, { right });
  assert.deepEqual(
    ["joined-title", "joined-by", "apart", "apart-says"].map((one) => closed.says(`screen.timeline.${one}`)),
    [1, 1, 1, 0],
  );
  assert.ok(closed.text.includes("One signing, two notes."));
  assert.equal(closed.of(OPS.partEvents).length, 0);
  const open = page({ form: "apart", event: VOTE.id }, { right });
  assert.deepEqual([open.says("screen.timeline.apart-says"), open.says("screen.timeline.apart-unread")], [1, 1]);
  for (const one of ['"value":"ATT-3"', '"value":"ATT-4"', '"value":"REL-1"']) assert.ok(open.text.includes(one), one);
  const [part, ...others] = open.of(OPS.partEvents);
  const ticked = () => ["ATT-3"];
  assert.deepEqual(part?.args({ ticked, reason: "why" }), { event: "EVT-5", theirs: ["ATT-3"], reason: "why" });
  assert.equal(others.length, 0);
  // Of the one parted the member may see nothing any more.
  part?.then?.({ written: { kept: SIGNING, parted: null, cascade: CASCADE } });
  const after = open.remembered[0] ?? {};
  assert.deepEqual([after.form, after.event, after.unmarked], ["", "", true]);

  // Its sources were withdrawn since, and nothing was added.
  const bare = { ...JOINED, attestations: [], since: { attestations: [], relations: [] } };
  const none = page({ form: "apart", event: VOTE.id }, { right: putRight({ joined: [bare] }) });
  assert.deepEqual([none.says("screen.timeline.joined-by"), none.says("screen.timeline.apart-since")], [1, 0]);
  const untouched = { ticked: () => assert.fail("nothing is there to tick"), reason: "why" };
  assert.deepEqual(none.of(OPS.partEvents)[0]?.args(untouched), { event: "EVT-5", theirs: [], reason: "why" });
});

// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
test("the event it was parted from is told where it was put right; and who is told of none sees no word of any", () => {
  const by = { by: ANN, at: AT, reason: "They are two after all." };
  const right = putRight({ parted: [VOTE, AWARD].map(({ id }) => ({ ...by, event: id })) });
  // With no link, so that the vote is named by the parting alone.
  const links: Reading<unknown> = { is: "read", value: { given: LINE, more: { links: named([]) } } };
  const { says, text } = page({}, { right, links });
  assert.deepEqual(
    ["screen.timeline.right", "screen.timeline.parted-by", "time.vote", "screen.explore.an-event"].map(says),
    [1, 2, 1, 1],
  );
  for (const one of ["They are two after all.", "/app/timeline/EVT-5", "/app/timeline/EVT-6"])
    assert.ok(text.includes(one), one);
  const untold = page();
  for (const one of ["right", "joined-title", "joined-by", "parted-by", "apart"])
    assert.equal(untold.says(`screen.timeline.${one}`), 0, one);
});

// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
test("in the form that records an event, one that was joined into another is named by its old id too", () => {
  const { says } = shown(
    timeline,
    "EVT-9,EVT-5",
    {
      "about-EVT-9": named({ items: [SIGNING], more: false, next: null }),
      "about-EVT-5": named({ items: [VOTE], more: false, next: null }),
    },
    { form: "event" },
  );
  assert.equal(says("screen.subject.no-name"), 0);
});
