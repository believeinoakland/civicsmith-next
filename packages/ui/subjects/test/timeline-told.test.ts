// What the Timeline says at a link by which one event authorizes another of which is the earlier; of those whom one event
// names, each told from another of the name, and whether the words cited have a name of whoever took part; and of what is
// recorded already from the document that an event is to be recorded from. Drawn from given answers.
import assert from "node:assert/strict";
import { test } from "node:test";
import type { UnitShown } from "@civicsmith/intake-text";
import type { FindItem } from "@civicsmith/kernel-dimension";
import type { SearchAnswer } from "@civicsmith/slice-find";
import type { Entity } from "@civicsmith/substrate-entities";
import type {
  Attestation,
  Event,
  EventPutRight,
  Participant,
  RelationRead,
  Timeline,
  TimelineItem,
} from "@civicsmith/substrate-time";
import type { Reading } from "@civicsmith/ui-shell";
import type { Source } from "../src/choosing.ts";
import { OPS } from "../src/ops.ts";
import type { Names } from "../src/parts.ts";
import { timeline } from "../src/timeline.ts";
import { orderTold } from "../src/timeline-links.ts";
import { hasAName, type Told } from "../src/timeline-named.ts";
import type { Memory } from "../src/timeline-page.ts";
import { asksOf, shown } from "./shown.ts";

const yes = <T>(value: T): Reading<T> => ({ is: "read", value });
const UNREAD: Reading<never> = { is: "unreached" };
const AT = "2026-12-30T10:00:00.000Z" as RelationRead["at"];
const ANN = "ann" as RelationRead["by"];
const passageAt = (page: number) =>
  ({ document: "INFO-1", extent: { kind: "pdf-page", page, ref: `page ${page + 1}` } }) as Source["passage"];
const PASSAGE = passageAt(6);
const WORD: Attestation = {
  ...{ id: "ATT-1" as Attestation["id"], by: { testimony: { author: ANN, basis: "I was there." } } },
  ...{ directness: "direct", grade: { scale: "testimony", letter: "D", author: ANN }, governs: true },
};
const cited = (id: string, passage: Source["passage"] | null, inText: boolean | null = true): Attestation => ({
  ...{ id: id as Attestation["id"], directness: "direct", grade: { scale: "capture", letter: "B" }, inText },
  ...{ by: { datedFact: "DTF-1" as Extract<Attestation["by"], { datedFact: unknown }>["datedFact"], passage } },
  governs: id === "ATT-1",
});
const on = (value: string, precision: "day" | "edtf" = "day"): Event["when"] => ({ value, precision, zone: "UTC" });
const event = (id: string, kind: Event["kind"], over: Partial<Event> = {}): Event => ({
  ...{ id: id as Event["id"], kind, kindBy: null, status: "scheduled", statusBy: null, putOff: false },
  ...{ when: on("2026-09-01"), where: null, participants: [], concerns: [], within: null, attestations: [WORD] },
  ...{ aliases: [], removed: [], participantsRemoved: [] },
  ...over,
});
const signer = (entity: string, attestation = "ATT-1"): Participant => ({
  ...{ id: `PAR-${entity}` as Participant["id"], entity: entity as Participant["entity"], role: "signatory" },
  ...{ attestation: attestation as Participant["attestation"], vote: null },
});
const namesWith = (...events: readonly Event[]): Names => ({
  entity: (id) => ({ label: `Name of ${id}`, kind: "person" }),
  document: () => "unseen",
  event: (id) => events.find((one) => one.id === id) ?? "unseen",
});
const named = <T>(given: T, beside?: readonly Reading<Told>[], ...events: readonly Event[]) =>
  yes({ given, names: namesWith(...events), ...(beside !== undefined && { beside }) });
const item = ({ id, kind, when, concerns }: Event): TimelineItem => ({
  ...{ id, lane: "what_they_did", kind, when, cites: [], concerns, source: "time" },
});
const line = (...whatTheyDid: readonly TimelineItem[]): Timeline => ({
  ...{ over: [], from: null, to: null, asOf: AT, whatTheyDid, whatWeDid: [], refused: [], removed: [] },
});
const about = (...items: readonly Event[]) => named({ items, more: false, next: null });

// ---- the order at a link ----

const linked = (kind: RelationRead["kind"]): RelationRead => ({
  ...{ id: "REL-1" as RelationRead["id"], kind, from: "EVT-1" as Event["id"], to: "EVT-2" as Event["id"] },
  ...{ assertion: WORD.grade, ends: { from: WORD.grade, to: WORD.grade, weaker: WORD.grade } },
  ...{ attestation: { ...WORD, governs: false }, by: ANN, at: AT },
});
const [VOTED, SIGNED] = [on("2026-09-14"), on("2026-09-01")];
type Two = readonly [vote: Partial<Event>, signing: Partial<Event>];
const two = ([vote, signing]: Two) =>
  [event("EVT-1", "vote", { when: VOTED, ...vote }), event("EVT-2", "signing", { when: SIGNED, ...signing })] as const;
const ORDER = ["timeline.authorizes-earlier", "timeline.authorized-earlier", "timeline.authorizes-open"];
/** What the signing's own page says of the order, and whether it says that the words' day can't be told. */
const ownOrder = (given: Two, kind: RelationRead["kind"] = "authorizes") => {
  const [vote, signing] = two(given);
  const { says } = shown(timeline, signing.id, {
    line: yes({ given: line(), more: {} }),
    links: yes({ given: line(), more: { links: named([linked(kind)], undefined, vote) } }),
    own: named(signing),
    [`about-${signing.id}`]: about(signing),
  });
  return [...ORDER, "subject.day-untold"].map((key) => says(`screen.${key}`));
};
const NOTHING = [0, 0, 0, 0];
const OPEN = [0, 0, 1, 0];

// canon:tqqcs0 — The member sees the order worked out from the dates
test("at a link by which one event authorizes another the earlier is told at both ends, in like words whichever it is", () => {
  // The vote of 14 September is from, the signing of 1 September is to: `compare` says "after".
  assert.deepEqual(ownOrder([{}, {}]), [0, 1, 0, 0]);
  assert.deepEqual(ownOrder([{ when: SIGNED }, { when: VOTED }]), [1, 0, 0, 0]);
  assert.deepEqual(ownOrder([{}, {}], "answers"), NOTHING);

  const both = two([{}, {}]);
  const given = line(...both.map(item));
  const lease = shown(timeline, "ENT-1", {
    subjects: yes([{ id: "ENT-1", label: "Coliseum lease", kind: "contract" }]),
    line: yes({ given, more: {} }),
    links: yes({ given, more: { links: named([linked("authorizes")]) } }),
    "about-ENT-1": about(...both),
  });
  assert.deepEqual(
    ORDER.map((key) => lease.says(`screen.${key}`)),
    [0, 2, 0],
  );

  // Nothing but the sentence differs: no mark stands beside either.
  const told = (one: Two) => {
    const all = new Map(two(one).map((each) => [each.id as string, { event: each, names: null }]));
    return JSON.stringify(orderTold({ all, untold: "unread", notes: [] }, namesWith(), linked("authorizes")));
  };
  const turned = told([{ when: SIGNED }, { when: VOTED }]);
  assert.equal(turned.replaceAll("authorizes-earlier", "authorized-earlier"), told([{}, {}]));
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("where the dates can't settle it the order is undetermined and said so, and of one put off or canceled nothing is", () => {
  const open: readonly Two[] = [
    [{}, { when: on("2026-09", "edtf") }],
    [{ when: null }, {}],
    [{}, { attestations: [cited("ATT-1", null, false)] }],
    [{ status: null }, {}],
  ];
  for (const one of open) assert.deepEqual(ownOrder(one), OPEN, JSON.stringify(one));
  const off: readonly Two[] = [
    [{ status: "canceled" }, { when: null }],
    [{}, { status: "postponed" }],
    [{}, { status: "rescheduled", putOff: true }],
  ];
  for (const one of off) assert.deepEqual(ownOrder(one), NOTHING, JSON.stringify(one));
  assert.deepEqual(ownOrder([{ attestations: [cited("ATT-1", null, null)] }, {}]), [0, 1, 0, 1]);
});

// ---- those an event names ----

const unit = (text: string, over: Partial<UnitShown> = {}): UnitShown => ({
  ...{ unit: 1 as UnitShown["unit"], kind: "body", says: "document", place: PASSAGE.extent, text, lead: "" },
  ...{ hidden: false, level: null, cell: null, anchor: null, lineRows: null, producers: [], machineRead: false },
  ...over,
});
const words = (text: string, over: Partial<UnitShown> = {}): Reading<Told> =>
  yes({ words: { items: [unit(text, over)] } });
const chosen = (id: string, shared: boolean, label = "Tobias Fenn"): Reading<Told> => {
  const entity: Entity = {
    ...{ id: id as Entity["id"], kind: "person", label, aliases: [], identifiers: [], registered: AT, removed: [] },
  };
  return yes({ apart: { entity, others: yes({ shared, who: null }) } });
};
const ownPage = (own: Reading<unknown>, signing: Event, right?: Reading<unknown>, memory: Partial<Memory> = {}) =>
  shown(
    timeline,
    signing.id,
    { own, ...(right !== undefined && { right }), [`about-${signing.id}`]: about(signing) },
    memory,
  );

// canon:b2hfhj — There is one entity per person across every role and every source
test("one who shares a name is told apart in the row, in what was put right and under the heading, and nobody else is", () => {
  const signing = event("EVT-2", "signing", {
    participants: [signer("ENT-7")],
    concerns: ["ENT-1" as Event["concerns"][number]],
  });
  const put: EventPutRight = {
    participants: [{ was: signer("ENT-8"), now: signer("ENT-7"), by: ANN, at: AT, reason: "Another Fenn." }],
    ...{ joined: [], parted: [], recorded: [], withdrawn: null, undone: [] },
  };
  /** How often what tells one apart stands there: each says once since when they are followed. */
  const told = (concerned: boolean, signatory: boolean, before: boolean) =>
    ownPage(
      named(signing, [chosen("ENT-1", concerned), chosen("ENT-7", signatory)]),
      signing,
      named(put, [chosen("ENT-8", before), chosen("ENT-7", signatory)]),
    ).says("screen.subject.added-on");
  assert.deepEqual([told(false, false, false), told(true, false, false), told(false, false, true)], [0, 1, 1]);
  // In their own row, and as who it is now.
  assert.equal(told(false, true, false), 2);

  const SOME = "screen.timeline.named-some";
  const concerning = (count: number) => {
    const concerns = Array.from({ length: count }, (_, nth) => `ENT-${nth}` as Event["concerns"][number]);
    const one = event("EVT-2", "signing", { concerns });
    return ownPage(named(one), one).says(SOME);
  };
  assert.deepEqual([concerning(20), concerning(21)], [0, 1]);
});

// canon:8ghvb1 — Undetermined is a first-class answer
test("a name is found missing only where no word of any stands in a passage read whole, by no machine, in its script", () => {
  const has = (text: string, names: readonly string[] = ["Tobias Fenn"], over: Partial<UnitShown> = {}) =>
    hasAName({ items: [unit(text, over)] }, PASSAGE, names);
  const DATED = "14 December 2026";
  assert.equal(has(DATED), false);
  assert.equal(has("Tobias Fenn, Harbour Master"), true);
  assert.equal(has("Signed: Marsh", ["Tobias Fenn", "Toby Marsh"]), true);
  assert.deepEqual([has("H. Mueller", ["Jürgen Müller"]), has("H. Muller", ["Jürgen Müller"])], [true, true]);
  assert.equal(has("WEISS", ["Łukasz Weiß"]), true);
  assert.equal(has("Yildiz", ["Yıldız"]), true);
  // What names nobody doesn't count: what joins, a title, the form of a company.
  const OF = "Signed on the 14th of December by Mr Marsh of Marsh and Hill, Inc.";
  for (const one of ["City of Oakland", "CITY OF OAKLAND", "Mr. Tobias Fenn", "Dray and Sons, Inc.", "Ciudad de Lima"])
    assert.equal(has(OF, [one]), false, one);
  assert.equal(has("The van was sold", ["Ludwig van Beethoven"]), false);
  assert.equal(has("By Van, 14 December", ["Van Morrison"]), true);
  // A short word within a longer, a number, and a name of such words alone can't be told.
  assert.deepEqual([has("An annual plan", ["Ann Lee"]), has("Signed: Lee", ["Ann Lee"])], [null, true]);
  assert.deepEqual([has(DATED, ["Station 14"]), has(DATED, ["The Inc"])], [null, null]);
  assert.equal(has("Подписано 14 декабря"), null);
  assert.deepEqual(
    [has(DATED, undefined, { machineRead: true }), has("T. Fenn", undefined, { machineRead: true })],
    [null, true],
  );
  assert.equal(has(DATED, undefined, { place: passageAt(7).extent }), null);
  assert.deepEqual([has(DATED, ["J"]), hasAName({ items: [] }, PASSAGE, ["Tobias Fenn"])], [null, null]);
});

const [MISSING, UNTOLD] = ["screen.person.name-not-found", "screen.person.name-untold"];

// canon:5hv5q1 — Add who took part and in what role: decided, signed, voted
test("beneath whoever took part stand the words cited where none of their names is in them, or that it can't be told", () => {
  const row = (source: Attestation, ...beside: readonly Reading<Told>[]) => {
    const signing = event("EVT-2", "signing", { attestations: [source], participants: [signer("ENT-7")] });
    const { says, text } = ownPage(named(signing, [chosen("ENT-7", false), ...beside]), signing);
    return [says(MISSING), says(UNTOLD), text.includes("the words read")];
  };
  const source = cited("ATT-1", PASSAGE);
  assert.deepEqual(row(source, words("14 December, the words read")), [1, 0, true]);
  assert.deepEqual(row(source, words("Tobias Fenn, the words read")), [0, 0, false]);
  assert.deepEqual(row(source, words("14 December, the words read", { machineRead: true })), [0, 1, false]);
  assert.deepEqual(row(source, UNREAD), [0, 1, false]);
  assert.deepEqual(row(source, { is: "waiting" }), [0, 0, false]);
  const whole = { ...PASSAGE, extent: { kind: "document", ref: "document" } } as Source["passage"];
  assert.deepEqual([row(cited("ATT-1", whole)), row(cited("ATT-1", null))], Array(2).fill([0, 1, false]));
  // Somebody's own word cites none.
  assert.deepEqual(row(WORD), [0, 0, false]);
});

// canon:jszacq — Nothing is preselected, and no reason or justification is ever prefilled
test("who took part is added by a source whose words stand beside it, and a name missing there refuses nothing", () => {
  const signing = event("EVT-2", "signing", {
    attestations: [
      cited("ATT-1", PASSAGE),
      cited("ATT-2", passageAt(7)),
      { ...WORD, id: "ATT-3" as Attestation["id"] },
    ],
  });
  const beside = [words("Dated 14 December"), words("Signed: Tobias Fenn", { place: passageAt(7).extent })];
  const fenn = { id: "ENT-7" as Entity["id"], label: "Tobias Fenn", kind: "person", aliases: [] } as const;
  const form = (whom: Memory["whom"]["chosen"]) =>
    shown(
      timeline,
      signing.id,
      { own: named(signing), behind: named(signing, beside), [`about-${signing.id}`]: about(signing) },
      { form: "who", event: signing.id, role: "signatory", whom: { words: "", chosen: whom } },
    );
  const nobody = form(null);
  for (const one of ["Dated 14 December", "Signed: Tobias Fenn"]) assert.ok(nobody.text.includes(one), one);
  assert.deepEqual([nobody.says(MISSING), nobody.says(UNTOLD)], [0, 0]);
  const open = form(fenn);
  assert.deepEqual([open.says(MISSING), open.says(UNTOLD)], [1, 0]);
  const sent = (record: string | null) =>
    open.of(OPS.addParticipant)[0]?.args({
      typed: () => "",
      chosen: (name: string) => (name === "attestation-EVT-2-0" ? record : null),
    });
  assert.deepEqual(sent(null), { missing: "screen.timeline.which-source-needed" });
  assert.deepEqual(sent("ATT-1"), {
    ...{ event: "EVT-2", entity: "ENT-7", role: "signatory", attestation: "ATT-1", vote: null },
  });
});

// ---- what is recorded already from a document ----

type Lane = SearchAnswer["lanes"][number];
type Hit = Extract<Lane, { of: "records" }>["hits"][number];
const hit = (id: string, passage: Source["passage"]): Hit => {
  const found: FindItem = {
    ...{ record: id as FindItem["record"], type: "event" as FindItem["type"], shown: [], concerns: [] },
    ...{ cites: [passage], grounds: { basis: { cites: [] }, grade: null }, valid: null },
    ...{ undeterminedAt: false, undetermined: [] },
  };
  return { key: id as Hit["key"], undetermined: [], found };
};
const answer = (next: string | null, ...hits: readonly Hit[]): SearchAnswer => ({
  ...{ read: { warnings: [], sort: null }, joined: "all", allFoundNone: null, notSearched: [], unread: false },
  ...{ within: { in: "documents", documents: 1, others: 0 }, at: AT, zone: null, levels: [], tally: null },
  ...{ documents: [], observations: [], limit: 200 },
  lanes: [
    {
      ...{ lane: "time" as Lane["lane"], searched: true, order: { by: "own" }, looked: "whole", of: "records", hits },
      next: next as Extract<Lane, { searched: true }>["next"],
    },
  ],
});

// canon:7wncy1 — One event is attested by several records and kept apart from them, never one event per document
// canon:9yzbj1 — A screen that cannot tell "could not read" from "none" says "could not read"
test("before an event is recorded from a passage, those its document gave already are listed, that passage's first", () => {
  const memory: Partial<Memory> = {
    ...{ form: "event", says: "document" },
    source: { words: "", chosen: { passage: PASSAGE, document: { name: "Minutes", address: null }, excerpt: null } },
  };
  const [vote, award] = [event("EVT-5", "vote"), event("EVT-6", "award")];
  const KEYS = ["near", "near-says", "near-more", "near-unread"].map((key) => `screen.timeline.${key}`);
  const drawn = (near: Reading<unknown>) => shown(timeline, "ENT-1", { near }, memory);
  const counts = (near: Reading<unknown>) => KEYS.map(drawn(near).says);
  const all = [hit("EVT-5", passageAt(7)), hit("EVT-6", PASSAGE)];
  const some = named(answer(null, ...all), undefined, vote, award);
  const [first, second] = ["EVT-6", "EVT-5"].map((id) => drawn(some).text.indexOf(`/app/timeline/${id}`));
  assert.ok(first !== undefined && second !== undefined && first !== -1 && first < second);
  assert.deepEqual(counts(some), [1, 1, 0, 0]);
  assert.deepEqual(counts(named(answer("more", ...all), undefined, vote, award)), [1, 1, 1, 0]);
  assert.deepEqual(counts(named(answer(null))), NOTHING);
  assert.deepEqual([counts(named(answer("more"))), counts(UNREAD)], Array(2).fill([0, 0, 0, 1]));

  const asked = asksOf(timeline, "ENT-1", memory)["near"];
  assert.ok(asked?.includes('"query":"type:event"') && asked.includes('"documents":["INFO-1"]'), asked);
  assert.ok(!("near" in asksOf(timeline, "ENT-1", { ...memory, says: "word" })));
});
