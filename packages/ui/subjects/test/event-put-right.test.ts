// What the Timeline says of the links between events, what stands on the page of one event alone to put right what was
// recorded of it, and the progressions that something can be followed through. Drawn from given answers.
import assert from "node:assert/strict";
import test from "node:test";
import type { DefinitionRead, Instance, ProgressionNamed } from "@civicsmith/substrate-calendar";
import type {
  Attestation,
  CascadeReach,
  Event,
  RelationRead,
  Timeline,
  TimelineItem,
} from "@civicsmith/substrate-time";
import type { Reading } from "@civicsmith/ui-shell";
import { OPS } from "../src/ops.ts";
import type { Named, Names } from "../src/parts.ts";
import { timeline } from "../src/timeline.ts";
import type { Memory } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const UNREAD: Reading<never> = { is: "unreached" };
const AT = "2026-12-30T10:00:00.000Z" as RelationRead["at"];
const ANN = "ann" as RelationRead["by"];
const WORD: Attestation = {
  ...{ id: "ATT-1" as Attestation["id"], by: { testimony: { author: ANN, basis: "I was there." } } },
  ...{ directness: "direct", grade: { scale: "testimony", letter: "D", author: ANN }, governs: true },
};
const event = (id: string, kind: Event["kind"], day: string, participants: Event["participants"] = []): Event => ({
  ...{ id: id as Event["id"], kind, kindBy: null, status: "scheduled", statusBy: null, putOff: false },
  ...{ when: { value: day, precision: "day", zone: "UTC" }, where: null, participants, concerns: [], within: null },
  ...{ attestations: [WORD], aliases: [], removed: [], participantsRemoved: [] },
});
const VOTE = event("EVT-1", "vote", "2026-09-14");
const SIGNING = event("EVT-2", "signing", "2026-09-01", [
  {
    ...{
      id: "PAR-1" as Event["participants"][number]["id"],
      entity: "ENT-7" as Event["participants"][number]["entity"],
    },
    ...{ role: "signatory", attestation: WORD.id, vote: null },
  },
]);
const NAMES: Names = {
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: (id) => (id === VOTE.id ? VOTE : "unseen"),
};
const named = <T>(given: T): Reading<Named<T>> => yes({ given, names: NAMES });
const AUTHORIZES: RelationRead = {
  ...{ id: "REL-1" as RelationRead["id"], kind: "authorizes", from: VOTE.id, to: SIGNING.id },
  ...{ assertion: WORD.grade, ends: { from: WORD.grade, to: WORD.grade, weaker: WORD.grade } },
  ...{ attestation: { ...WORD, governs: false }, by: ANN, at: AT },
};
const item = ({ id, kind, when, concerns }: Event): TimelineItem => ({
  ...{ id, lane: "what_they_did", kind, when, cites: [], concerns, source: "time" },
});
const line = (...whatTheyDid: readonly TimelineItem[]): Timeline => ({
  ...{ over: [], from: null, to: null, asOf: AT, whatTheyDid, whatWeDid: [], refused: [], removed: [] },
});
const LEASE = { id: "ENT-1", label: "Coliseum lease", kind: "contract" };

/** The page of the signing alone; and the timeline of what both events are of. */
const alone = (memory: Partial<Memory> = {}, links: Reading<unknown> = named([AUTHORIZES])) =>
  shown(
    timeline,
    SIGNING.id,
    {
      line: yes({ given: line(), more: {} }),
      links: yes({ given: line(), more: { links } }),
      own: named(SIGNING),
      [`about-${SIGNING.id}`]: named({ items: [SIGNING], more: false, next: null }),
    },
    memory,
  );
const ofLease = (readings: Parameters<typeof shown>[2] = {}, memory: Partial<Memory> = {}) => {
  const both = line(item(SIGNING), item(VOTE));
  return shown(
    timeline,
    LEASE.id,
    {
      subjects: yes([LEASE]),
      line: yes({ given: both, more: {} }),
      links: yes({ given: both, more: { links: named([AUTHORIZES]) } }),
      [`about-${LEASE.id}`]: named({ items: [SIGNING, VOTE], more: false, next: null }),
      ...readings,
    },
    memory,
  );
};
const given = (typed: Readonly<Record<string, string>>, chosen: Readonly<Record<string, string>> = {}) => ({
  typed: (name: string) => typed[name] ?? "",
  chosen: (name: string) => chosen[name] ?? null,
  reason: "why",
});

// canon:wmnd97 — The member links events: this payment was made under that resolution; this reply answers that request
test("a link is told at both its events, is withdrawn on an event's own page alone, and unread isn't none", () => {
  const both = ofLease();
  assert.deepEqual([both.says("time.authorizes"), both.says("screen.timeline.link-this")], [2, 1]);
  for (const op of [OPS.withdrawEventRelation, OPS.correctParticipant, OPS.setStatus])
    assert.equal(both.of(op).length, 0, op.name);
  const own = alone();
  assert.deepEqual([own.says("time.authorizes"), own.says("screen.timeline.link-this")], [1, 1]);
  assert.deepEqual(
    own.of(OPS.withdrawEventRelation).map(({ args }) => args({ reason: "why" })),
    [{ relation: "REL-1", reason: "why" }],
  );
  const [NONE, MISSED] = ["screen.timeline.links-none", "screen.timeline.links-unread"];
  assert.equal(alone({}, named([])).says(NONE), 1);
  const unread = alone({}, UNREAD);
  assert.deepEqual([unread.says(NONE), unread.says(MISSED)], [0, 1]);
  const [one, lease] = [asksOf(timeline, SIGNING.id), asksOf(timeline, LEASE.id)];
  assert.ok("own" in one && "links" in one && "links" in lease && !("own" in lease));
});

// canon:c8rw4e — The member corrects a wrong match going forward, with notice
test("who took part and what became of an event are put right on its page, with what could not be marked", () => {
  const open = { form: "instead", participant: "PAR-1" } as const;
  const sent = (memory: Partial<Memory>) => alone(memory).of(OPS.correctParticipant)[0]?.args(given({}));
  assert.deepEqual(sent(open), { missing: "screen.timeline.who-needed" });
  const chosen = { id: "ENT-8" as Event["participants"][number]["entity"], label: "T. Fenn", kind: "person" } as const;
  const [drawn, CASCADE] = [
    alone({ ...open, whom: { words: "fenn", chosen } }),
    { flagged: [], named: [], unreached: [{ fact: SIGNING.id, why: "other_scope" }] } satisfies CascadeReach,
  ];
  const [correct] = drawn.of(OPS.correctParticipant);
  assert.deepEqual(correct?.args(given({})), { participant: "PAR-1", entity: "ENT-8", reason: "why" });
  correct?.then?.({ written: { cascade: CASCADE } });
  const after = drawn.remembered[0] ?? {};
  assert.deepEqual([after.form, after.participant, after.unmarked], ["", "", true]);
  assert.equal(alone(after).says("screen.timeline.unmarked"), 1);
  const [became] = alone({ form: "became", says: "word" }).of(OPS.setStatus);
  const words = { "basis-0": "It was called off." };
  assert.deepEqual(became?.args(given(words)), { missing: "screen.timeline.status-needed" });
  assert.deepEqual(became?.args(given(words, { "status-0": "canceled" })), {
    ...{ event: "EVT-2", status: "canceled", attestation: { testimony: { basis: "It was called off.", date: null } } },
  });
});

const progression = (key: string, follows: readonly string[]): ProgressionNamed => ({
  ...{ key: key as ProgressionNamed["key"], name: `Steps of ${key}`, follows, version: 1 },
});
// canon:1t7tht — An instance is assembled by following one entity
test("something is offered the progressions declared for its kind that it isn't followed through yet", () => {
  const held: Instance = {
    ...{ progression: "renewal" as Instance["progression"], version: 1, entity: LEASE.id as Instance["entity"] },
    ...{ stages: [], grade: null, weakest: null, decisions: [] },
  };
  const all = [
    ...[progression("renewal", ["contract"]), progression("award", ["contract"])],
    ...[progression("any", []), progression("hiring", ["person"])],
  ];
  const flows = yes({ given: { items: [held], next: null }, more: {} });
  const { text, says } = ofLease({ flows, progressions: yes({ items: all, next: null }) });
  const leads = (key: string): number => text.split(`"/app/timeline/ENT-1/${key}"`).length - 1;
  assert.deepEqual(["renewal", "award", "any", "hiring"].map(leads), [1, 1, 1, 0]);
  assert.equal(says("screen.timeline.follow-through"), 1);
  const SOME = "screen.timeline.follow-some";
  const offers = (memory: Partial<Memory>) =>
    ofLease({ flows, progressions: yes({ items: all, next: null }) }, memory).says(SOME);
  assert.deepEqual([offers({}), offers({ turnedFlows: ["renewal ENT-1"] })], [0, 1]);
  assert.equal(ofLease({ flows, progressions: UNREAD }).says("screen.timeline.progressions-unread"), 1);
  const flow: DefinitionRead = {
    ...{ key: "award" as DefinitionRead["key"], name: "An award", follows: ["contract"], stages: [], version: 1 },
    ...{ basis: { notStated: true }, by: ANN, at: AT, removed: [] },
  };
  assert.equal(shown(timeline, "award", { flow: yes(flow) }).says("screen.timeline.follow-something"), 1);
  const looked = asksOf(timeline, "award", { whom: { words: "harbor", chosen: null }, kinds: ["contract"] });
  assert.ok(looked["whom"]?.includes('"kinds":["contract"]'), looked["whom"]);
});

// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
test("days written the wrong way round are told of and nothing is asked for them, and what else to show is looked for apart", () => {
  const turned = { from: "2026-10-01", until: "2026-01-01" };
  const asked = asksOf(timeline, LEASE.id, turned);
  assert.ok(!("line" in asked) && !("links" in asked));
  assert.equal(ofLease({}, turned).says("screen.timeline.days-turned"), 1);
  const other = asksOf(timeline, LEASE.id, { form: "who", another: { words: "harbor", chosen: null } });
  assert.ok("another" in other && !("whom" in other));
});
