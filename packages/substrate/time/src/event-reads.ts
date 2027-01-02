// The reads of events: one event, an entity's events, an old act's event, who was sent, an entity's statements, the
// order of two events, and the timeline over a stated set, in two lanes never interleaved.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipId } from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Actor, sql } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId, Page } from "@civicsmith/substrate-entities";
import type {
  Event,
  EventId,
  EventKind,
  EventsConcerning,
  EventWindow,
  Participant,
  RelationRead,
  Sequence,
  Timeline,
  TimelineItem,
} from "../contract.ts";
import { ofAsked, standingTo } from "./apart.ts";
import { days, daysAround, instantKey, isInstantKey, order, startOf, within } from "./dates.ts";
import {
  parseEventArgs,
  parseEventForAct,
  parseEventsFor,
  parseRelationsOfEvents,
  parseSequence,
  parseStatementsOf,
  parseTimeline,
} from "./declare.ts";
import {
  attestationSeen,
  concernsSeen,
  dayToOrder,
  entityHeld,
  eventIdOf,
  eventSeen,
  eventsWithin,
  eventView,
  givesNoDate,
  isEventKind,
  linkedEvents,
  mayLieIn,
  placeOf,
  relationAttestationOf,
  type Stretch,
  seenStanding,
  standing,
} from "./events.ts";
import { asTold } from "./ids-seen.ts";
import { accept, refuse } from "./outcome.ts";
import { relationOf } from "./relations.ts";
import { atRemoved, listRemoved, oneEach, sentRemoved } from "./removed.ts";
import { idText, json, text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ALIAS, ATTESTATION, DATED_FACT, EVENT, IN_TEXT, RELATION, STALE } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most items one page, lane or set holds. */
export const PAGE_MAX = 500;

/** The most events one page of the listing holds, and how many ids it reads from storage at a time. */
const LISTED_MAX = 1000;
const LISTED_BATCH = 200;

/** A limit from outside: a whole number from 1 to the most a page holds. */
export const limitOk = (limit: number): boolean => Number.isInteger(limit) && limit >= 1 && limit <= PAGE_MAX;

/** The event an id names as the call may see it, a refusal of the contract's codes, or a defect. */
export function eventFor(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
): Outcome<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  if (typeof value !== "string") return refuse("arguments_malformed");
  const id = standingTo(state, ctx, value);
  if (id === null) return refuse("event_unknown");
  const view = eventView(state, ctx, id);
  return typeof view === "string" ? refuse(view) : accept(view);
}

/** The documents the attestations of the event an id names cite, as the call may see them, each once, in id order. */
export function eventDocumentsRun(
  state: TimeState,
  ctx: CallContext,
  id: unknown,
): Outcome<readonly DocumentId[], "arguments_malformed" | "event_unknown" | "when_stale"> {
  const event = eventFor(state, ctx, id);
  if (!event.ok) return event;
  return accept([...new Set(citesOf(state, ctx, event.value).map((one) => one.document))].sort());
}

/** The event an id names, read through its handle for the packages above. */
export function eventOfRun(
  state: TimeState,
  ctx: CallContext,
  id: unknown,
): Outcome<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  return eventFor(state, ctx, id);
}

/** Every standing event the call sees, in the order of its id's text, a page after the event named, each with its when
 *  as a list gives it; the next page's place is the last event answered, so it tells of none passed over. */
// canon:wj58gn — The export can be rendered in open standards, each item citing its record, never filling a field or rendering a home address
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventsListedRun(
  state: TimeState,
  ctx: CallContext,
  after: string | null,
  limit: number,
): Outcome<Page<Event>, "arguments_malformed" | "position_malformed"> {
  if (!Number.isInteger(limit) || limit < 1 || limit > LISTED_MAX) return refuse("arguments_malformed");
  if (after !== null && eventIdOf(after) === null) return refuse("position_malformed");
  const seen: Event[] = [];
  let cursor = after ?? "";
  for (;;) {
    const ids = state
      .rows(
        sql`SELECT id FROM ${EVENT} WHERE id > ${cursor} AND absorbed_into IS NULL ORDER BY id LIMIT ${LISTED_BATCH}`,
      )
      .map((row) => text(row.id) as EventId);
    for (const id of ids) {
      seen.push(...viewsOf(state, ctx, [id]));
      if (seen.length > limit) break;
    }
    const last = ids.at(-1);
    if (seen.length > limit || last === undefined || ids.length < LISTED_BATCH) break;
    cursor = last;
  }
  const items = seen.slice(0, limit);
  return accept({ items, next: seen.length > limit ? (items.at(-1)?.id ?? null) : null });
}

export async function readEventRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  const args = parseEventArgs(given);
  if (!args.ok) return args;
  const event = eventFor(state, ctx, args.value.event);
  return event.ok ? accept(asTold(state, ctx, event.value)) : event;
}

/** The standing relations at any of the events named, each once and in the order recorded, where the call may see both its
 *  events and the attestation it rests on. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export async function relationsOfEventsRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<readonly RelationRead[], "arguments_malformed"> {
  const args = parseRelationsOfEvents(given);
  if (!args.ok) return args;
  const { events } = args.value;
  if (events.length === 0 || events.length > PAGE_MAX) return refuse("arguments_malformed");
  const asked = JSON.stringify([...new Set(events.flatMap((id) => standingTo(state, ctx, id) ?? []))]);
  const rows = state
    .rows(
      sql`SELECT a.*, f.document AS fact_document, s.marked_at AS stale, i.in_text, f.author AS fact_author, f.method AS fact_method, r.id AS relation, r.from_event, r.to_event, r.author AS related_by, r.made_at AS related_at FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact LEFT JOIN ${STALE} s ON s.fact = a.dated_fact LEFT JOIN ${IN_TEXT} i ON i.fact = a.dated_fact WHERE r.withdrawn_at IS NULL AND (r.from_event IN (SELECT value FROM json_each(${asked})) OR r.to_event IN (SELECT value FROM json_each(${asked}))) ORDER BY r.seq`,
    )
    .filter((row) => attestationSeen(state, ctx, row));
  const ends = new Set(rows.flatMap((row) => [text(row.from_event), text(row.to_event)]));
  const seen = new Set([...ends].filter((id) => eventSeen(state, ctx, id)));
  return accept(
    rows
      .filter((row) => seen.has(text(row.from_event)) && seen.has(text(row.to_event)))
      .map((row) => ({
        ...relationOf(state, ctx, null, text(row.relation)),
        attestation: relationAttestationOf(row),
        by: text(row.related_by) as Actor,
        at: text(row.related_at) as Instant,
      })),
  );
}

/** Events as the call may see them; a list refuses no one item, so an event whose held when is stale (its governing
 *  dated fact purged, until the rebuild runs) is shown with its when derived afresh. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function viewsOf(state: TimeState, ctx: CallContext, ids: readonly EventId[]): readonly Event[] {
  return ids.flatMap((id) => {
    const view = eventView(state, ctx, id, true);
    return typeof view === "string" ? [] : [view];
  });
}

/** The key events are ordered by: those whose when has an open or unknown start, which may lie before any other; then
 *  those placed, by the earliest instant their when covers; then the undated; each by id. A read cut at its limit so
 *  answers first what a later window of days may not reach. */
const sortKey = (when: DateTime | null, id: string): string => {
  const start = startOf(when);
  return `${when === null ? "~" : start === null ? "-" : instantKey(start)}|${id}`;
};

/** A position from outside that `sortKey` can have given. */
const isPosition = (after: string): boolean => {
  const [place = "", id = ""] = after.split("|", 2);
  return id.startsWith("EVT-") && (place === "-" || place === "~" || isInstantKey(place));
};

const byKey = (a: { readonly key: string }, b: { readonly key: string }): number =>
  a.key < b.key ? -1 : a.key > b.key ? 1 : 0;

/** Events placed in time as the call may see them, each with its when (derived afresh where the held one is stale, as
 *  a list asks) and the key it is ordered by, in the order of their whens, undated last: what a list orders and pages
 *  before it reads in full only the events it answers. A key reads the zone's rules, so each is worked out once. */
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function placedInOrder(
  state: TimeState,
  ctx: CallContext,
  ids: readonly EventId[],
): readonly { readonly id: EventId; readonly when: DateTime | null; readonly key: string }[] {
  const placed = ids.flatMap((id) => {
    const place = placeOf(state, ctx, id, true);
    return typeof place === "string" ? [] : [{ id, when: place.when, key: sortKey(place.when, id) }];
  });
  return placed.sort(byKey);
}

/** The stretch in which every event `within` the days lies, whose key comes after the position where one is given: what
 *  starts no earlier ends no earlier. `null` where nothing bounds it. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function stretchOf(
  range: { readonly from: string | null; readonly to: string | null },
  after: string | null = null,
): Stretch | null {
  const anyDay = range.from === null && range.to === null;
  // After an undated event come only others.
  if (after?.startsWith("~")) return { days: null, undated: anyDay, off: false };
  const reached = after === null || !/^\d/.test(after) ? null : after.slice(0, 10);
  const from = reached !== null && (range.from === null || reached > range.from) ? reached : range.from;
  return anyDay && from === null ? null : { days: daysAround({ from, to: range.to }), undated: anyDay, off: false };
}

/** An entity's events of the kinds asked within the days asked, a page at a time, in the order of their whens: those
 *  linked to it by an attestation the call may see; only the page is read in full. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export async function eventsForRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<Event> & {
    readonly from: string | null;
    readonly to: string | null;
    readonly asOf: Instant;
    readonly removed: readonly RemovedNote[];
  },
  "arguments_malformed" | "entity_unknown" | "vocabulary_unknown" | "date_malformed" | "position_malformed"
> {
  const args = parseEventsFor(given);
  if (!args.ok) return args;
  if (!limitOk(args.value.limit)) return refuse("arguments_malformed");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const kinds = args.value.kinds;
  if (kinds !== null && !kinds.every(isEventKind)) return refuse("vocabulary_unknown");
  const range = days(args.value.from, args.value.to);
  if (range === undefined) return refuse("date_malformed");
  const after = args.value.after;
  if (after !== null && !isPosition(after)) return refuse("position_malformed");
  const zone = state.zone() ?? "UTC";
  const items = placedInOrder(state, ctx, linkedEvents(state, ctx, entity, kinds, null, stretchOf(range, after)))
    .filter((event) => within(event.when, range, zone))
    .filter((event) => after === null || event.key > after);
  const page = items.slice(0, args.value.limit);
  const last = page[page.length - 1];
  return accept({
    items: viewsOf(
      state,
      ctx,
      page.map((event) => event.id),
    ).map((event) => asTold(state, ctx, event)),
    next: items.length > page.length && last !== undefined ? last.key : null,
    from: range.from,
    to: range.to,
    asOf: state.now(),
    removed: after === null ? listRemoved(state, ctx, entity, kinds, null) : [],
  });
}

/** The events concerning an entity, read synchronously for the packages above: those it takes part in through a
 *  participant the call may see, or that are said to concern it by an attestation the call may see, of the kinds asked,
 *  each as the call may see it, in the order of their whens (undated last), the limit's first, and whether more were
 *  cut; in a window, those whose when may lie in its days, or those that give no date. Each that
 *  may lie there is placed in time, its attestations and when, so the order is exact; only the limit's first are read in
 *  full. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
export function eventsConcerningRun(
  state: TimeState,
  ctx: CallContext,
  entity: unknown,
  kinds: readonly EventKind[] | null,
  limit: number,
  window: EventWindow | null,
): Outcome<EventsConcerning, "arguments_malformed" | "date_malformed" | "entity_unknown" | "vocabulary_unknown"> {
  if (!limitOk(limit)) return refuse("arguments_malformed");
  if (kinds !== null && (!Array.isArray(kinds) || !kinds.every((kind) => typeof kind === "string")))
    return refuse("arguments_malformed");
  if (kinds !== null && !kinds.every(isEventKind)) return refuse("vocabulary_unknown");
  const held = entityHeld(state, ctx, entity);
  if (held === null) return refuse("entity_unknown");
  const undated = window !== null && "undated" in window;
  const range = undated ? days(null, null) : days(window?.from ?? null, window?.to ?? null);
  if (range === undefined) return refuse("date_malformed");
  const zone = state.zone() ?? "UTC";
  const stretch = undated ? { days: null, undated, off: true } : stretchOf(range);
  const placed = placedInOrder(state, ctx, linkedEvents(state, ctx, held, kinds, null, stretch)).filter((event) =>
    undated ? givesNoDate(state, ctx, event.id, event.when) : within(event.when, range, zone),
  );
  return accept({
    events: viewsOf(
      state,
      ctx,
      placed.slice(0, limit).map((one) => one.id),
    ),
    truncated: placed.length > limit,
  });
}

/** The standing events of the kinds asked whose when may lie in the days, whatever they are linked to, as
 *  `eventsConcerningRun` answers those of an entity. */
// canon:s4een1 — Wherever Civicsmith names a government act, it says exactly which one it is
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function eventsOfDaysRun(
  state: TimeState,
  ctx: CallContext,
  kinds: readonly EventKind[],
  window: { readonly from: string; readonly to: string },
  limit: number,
): Outcome<EventsConcerning, "arguments_malformed" | "date_malformed"> {
  if (!limitOk(limit)) return refuse("arguments_malformed");
  const range = days(window.from, window.to);
  if (range === undefined || range.from === null || range.to === null) return refuse("date_malformed");
  const lying = mayLieIn(
    state,
    state.rows(sql`SELECT id FROM ${EVENT} WHERE absorbed_into IS NULL`).map((row) => text(row.id) as EventId),
    { days: daysAround(range), undated: false, off: false },
  );
  const zone = state.zone() ?? "UTC";
  const placed = placedInOrder(state, ctx, [...lying].sort()).filter((event) => within(event.when, range, zone));
  const found: Event[] = [];
  for (const { id } of placed) {
    found.push(...viewsOf(state, ctx, [id]).filter(({ kind }) => kinds.includes(kind)));
    if (found.length > limit) break;
  }
  return accept({ events: found.slice(0, limit), truncated: found.length > limit });
}

/** The ids of every event of the kind concerning an entity as the call may see them, none cut: only the links to it are
 *  read, and no event's place in time. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export function eventIdsConcerningRun(
  state: TimeState,
  ctx: CallContext,
  entity: unknown,
  kind: EventKind,
): Outcome<readonly EventId[], "entity_unknown" | "vocabulary_unknown"> {
  if (!isEventKind(kind)) return refuse("vocabulary_unknown");
  const held = entityHeld(state, ctx, entity);
  return held === null ? refuse("entity_unknown") : accept(linkedEvents(state, ctx, held, [kind], null));
}

/** The event an old act's identifier is an alias of, or `null`, as for an event the call may not see, and for an act of one
 *  that is another event to the call than the one it was joined to (`sidesOf`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function eventForActRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly event: EventId | null }, "arguments_malformed"> {
  const args = parseEventForAct(given);
  if (!args.ok) return args;
  const [row] = state.rows(sql`SELECT event FROM ${ALIAS} WHERE act = ${args.value.act}`);
  const event = row === undefined ? null : seenStanding(state, ctx, row.event);
  const isOf = event === null || ofAsked(state, ctx, event, event)(args.value.act, "alias");
  return accept({ event: isOf ? event : null });
}

/** Who was sent, copied or present, as the attestations the call may see state it. */
// canon:2jtrhx — Who was sent or shown something is stated as "sent to", "copied" or "present", never "knew"
export async function whoWasSentRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  {
    readonly sentTo: readonly Participant[];
    readonly copied: readonly Participant[];
    readonly present: readonly Participant[];
    readonly removed?: readonly RemovedNote[];
  },
  "arguments_malformed" | "event_unknown"
> {
  const args = parseEventArgs(given);
  if (!args.ok) return args;
  if (typeof args.value.event !== "string") return refuse("arguments_malformed");
  const id = standingTo(state, ctx, args.value.event);
  const view = id === null ? "event_unknown" : eventView(state, ctx, id, true);
  if (id === null || typeof view === "string") return refuse("event_unknown");
  const of = (role: string) => view.participants.filter((part) => part.role === role);
  return accept({
    sentTo: of("recipient"),
    copied: of("copied"),
    present: of("present"),
    removed: sentRemoved(state, ctx, id),
  });
}

/** The kinds of event by which an entity states or communicates, and the roles in which it does. */
const STATED_KINDS: readonly EventKind[] = ["statement", "communication"];
const STATING_ROLES: readonly string[] = ["speaker", "sender", "author", "actor"];

/** An entity's statements and communications, in the order of their whens, within the days asked: those naming it in
 *  a stating role through an attestation the call may see. */
// canon:vehp3e — Each participant cites the attestation that states it
// canon:aat24v — How far events reach: six rungs
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export async function statementsOfRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  {
    readonly items: readonly Event[];
    readonly from: string | null;
    readonly to: string | null;
    readonly asOf: Instant;
    readonly removed: readonly RemovedNote[];
  },
  "arguments_malformed" | "entity_unknown" | "date_malformed"
> {
  const args = parseStatementsOf(given);
  if (!args.ok) return args;
  if (!limitOk(args.value.limit)) return refuse("arguments_malformed");
  const entity = entityHeld(state, ctx, args.value.entity);
  if (entity === null) return refuse("entity_unknown");
  const range = days(args.value.from, args.value.to);
  if (range === undefined) return refuse("date_malformed");
  const zone = state.zone() ?? "UTC";
  const linked = linkedEvents(state, ctx, entity, STATED_KINDS, STATING_ROLES, stretchOf(range));
  const page = placedInOrder(state, ctx, linked)
    .filter((event) => within(event.when, range, zone))
    .slice(0, args.value.limit);
  const items = viewsOf(
    state,
    ctx,
    page.map((event) => event.id),
  );
  const removed = listRemoved(state, ctx, entity, STATED_KINDS, STATING_ROLES);
  return accept({ items, from: range.from, to: range.to, asOf: state.now(), removed });
}

/** The order of two events, from their dates each time; where the dates leave it undetermined, a standing `precedes`
 *  joining the two directly answers it as cited, two that disagree answering undetermined. */
// canon:89d5wc — Sequence is never stored; it is computed from the events' dates each time
// canon:25jh66 — Comparison is three-valued: before, after or undetermined
// canon:tfvt4k — Where dates leave a pair undetermined, a standing "precedes" joining the two directly answers the order as cited
// canon:rbda4a — "Precedes" is a cited order a member records only where the dates leave the order undetermined
export async function sequenceRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<Sequence, "arguments_malformed" | "event_unknown" | "when_stale"> {
  const args = parseSequence(given);
  if (!args.ok) return args;
  const a = eventFor(state, ctx, args.value.a);
  if (!a.ok) return a;
  const b = eventFor(state, ctx, args.value.b);
  if (!b.ok) return b;
  // Each when as the call may see it: a day only an attestation it may not see gives orders nothing, nor does one that its
  // words were found not to give, or on which the event didn't take place.
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const dated = order(dayToOrder(state, ctx, a.value.id), dayToOrder(state, ctx, b.value.id));
  // Each "precedes" by what the call may see of the attestation it rests on, as every relation is read.
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const cited = state
    .rows(
      sql`SELECT r.id, r.from_event, a.form, a.passage, f.document AS fact_document, a.made_at, a.withdrawn_at FROM ${RELATION} r JOIN ${ATTESTATION} a ON a.id = r.attestation LEFT JOIN ${DATED_FACT} f ON f.id = a.dated_fact WHERE r.kind = 'precedes' AND r.withdrawn_at IS NULL AND ((r.from_event = ${a.value.id} AND r.to_event = ${b.value.id}) OR (r.from_event = ${b.value.id} AND r.to_event = ${a.value.id})) ORDER BY r.seq`,
    )
    .filter((row) => attestationSeen(state, ctx, row))
    .map((row) => ({
      relation: text(row.id) as RelationshipId,
      says: row.from_event === a.value.id ? ("before" as const) : ("after" as const),
    }));
  const first = cited[0];
  if (dated !== "undetermined")
    return accept({
      order: dated,
      by: "dates",
      precedes: first === undefined ? null : { relation: first.relation, agrees: first.says === dated },
    });
  if (first === undefined) return accept({ order: "undetermined", by: null, precedes: null });
  if (cited.some((one) => one.says !== first.says))
    return accept({ order: "undetermined", by: null, precedes: { relation: first.relation, agrees: null } });
  return accept({ order: first.says, by: "precedes", precedes: { relation: first.relation, agrees: null } });
}

/** The passages an event's attestations the call may see cite: each dated fact's own and the one stating the
 *  happening. */
export function citesOf(state: TimeState, ctx: CallContext, event: Event): readonly CitedPassage[] {
  const out: CitedPassage[] = [];
  for (const attestation of event.attestations) {
    if (!("datedFact" in attestation.by)) continue;
    const [fact] = state.rows(sql`SELECT passage FROM ${DATED_FACT} WHERE id = ${attestation.by.datedFact}`);
    if (fact !== undefined) out.push(json<CitedPassage>(fact.passage));
    if (attestation.by.passage !== null) out.push(attestation.by.passage);
  }
  return out.filter((one) => state.sees(ctx, one.document));
}

/** The events a timeline over one id reads: an event, the events within it and those said to concern it, each link
 *  by an attestation the call may see, and, where the call doesn't see that event, by the very id that the link names; an entity's events, linked to it by an attestation the call may see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function eventsOver(state: TimeState, ctx: CallContext, id: string): readonly EventId[] {
  const event = standingTo(state, ctx, id);
  if (event !== null) {
    const linked = linkedEvents(state, ctx, event, null, null);
    if (eventSeen(state, ctx, event)) return [event, ...eventsWithin(state, ctx, event), ...linked];
    // canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
    return linked.filter((one) => concernsSeen(state, ctx, one).includes(id));
  }
  return entityHeld(state, ctx, id) === null ? [] : linkedEvents(state, ctx, id, null, null);
}

/** Orders a lane's items, placed ones by their whens, then undated ones last, and keeps the limit's first. */
function laneOf(items: readonly TimelineItem[], limit: number): readonly TimelineItem[] {
  const keyed = items.map((item) => ({ item, key: sortKey((item.when as DateTime | null) ?? null, item.id) }));
  keyed.sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
  return keyed.slice(0, limit).map((x) => x.item);
}

/** The timeline over a stated set: the events the set reads in "what they did", with every registered source's items
 *  in their lanes, the sources that refused named and what the call is told went of either; placed items within the days asked, undated ones placed
 *  nowhere, last. */
// canon:brye5m — A timeline is read over a stated set; bands are shown as bands, and an undated item as "placed nowhere"
// canon:v6yft8 — The two lanes are never interleaved as one
// canon:xcmqr9 — The team's own acts and the record's own acts are not events, and are read beside world events in the "what we did" lane
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export async function timelineRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<Timeline, "arguments_malformed" | "date_malformed"> {
  const args = parseTimeline(given);
  if (!args.ok) return args;
  if (!limitOk(args.value.limit) || args.value.over.length > PAGE_MAX) return refuse("arguments_malformed");
  const over = args.value.over.map(idText);
  if (over.some((id) => id === null)) return refuse("arguments_malformed");
  const range = days(args.value.from, args.value.to);
  if (range === undefined) return refuse("date_malformed");
  const zone = state.zone() ?? "UTC";
  const stretch = stretchOf(range);
  const read = [...new Set((over as string[]).flatMap((id) => eventsOver(state, ctx, id)))].sort() as EventId[];
  // An undated item is shown whatever the days.
  const inside = stretch === null ? null : mayLieIn(state, read, { ...stretch, undated: true });
  const ids = read.filter((id) => inside === null || inside.has(id));
  const inRange = (when: DateTime | null) => when === null || within(when, range, zone);
  const events: TimelineItem[] = viewsOf(state, ctx, ids)
    .filter((event) => inRange(event.when))
    .map((event) => ({
      id: event.id as Id<string>,
      lane: "what_they_did",
      kind: event.kind,
      when: event.when,
      cites: citesOf(state, ctx, event),
      concerns: event.concerns,
      source: "time",
    }));
  const theirs: TimelineItem[] = [...events];
  const ours: TimelineItem[] = [];
  const refused: { source: string; code: ForeignCode }[] = [];
  const isRead = (id: string) => standing(state, id) !== null || entityHeld(state, ctx, id) !== null;
  const removed = (over as string[]).filter(isRead).flatMap((id) => atRemoved(state, ctx, id));
  for (const [name, source] of state.slots.sources) {
    const ask = { over: over as Id<string>[], from: range.from, to: range.to };
    const answered = source(ctx, ask);
    if (!answered.ok) {
      refused.push({ source: name, code: answered.code });
      continue;
    }
    removed.push(...(source.removed?.(ctx, ask) ?? []));
    for (const item of answered.value) {
      if (!inRange((item.when as DateTime | null) ?? null)) continue;
      (item.lane === "what_we_did" ? ours : theirs).push(item);
    }
  }
  return accept({
    over: over as Id<string>[],
    from: range.from,
    to: range.to,
    asOf: state.now(),
    whatTheyDid: laneOf(theirs, args.value.limit),
    whatWeDid: laneOf(ours, args.value.limit),
    refused,
    removed: oneEach(removed),
  });
}
