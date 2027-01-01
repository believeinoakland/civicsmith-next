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
  eventDetails,
  eventListed,
  eventsConcerning,
  eventsRemoved,
} from "@civicsmith/substrate-time";
import type { ChainMade } from "./chain.ts";
import { daySaid, isTime } from "./cited.ts";
import { isAnother } from "./event-apart.ts";
import type { EventHere, Stated } from "./making.ts";
import { citeKey, type Making } from "./making.ts";
import { standsCarried } from "./quoted.ts";
import { EVENT_STANDS, EVENTS, PUT_OFF, publishedSaid } from "./said.ts";
import { ownSightOfRules } from "./seen.ts";
import { eventsOutHere } from "./timeline-out.ts";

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

/** The documents of the case by which an event is told: that by which it is dated, first, with each that gives its kind, how
 *  it stands, and that it concerns whom the case tells it of (`about`); and those of whom one of these tells it. `null`
 *  where no document of the case gives one of these, or the day was found not to be in its words: what only something
 *  outside the case says is not told by the case, nor what a copy leaves out. */
// canon:vby91z — Other material crosses only as evidence a finding of a signed case rests on
function statedBy(
  making: Making,
  event: Event,
  about: ReadonlySet<string>,
): { readonly said: readonly [Stated, ...Stated[]]; readonly of: ReadonlySet<string> } | null {
  const { time } = making.state.given;
  const standing = ({ document, extent }: { readonly document: string; readonly extent: unknown }): Stated | null => {
    const one = making.stated(document);
    return one === null || !standsCarried(making, one, extent as Extent) ? null : one;
  };
  type By = Event["attestations"][number]["by"];
  const dating = (by: By | undefined): Stated | null => {
    const fact = by === undefined || !("datedFact" in by) ? null : datedFactOf(time, making.ctx, by.datedFact);
    // A day that the passage was found not to give is no paper's, and a published case never tells it as one's.
    return fact === null || fact.inText === false ? null : standing(fact.passage);
  };
  // What happened may be stated by another document than the one that gives the day.
  const stating = (id: string | null): readonly Stated[] | null => {
    const by = event.attestations.find((one) => one.id === id)?.by;
    const day = dating(by);
    const one = by !== undefined && "datedFact" in by && by.passage !== null ? standing(by.passage) : day;
    return day === null || one === null ? null : [day, one];
  };
  const [dated, kind, status] = [
    dating(event.attestations.find(({ governs }) => governs)?.by),
    stating(event.kindBy),
    stating(event.statusBy),
  ];
  const concerns = eventDetails(time, making.ctx, event.id)?.concerns ?? [];
  const links = [...about].flatMap((entity) => {
    const ids = [
      ...event.participants.flatMap((one) => (one.entity === entity ? [one.attestation] : [])),
      ...concerns.flatMap(({ what, by }) => (what === entity ? by : [])),
    ];
    // Several may say so: one that somebody looked through serves a copy for review too.
    const by = ids.map(stating).filter((all) => all !== null);
    const its = by.find((all) => all.every(({ travels }) => travels.as !== "unchecked")) ?? by[0];
    return its === undefined ? [] : [{ entity, its }];
  });
  if (dated === null || kind === null || status === null || links.length === 0) return null;
  const said = [...kind, ...status, ...links.flatMap(({ its }) => its)];
  return { said: [dated, ...said], of: new Set(links.map(({ entity }) => entity)) };
}

type Told = {
  readonly event: Event;
  readonly isOwn: boolean;
  readonly status: NonNullable<Event["status"]>;
  readonly told: NonNullable<ReturnType<typeof statedBy>>;
};
/** An event as the documents of the case tell it: as the call has it, a document that is limited to other projects and that
 *  the case carries included; or, where something outside the case gives its day or how it stands to the call, as the
 *  project's own papers have it, as every owner does who may not see that. What tells it otherwise is said besides
 *  (`rule-apart.ts`). `null` where neither is told by documents of the case. */
// canon:w6sevv — A conflict with a hidden project that remains at publication is stated and highlighted, never naming it
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function toldAs(making: Making, event: Event, about: ReadonlySet<string>): Told | null {
  const { state, project } = making;
  const own = eventListed(state.given.time, ownSightOfRules(state, project), event.id);
  const as = (one: Event | null): Told | null => {
    const told = one === null || one.status === null ? null : statedBy(making, one, about);
    if (one === null || one.status === null || told === null) return null;
    return { event: one, isOwn: own !== null && !isAnother(state, own, one), status: one.status, told };
  };
  return as(event) ?? as(own);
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
  const asked: { readonly finding: string; readonly about: ReadonlySet<string> }[] = [];
  for (const { question, role } of chain.pins) {
    const read = questionOf(given.inquiries, making.ctx, question);
    if (!read.ok) return null;
    const its = read.value.about.flatMap((subject) => ("entity" in subject ? [String(subject.entity)] : []));
    for (const one of its) about.add(one);
    if (role !== null) asked.push({ finding: question, about: new Set(its) });
  }
  const events = new Map<string, { readonly event: Event; readonly about: Map<string, string | null> }>();
  for (const id of about) {
    const held = entityOf(given.entities, making.ctx, id);
    const entity = entityOf(given.entities, making.ctx, making.readAs(id));
    const concerning = eventsOf(making, id);
    if (!held.ok || !entity.ok || concerning === null) return null;
    // An event that a letter alone attested is gone with the passage, so what went is told of whom it concerned, though
    // the event may stand by another record: nothing beneath tells the two apart.
    making.restsOnLeft(
      { timelineOf: id as EntityId },
      eventsRemoved(given.time, making.ctx, { concerning: id as Id<string>, kind: null }, "party"),
    );
    for (const event of concerning) {
      const one = events.get(event.id) ?? { event, about: new Map() };
      events.set(event.id, one);
      // Whom the case names, it names on a recorded basis; a person is not named for having been part of something.
      one.about.set(held.value.id, entity.value.kind === "person" ? null : entity.value.label);
    }
  }
  const out = new Set(eventsOutHere(making).map(making.eventNow));
  const theyDid: (Placed & { readonly here: EventHere })[] = [];
  for (const { event: read, about } of events.values()) {
    making.restsOnLeft({ event: read.id }, read.removed);
    const its = toldAs(making, read, new Set(about.keys()));
    if (its === null) making.rests.leftOut.events += 1;
    else {
      const { event, isOwn, status, told } = its;
      const when = dateGiven(event) as DateTime | null;
      const kind = EVENTS[event.kind];
      const { said, of } = told;
      const names = new Set([...about].flatMap(([id, label]) => (label === null || !of.has(id) ? [] : [label])));
      const what = [kind, ...(names.size > 0 ? [`concerning ${[...names].join(", ")}`] : [])].join(", ");
      const stands = event.putOff ? PUT_OFF : EVENT_STANDS[status];
      const item = { when, what: `${what}${stands}.`, source: { material: said[0].stated } };
      theyDid.push({
        id: event.id,
        day: when === null ? null : isTime(when) ? daySaid(making, when) : firstDay(when),
        item,
        here: {
          ...{ id: event.id, item, plain: `${kind}${stands}.` },
          finding: asked.find((one) => [...about.keys()].some((id) => one.about.has(id)))?.finding ?? null,
          ...{ isOwn, isOut: out.has(event.id), from: heldAt(making, event), saidBy: said.map(({ stated }) => stated) },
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
