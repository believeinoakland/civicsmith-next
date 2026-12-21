// The reads of events: one event, an entity's events, an old act's event, who was sent, an entity's statements, the
// order of two events, and the timeline over a stated set, in two lanes never interleaved.
import type { DateTime } from "@civicsmith/found-civil-time";
import type { RelationshipId } from "@civicsmith/kernel-dimension";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, ForeignCode, OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import type { CitedPassage, DocumentId, EntityId, Page } from "@civicsmith/substrate-entities";
import type {
  Event,
  EventId,
  EventKind,
  EventsConcerning,
  Participant,
  Sequence,
  Timeline,
  TimelineItem,
} from "../contract.ts";
import { days, order, startOf, within } from "./dates.ts";
import {
  parseEventArgs,
  parseEventForAct,
  parseEventsFor,
  parseSequence,
  parseStatementsOf,
  parseTimeline,
} from "./declare.ts";
import { concernsSeen, entityHeld, eventView, isEventKind, placeOf, seenStanding, standing } from "./events.ts";
import { accept, refuse } from "./outcome.ts";
import { idText, json, text } from "./shapes.ts";
import type { TimeState } from "./state.ts";
import { ALIAS, CONCERN, DATED_FACT, EVENT, PARTICIPANT, RELATION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** The most items one page, lane or set holds. */
export const PAGE_MAX = 500;

/** A limit from outside: a whole number from 1 to the most a page holds. */
export const limitOk = (limit: number): boolean => Number.isInteger(limit) && limit >= 1 && limit <= PAGE_MAX;

/** The event an id names as the call may see it, a refusal of the contract's codes, or a defect. */
export function eventFor(
  state: TimeState,
  ctx: CallContext,
  value: unknown,
): Outcome<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  if (typeof value !== "string") return refuse("arguments_malformed");
  const id = standing(state, value);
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

export async function readEventRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<Event, "arguments_malformed" | "event_unknown" | "when_stale"> {
  const args = parseEventArgs(given);
  return args.ok ? eventFor(state, ctx, args.value.event) : args;
}

/** The standing events an entity took part in (as a standing participant) or that concern it. */
function eventsOfEntity(state: TimeState, entity: string, roles: readonly string[] | null): readonly EventId[] {
  const parts = state
    .rows(sql`SELECT DISTINCT event, role FROM ${PARTICIPANT} WHERE entity = ${entity} AND replaced_by IS NULL`)
    .filter((row) => roles === null || roles.includes(text(row.role)))
    .map((row) => text(row.event));
  const concerns =
    roles === null
      ? state.rows(sql`SELECT event FROM ${CONCERN} WHERE target = ${entity}`).map((row) => text(row.event))
      : [];
  return [...new Set([...parts, ...concerns])].sort() as EventId[];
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

/** The key events are ordered by: those placed first, by the earliest instant their when covers, then by id. */
const sortKey = (when: DateTime | null, id: string): string => `${when === null ? "~" : (startOf(when) ?? "~")}|${id}`;

const byKey = <T extends { readonly id: string; readonly when: DateTime | null }>(a: T, b: T): number => {
  const ka = sortKey(a.when, a.id);
  const kb = sortKey(b.when, b.id);
  return ka < kb ? -1 : ka > kb ? 1 : 0;
};

/** An entity's events of the kinds asked within the days asked, a page at a time, in the order of their whens. */
// canon:z04062 — A query's date range is in inclusive local days and carries a note of its "as of"
export async function eventsForRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<
  Page<Event> & { readonly from: string | null; readonly to: string | null; readonly asOf: Instant },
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
  if (after !== null && !/^(~|\d{4}-\d{2}-\d{2}T[\d:.]+Z)\|EVT-/.test(after)) return refuse("position_malformed");
  const zone = state.zone() ?? "UTC";
  const items = viewsOf(state, ctx, eventsOfEntity(state, entity, null))
    .filter((event) => kinds === null || kinds.includes(event.kind))
    .filter((event) => within(event.when, range, zone))
    .sort(byKey)
    .filter((event) => after === null || sortKey(event.when, event.id) > after);
  const page = items.slice(0, args.value.limit);
  const last = page[page.length - 1];
  return accept({
    items: page,
    next: items.length > page.length && last !== undefined ? sortKey(last.when, last.id) : null,
    from: range.from,
    to: range.to,
    asOf: state.now(),
  });
}

/** The standing events an entity takes part in or that are said to concern it, of the kinds asked (all where
 *  `null`), in id order, each with the attestations stating its participants that name the entity. */
function concerningIds(
  state: TimeState,
  entity: EntityId,
  kinds: readonly EventKind[] | null,
): ReadonlyMap<EventId, readonly string[]> {
  const rows = state.rows(
    sql`SELECT p.event AS event, e.kind AS kind, p.attestation AS attestation FROM ${PARTICIPANT} p JOIN ${EVENT} e ON e.id = p.event WHERE p.entity = ${entity} AND p.replaced_by IS NULL AND e.absorbed_into IS NULL UNION SELECT c.event AS event, e.kind AS kind, NULL AS attestation FROM ${CONCERN} c JOIN ${EVENT} e ON e.id = c.event WHERE c.target = ${entity} AND e.absorbed_into IS NULL ORDER BY event`,
  );
  const out = new Map<EventId, string[]>();
  for (const row of rows) {
    if (kinds !== null && !kinds.includes(text(row.kind) as EventKind)) continue;
    const id = text(row.event) as EventId;
    const stating = out.get(id) ?? [];
    if (row.attestation !== null) stating.push(text(row.attestation));
    out.set(id, stating);
  }
  return out;
}

/** The events concerning an entity, read synchronously for the packages above: those it takes part in through a
 *  participant the call may see, or that are said to concern it by an attestation the call may see, of the kinds
 *  asked, each as the call may see it, in the order of their whens (undated last), the limit's first, and whether
 *  more were cut. Every candidate is placed in time, its attestations and when, so the order is exact; only the
 *  limit's first are read in full. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
export function eventsConcerningRun(
  state: TimeState,
  ctx: CallContext,
  entity: unknown,
  kinds: readonly EventKind[] | null,
  limit: number,
): Outcome<EventsConcerning, "arguments_malformed" | "entity_unknown" | "vocabulary_unknown"> {
  if (!limitOk(limit)) return refuse("arguments_malformed");
  if (kinds !== null && (!Array.isArray(kinds) || !kinds.every((kind) => typeof kind === "string")))
    return refuse("arguments_malformed");
  if (kinds !== null && !kinds.every(isEventKind)) return refuse("vocabulary_unknown");
  const held = entityHeld(state, ctx, entity);
  if (held === null) return refuse("entity_unknown");
  const placed: { readonly id: EventId; readonly when: DateTime | null }[] = [];
  for (const [id, stating] of concerningIds(state, held, kinds)) {
    const place = placeOf(state, ctx, id, true);
    if (typeof place === "string") continue;
    if (!stating.some((attestation) => place.seen.has(attestation)) && !concernsSeen(state, ctx, id).includes(held))
      continue;
    placed.push({ id, when: place.when });
  }
  placed.sort(byKey);
  return accept({
    events: viewsOf(
      state,
      ctx,
      placed.slice(0, limit).map((one) => one.id),
    ),
    truncated: placed.length > limit,
  });
}

/** The event an old act's identifier is an alias of, or `null`, as for an event the call may not see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export async function eventForActRun(
  state: TimeState,
  ctx: CallContext,
  given: unknown,
): Answer<{ readonly event: EventId | null }, "arguments_malformed"> {
  const args = parseEventForAct(given);
  if (!args.ok) return args;
  const [row] = state.rows(sql`SELECT event FROM ${ALIAS} WHERE act = ${args.value.act}`);
  return accept({ event: row === undefined ? null : seenStanding(state, ctx, row.event) });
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
  },
  "arguments_malformed" | "event_unknown"
> {
  const args = parseEventArgs(given);
  if (!args.ok) return args;
  if (typeof args.value.event !== "string") return refuse("arguments_malformed");
  const id = standing(state, args.value.event);
  const view = id === null ? "event_unknown" : eventView(state, ctx, id, true);
  if (typeof view === "string") return refuse("event_unknown");
  const of = (role: string) => view.participants.filter((part) => part.role === role);
  return accept({ sentTo: of("recipient"), copied: of("copied"), present: of("present") });
}

/** The roles in which an entity states or communicates. */
const STATING_ROLES: readonly string[] = ["speaker", "sender", "author", "actor"];

/** An entity's statements and communications, in the order of their whens, within the days asked. */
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
  const items = viewsOf(state, ctx, eventsOfEntity(state, entity, STATING_ROLES))
    .filter((event) => event.kind === "statement" || event.kind === "communication")
    .filter((event) => event.participants.some((part) => part.entity === entity && STATING_ROLES.includes(part.role)))
    .filter((event) => within(event.when, range, zone))
    .sort(byKey)
    .slice(0, args.value.limit);
  return accept({ items, from: range.from, to: range.to, asOf: state.now() });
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
  // Each when as the call may see it: one whose governing attestation it may not see orders nothing.
  // canon:p80hn5 — A fact from a public document follows that document's visibility
  const dated = order(a.value.when, b.value.when);
  const cited = state
    .rows(
      sql`SELECT id, from_event FROM ${RELATION} WHERE kind = 'precedes' AND withdrawn_at IS NULL AND ((from_event = ${a.value.id} AND to_event = ${b.value.id}) OR (from_event = ${b.value.id} AND to_event = ${a.value.id})) ORDER BY seq`,
    )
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
function citesOf(state: TimeState, ctx: CallContext, event: Event): readonly CitedPassage[] {
  const out: CitedPassage[] = [];
  for (const attestation of event.attestations) {
    if (!("datedFact" in attestation.by)) continue;
    const [fact] = state.rows(sql`SELECT passage FROM ${DATED_FACT} WHERE id = ${attestation.by.datedFact}`);
    if (fact !== undefined) out.push(json<CitedPassage>(fact.passage));
    if (attestation.by.passage !== null) out.push(attestation.by.passage);
  }
  return out.filter((one) => state.sees(ctx, one.document));
}

/** The events a timeline over one id reads: an event, the events within it and those that concern it; an entity's
 *  events. */
function eventsOver(state: TimeState, ctx: CallContext, id: string): readonly EventId[] {
  const event = standing(state, id);
  if (event !== null) {
    const inside = state
      .rows(
        sql`SELECT from_event AS event FROM ${RELATION} WHERE to_event = ${event} AND kind = 'within' AND withdrawn_at IS NULL UNION SELECT id AS event FROM ${EVENT} WHERE within = ${event} AND absorbed_into IS NULL UNION SELECT event FROM ${CONCERN} WHERE target = ${event}`,
      )
      .map((row) => text(row.event) as EventId);
    return [event, ...inside];
  }
  return entityHeld(state, ctx, id) === null ? [] : eventsOfEntity(state, id, null);
}

/** Orders a lane's items, placed ones by their whens, then undated ones last, and keeps the limit's first. */
function laneOf(items: readonly TimelineItem[], limit: number): readonly TimelineItem[] {
  const keyed = items.map((item) => ({ item, key: sortKey((item.when as DateTime | null) ?? null, item.id) }));
  keyed.sort((x, y) => (x.key < y.key ? -1 : x.key > y.key ? 1 : 0));
  return keyed.slice(0, limit).map((x) => x.item);
}

/** The timeline over a stated set: the events the set reads in "what they did", with every registered source's items
 *  in their lanes and the sources that refused named; placed items within the days asked, undated ones placed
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
  const ids = [...new Set((over as string[]).flatMap((id) => eventsOver(state, ctx, id)))].sort() as EventId[];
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
  for (const [name, source] of state.slots.sources) {
    const answered = source(ctx, { over: over as Id<string>[], from: range.from, to: range.to });
    if (!answered.ok) {
      refused.push({ source: name, code: answered.code });
      continue;
    }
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
  });
}
