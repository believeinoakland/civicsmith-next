// The timeline of what the case finds: what they did, from the events of whomever its questions are about, each by the
// document of the case that dates it; and what the team did, which is what it already published of the matter.
import { type DateTime, parseEdtf } from "@civicsmith/found-civil-time";
import type { Extent } from "@civicsmith/found-passages";
import type { Id } from "@civicsmith/kernel-grammar";
import type { CaseDocument } from "@civicsmith/slice-case-document";
import type { TimelineItem } from "@civicsmith/slice-case-facts";
import { publishedLane } from "@civicsmith/slice-docket-signing";
import { questionOf } from "@civicsmith/slice-inquiry";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import {
  datedFactOf,
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventWindow,
  eventsConcerning,
  eventsRemoved,
} from "@civicsmith/substrate-time";
import type { ChainMade } from "./chain.ts";
import { daySaid, isTime } from "./cited.ts";
import type { EventHere, Stated } from "./making.ts";
import { citeKey, type Making } from "./making.ts";
import { standsCarried } from "./quoted.ts";
import { EVENT_STANDS, EVENTS, PUT_OFF, publishedSaid } from "./said.ts";
import { eventsOut } from "./timeline-out.ts";

type Timeline = CaseDocument["timeline"];
type Placed = { readonly id: string; readonly day: string | null; readonly item: TimelineItem };
const inOrder = (a: Omit<Placed, "item">, b: Omit<Placed, "item">): number =>
  (a.day ?? "~").localeCompare(b.day ?? "~") || a.id.localeCompare(b.id);

/** The first day a date-time may lie on, `null` where its start is open or unknown. */
function firstDay({ value, precision }: DateTime): string | null {
  if (precision !== "edtf") return value.slice(0, 10);
  const band = parseEdtf(value);
  return "earliest" in band ? band.earliest : null;
}
/** Every event concerning an entity that the call may see, or `null` where they can't all be read. Those in no day are
 *  asked apart. */
function eventsOf(making: Making, entity: string): readonly Event[] | null {
  const { time } = making.state.given;
  const ask = (window: EventWindow) => eventsConcerning(time, making.ctx, entity, null, EVENTS_CONCERNING_MAX, window);
  const undated = ask({ undated: true });
  if (!undated.ok || undated.value.truncated) return null;
  const events = [...undated.value.events];
  for (let from: string | null = null; ; ) {
    const page = ask({ from, to: null });
    if (!page.ok) return null;
    events.push(...page.value.events);
    if (!page.value.truncated) return events;
    const last = page.value.events.at(-1)?.when;
    const next = last == null ? null : firstDay(last);
    // More events on one day than one answer holds can't be read past.
    if (next === null || next === from) return null;
    from = next;
  }
}

/** The document of the case by which an event is dated, first, with those that give its kind and how it stands; or `null`
 *  where no document of it gives one of these: what only something outside the case says is not told by the case, nor what
 *  a copy leaves out. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function statedBy(making: Making, { attestations, kindBy, statusBy }: Event): readonly [Stated, ...Stated[]] | null {
  const documentOf = (attestation: Event["attestations"][number] | undefined): Stated | null => {
    if (attestation === undefined || !("datedFact" in attestation.by)) return null;
    const fact = datedFactOf(making.state.given.time, making.ctx, attestation.by.datedFact);
    const one = fact === null ? null : making.stated(fact.passage.document);
    return fact === null || one === null || !standsCarried(making, one, fact.passage.extent as Extent) ? null : one;
  };
  const by = (id: typeof kindBy) => documentOf(attestations.find((one) => one.id === id));
  const [dated, kind, status] = [documentOf(attestations.find(({ governs }) => governs)), by(kindBy), by(statusBy)];
  return dated === null || kind === null || status === null ? null : [dated, kind, status];
}

/** Every place of a document of the case by which an event is held: where a paper gives its day, and where it states what
 *  happened. */
const heldAt = (making: Making, { attestations }: Event): EventHere["from"] =>
  attestations.flatMap(({ by }) => {
    const fact = "datedFact" in by ? datedFactOf(making.state.given.time, making.ctx, by.datedFact) : null;
    if (fact === null || !("datedFact" in by)) return [];
    return [fact.passage, ...(by.passage === null ? [] : [by.passage])].flatMap(({ document, extent }) => {
      const one = making.stated(document);
      return one === null ? [] : [{ document: String(document), capture: one.stated, extent: extent as Extent }];
    });
  });

/** Both lanes, each in the order of its days, what has none last; or `null` where they can't be read. What its owners left
 *  out of what they did isn't in it, and is kept beside the rest (`Making.events`). */
// canon:wg1gr8 — The timeline of the case's findings is fixed at signing, and keeps what they did apart from what we did
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
export function timelineStated(making: Making, chain: ChainMade): Timeline | null {
  const { given } = making.state;
  const about = new Set<string>();
  for (const { question } of chain.pins) {
    const read = questionOf(given.inquiries, making.ctx, question);
    if (!read.ok) return null;
    for (const subject of read.value.about) if ("entity" in subject) about.add(subject.entity);
  }
  const events = new Map<string, { readonly event: Event; readonly names: Set<string> }>();
  for (const id of about) {
    const entity = entityOf(given.entities, making.ctx, making.readAs(id));
    const concerning = eventsOf(making, id);
    if (!entity.ok || concerning === null) return null;
    // An event that a letter alone attested is gone with the passage, so what went is told of whom it concerned, though
    // the event may stand by another record: nothing beneath tells the two apart.
    making.restsOnLeft(
      { timelineOf: id as EntityId },
      eventsRemoved(given.time, making.ctx, { concerning: id as Id<string>, kind: null }, "party"),
    );
    for (const event of concerning) {
      const one = events.get(event.id) ?? { event, names: new Set() };
      events.set(event.id, one);
      // Whom the case names, it names on a recorded basis; a person is not named for having been part of something.
      if (entity.value.kind !== "person") one.names.add(entity.value.label);
    }
  }
  const out = new Set(eventsOut(making.asked).map(making.eventNow));
  const theyDid: (Placed & { readonly here: EventHere })[] = [];
  for (const { event, names } of events.values()) {
    making.restsOnLeft({ event: event.id }, event.removed);
    const said = event.status === null ? null : statedBy(making, event);
    if (event.status === null || said === null) making.rests.leftOut.events += 1;
    else {
      const when = dateGiven(event) as DateTime | null;
      const kind = EVENTS[event.kind];
      const what = [kind, ...(names.size > 0 ? [`concerning ${[...names].join(", ")}`] : [])].join(", ");
      const stands = event.putOff ? PUT_OFF : EVENT_STANDS[event.status];
      const item = { when, what: `${what}${stands}.`, source: { material: said[0].stated } };
      theyDid.push({
        id: event.id,
        day: when === null ? null : isTime(when) ? daySaid(making, when) : firstDay(when),
        item,
        here: {
          ...{ id: event.id, item, plain: `${kind}${stands}.` },
          ...{ isOut: out.has(event.id), from: heldAt(making, event), saidBy: said.map(({ stated }) => stated) },
        },
      });
    }
  }
  const weDid = publishedOf(making, [...about]);
  if (weDid === null) return null;
  const placed = (lane: "they_did" | "we_did", items: readonly Placed[]): readonly TimelineItem[] =>
    items.toSorted(inOrder).map(({ id, item }, at) => {
      const key = citeKey({ to: "timeline", occurrence: id as never });
      if (!making.places.has(key)) making.places.set(key, { to: "timeline", lane, item: at });
      return item;
    });
  making.events.push(...theyDid.toSorted(inOrder).map(({ here }) => here));
  // A sentence that cites one left out cites it no more, as it does nothing else that the case doesn't state.
  const staying = theyDid.filter(({ here }) => !here.isOut);
  return { theyDid: placed("they_did", staying), weDid: placed("we_did", weDid) };
}

/** What the team already published of this case, and of any other whose finding this one rests on, by the day alone:
 *  the hour of what the team did is told nowhere. Its steps and its other work stay inside. */
// canon:mdzrps — A published case's record of actions holds the team's outward acts only
// canon:tk2hrm — Nothing in a case with an unnamed source tells the hour their material came in
function publishedOf(making: Making, over: readonly string[]): readonly Placed[] | null {
  const { stands } = making.asked.draft;
  const own = stands.as === "new_case" ? null : stands.case;
  const cases = new Set<string>(making.rests.editions.map((edition) => edition.case));
  if (own !== null) cases.add(own);
  const ask = { over: over as never, from: null, to: null };
  const read = publishedLane(making.state.given.docketSigning)(making.ctx, ask);
  if (!read.ok) return null;
  const items: Placed[] = [];
  for (const { id, kind, when } of read.value) {
    const [of, number] = id.split("#");
    if (of === undefined || !cases.has(of)) continue;
    const day = when === null ? null : firstDay(when as DateTime);
    const what = publishedSaid(kind, number?.replace(/^\D+/, "") ?? "", of === own ? null : of);
    if (what === null) return null;
    const dated = when === null || day === null ? null : { value: day, precision: "day" as const, zone: when.zone };
    items.push({ id, day, item: { when: dated, what, source: "team_record" } });
  }
  return items;
}
