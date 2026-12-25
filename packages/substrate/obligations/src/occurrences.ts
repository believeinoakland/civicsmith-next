// Occurrences, derived on read as of the instant the caller names: one per instance of the obligation's trigger in the
// window, each with its due date counted by `substrate/calendar`, its state (from a member's governing match, then measured
// evidence, then the due date against the instant), its derivation and its recorded transitions. Nothing here is
// stored; the members' matches are acts, recorded beside the obligation.
import {
  bounds,
  due as civilDue,
  compare,
  type DateTime,
  type DueAnswer,
  expandRecurrence,
  isCalendarDate,
  localDay,
  overdueOn,
  setBy,
} from "@civicsmith/found-civil-time";
import { canonicalJson, type Instant, type Outcome, sha256 } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode, type OffendingItems } from "@civicsmith/kernel-ops";
import { sql } from "@civicsmith/kernel-store";
import { type DueAsk, type DueDate, dueDate } from "@civicsmith/substrate-calendar";
import type { Period as ContractPeriod } from "@civicsmith/substrate-contracts";
import type { AsJson } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import {
  type AttestationId,
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventId,
  type EventKind,
  type EventStatus,
  eventIdsConcerning,
  eventOf,
  eventsConcerning,
  eventsFor,
} from "@civicsmith/substrate-time";
import type {
  Arising,
  Derivation,
  DueBasis,
  DueRead,
  InForceRead,
  Match,
  Matter,
  MeasuredEvidence,
  ObligationFields,
  ObligationId,
  Occurrence,
  OccurrenceKey,
  OccurrenceState,
  Occurrences,
  OccurrenceTrigger,
  SourceUnread,
  Transition,
  UndeterminedReason,
} from "../contract.ts";
import { parseArising, parseOccurrences } from "./declare.ts";
import { judgeMatter } from "./fields.ts";
import { fieldsOf, type Held, inForceOn, matterKey, periodOf, seenHeld } from "./held.ts";
import { accept, refuse } from "./outcome.ts";
import { type DatedBy, datedBy, entityIds, matchRests, namesEntity, type Rests, transitionSight } from "./rests.ts";
import { addDays, dayBand, idText, isObject, json, LIST_MAX, secondOf, text, textOrNull } from "./shapes.ts";
import { type ObligationsState } from "./state.ts";
import { EVENTS_UNREAD, MATCH, OBLIGATION, TRANSITION } from "./tables.ts";

type Answer<T, C extends string> = Promise<Outcome<T, C, OffendingItems>>;

/** How many pages of an entity's events a derivation reads before it says it stopped. */
const EVENT_PAGES_MAX = 10;
/** How far back from its adoption a derivation reads by default, in days: a year. */
export const BACK_DAYS = 365;
/** The days before a window's last that 24 months from its first always reach past. */
const EXPANDED_DAYS = 729;
/** The most matters one `arisingIn` takes. */
const MATTERS_MAX = 200;

/** The occurrence's key: derived from the obligation and the trigger instance alone, never from the version. */
// canon:q8wtsn — Occurrence
export function occurrenceKey(obligation: string, kind: string, ref: string): OccurrenceKey {
  return `OCC-${sha256(canonicalJson({ obligation, trigger: kind, ref })).slice(0, 32)}` as OccurrenceKey;
}

/** Whether a value has the form of an occurrence's key. */
export const isKey = (value: unknown): value is OccurrenceKey =>
  typeof value === "string" && /^OCC-[0-9a-f]{32}$/.test(value);

/** The local day an instant falls on in the jurisdiction's zone. */
export function dayOf(state: ObligationsState, instant: string): string {
  const day = localDay(instant, state.zone());
  return typeof day === "string" ? day : instant.slice(0, 10);
}

/** Whether a trigger's date can fall within the inclusive local days: one placed nowhere is kept, to be read
 *  undetermined. */
function inWindow(when: AsJson<DateTime> | null, from: string, to: string): boolean {
  if (when === null) return true;
  const band = dayBand(when);
  return (band.latest === null || band.latest >= from) && (band.earliest === null || band.earliest <= to);
}

/** How an event trigger's events are read: `paged`, a member's or the assistant's read through time's op `eventsFor`,
 *  page by page within the window; `concerning`, any caller's synchronous read through time's `eventsConcerning`, which
 *  takes the scheduler's context, as `eventsFor` does not. The scheduler's consumer reads events in parts
 *  (`instancesOf`). */
export type EventsRead = "paged" | "concerning";

/** The events of the kind concerning the entity whose whens may lie in the window's days, read through time's
 *  synchronous read, `EVENTS_CONCERNING_MAX` at a time in the order of their whens. Where a read is cut, the next takes
 *  up from the day the cut fell in. A day holding more than one read answers is itself cut, which is said, and the
 *  reading goes on from the day after it, as it does past events so long that they lie in every window. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
function eventsByWindow(
  state: ObligationsState,
  ctx: CallContext,
  entity: string,
  kind: EventKind,
  from: string,
  to: string,
): { readonly events: Iterable<Event>; readonly cut: SourceUnread | null } {
  const found = new Map<string, Event>();
  const truncated: SourceUnread = { source: "events", why: "truncated", code: null };
  let cut: SourceUnread | null = null;
  let start = from;
  for (let page = 0; page < EVENT_PAGES_MAX; page++) {
    const read = eventsConcerning(state.time, ctx, entity, [kind], EVENTS_CONCERNING_MAX, { from: start, to });
    if (!read.ok)
      return { events: found.values(), cut: { source: "events", why: "refused", code: read.code as ForeignCode } };
    for (const event of read.value.events) found.set(event.id, event);
    if (!read.value.truncated) return { events: found.values(), cut };
    const when = read.value.events.at(-1)?.when ?? null;
    const span = when === null ? null : bounds(when);
    const reached = span === null || "refused" in span || span.earliest === null ? start : dayOf(state, span.earliest);
    if (reached > start) start = reached;
    else {
      cut = truncated;
      start = addDays(start, 1);
      if (start > to) return { events: found.values(), cut };
    }
  }
  return { events: found.values(), cut: truncated };
}

/** What an event's occurrence rests on beside its date: the attestation that governs its when; its status with the
 *  attestation stating it; and whether it was put off with no new day known. Each is as the call reads the event. */
export type EventRests = {
  readonly governing: AttestationId | null;
  readonly status: EventStatus | null;
  readonly statusBy: AttestationId | null;
  readonly putOff: boolean;
};

/** The when an event is placed at: none where it holds none, or time says that it gives none, being put off with no new
 *  day known, or canceled. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
export const placeOf = (event: Event): AsJson<DateTime> | null => dateGiven(event);

/** Whether an event is placed, and may fall, in the days. One placed nowhere is read apart, whatever day it holds. */
const isPlacedIn = (event: Event, from: string, to: string): boolean =>
  placeOf(event) !== null && inWindow(event.when, from, to);

export const eventTrigger = (event: Event): OccurrenceTrigger => ({
  kind: "event",
  ref: event.id,
  when: placeOf(event),
  label: null,
});

export const eventRests = (event: Event): EventRests => ({
  governing: event.attestations.find((one) => one.governs)?.id ?? null,
  status: event.status,
  statusBy: event.statusBy,
  putOff: event.putOff,
});

/** A recurrence expanded over the window's days. */
const expansion = (
  { rrule, start, zone }: Extract<ObligationFields["trigger"], { readonly kind: "recurrence" }>,
  from: string,
  to: string,
) =>
  expandRecurrence({
    rrule,
    dtstart: start,
    zone,
    from: { value: from, precision: "day", zone },
    to: { value: to, precision: "day", zone },
  });

/** The instances of the obligation's trigger in the window, with the sources that could not answer. An event trigger's
 *  events are read as `events` says; either way only an event the call sees naming the trigger's entity starts an
 *  occurrence. Those that give no date (none held, put off or canceled) lie in no window, so they are read apart, at
 *  most `EVENTS_CONCERNING_MAX`, and answered with a `null` when; or not at all where `withUndated` is not set. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export async function triggersOf(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  fields: ObligationFields,
  from: string,
  to: string,
  events: EventsRead = "paged",
  withUndated = true,
): Promise<{
  readonly items: readonly OccurrenceTrigger[];
  readonly unread: readonly SourceUnread[];
  readonly resting: ReadonlyMap<string, EventRests>;
}> {
  const t = fields.trigger;
  const items: OccurrenceTrigger[] = [];
  const unread: SourceUnread[] = [];
  const resting = new Map<string, EventRests>();
  const take = (event: Event): void => {
    items.push(eventTrigger(event));
    resting.set(event.id, eventRests(event));
  };
  if (t.kind === "event" && events === "concerning") {
    const read = eventsByWindow(state, ctx, t.entity, t.eventKind, from, to);
    const ids = entityIds(state, ctx, t.entity);
    for (const event of read.events)
      if (event.kind === t.eventKind && isPlacedIn(event, from, to) && namesEntity(event, ids)) take(event);
    if (read.cut !== null) unread.push(read.cut);
  } else if (t.kind === "event") {
    const ids = entityIds(state, ctx, t.entity);
    let after: string | null = null;
    for (let page = 0; ; page++) {
      if (page === EVENT_PAGES_MAX) {
        unread.push({ source: "events", why: "truncated", code: null });
        break;
      }
      const read: Outcome<{ readonly items: readonly Event[]; readonly next: string | null }, string, object> =
        await call(state.ops, ctx, eventsFor, {
          entity: t.entity,
          kinds: [t.eventKind],
          from,
          to,
          after,
          limit: LIST_MAX,
        });
      if (!read.ok) {
        unread.push({ source: "events", why: "refused", code: read.code as ForeignCode });
        break;
      }
      for (const event of read.value.items)
        if (event.kind === t.eventKind && isPlacedIn(event, from, to) && namesEntity(event, ids)) take(event);
      if (read.value.next === null) break;
      after = read.value.next;
    }
  } else if (t.kind === "recurrence") {
    const expanded = expansion(t, from, to);
    if ("refused" in expanded || "undetermined" in expanded)
      unread.push({ source: "recurrence", why: "refused", code: null });
    else {
      for (const one of expanded.instances)
        items.push({
          kind: "recurrence",
          ref: one.value,
          when: { value: one.value, precision: one.precision, zone: one.zone },
          label: null,
        });
      if (expanded.truncated) unread.push({ source: "recurrence", why: "truncated", code: null });
    }
  } else if (t.kind === "date") {
    if (inWindow(t.date, from, to)) items.push({ kind: "date", ref: t.date.value, when: t.date, label: null });
  } else {
    const source = state.slots.triggers.get(t.source);
    if (source === undefined) unread.push({ source: t.source, why: "unregistered", code: null });
    else {
      const read = source(ctx, { obligation: obligation as ObligationId, from, to, ref: null });
      if (!read.ok) unread.push({ source: t.source, why: "refused", code: read.code });
      else
        for (const one of read.value)
          if (inWindow(one.when, from, to))
            items.push({ kind: "source", ref: one.ref, when: one.when, label: one.label });
    }
  }
  if (withUndated && t.kind === "event" && !unread.some((one) => one.why === "refused")) {
    const ids = entityIds(state, ctx, t.entity);
    const read = eventsConcerning(state.time, ctx, t.entity, [t.eventKind], EVENTS_CONCERNING_MAX, { undated: true });
    if (!read.ok) unread.push({ source: "events", why: "refused", code: read.code as ForeignCode });
    else {
      for (const event of read.value.events) if (namesEntity(event, ids)) take(event);
      if (read.value.truncated && unread.length === 0) unread.push({ source: "events", why: "truncated", code: null });
    }
  }
  return { items, unread, resting };
}

/** One instance of a trigger, with what an event's rests on beside its date, or why it could not be read. */
export type Instance =
  { readonly trigger: OccurrenceTrigger; readonly resting: EventRests | null } | { readonly unread: SourceUnread };

/** Every instance of the obligation's trigger in the window by its reference, in the order of those, and the reading of
 *  one, `null` for a reference that is of no instance there after all; for the consumer, which takes them in parts. An
 *  event trigger's are named by the links to its entity alone, none cut, and each is read only as its part comes; any
 *  other source answers its whole window at once. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function instancesOf(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  fields: ObligationFields,
  from: string,
  to: string,
): Promise<{
  readonly refs: readonly string[];
  readonly read: (ref: string) => Instance | null;
  readonly unread: SourceUnread | null;
}> {
  const t = fields.trigger;
  if (t.kind !== "event") {
    const { items } = await triggersOf(state, ctx, obligation, fields, from, to, "concerning");
    const byRef = new Map(items.map((one) => [one.ref, one]));
    const read = (ref: string): Instance | null => {
      const trigger = byRef.get(ref);
      return trigger === undefined ? null : { trigger, resting: null };
    };
    return { refs: [...byRef.keys()].sort(), read, unread: null };
  }
  const refused = (code: string): SourceUnread => ({ source: "events", why: "refused", code: code as ForeignCode });
  const named = eventIdsConcerning(state.time, ctx, t.entity, t.eventKind);
  if (!named.ok) return { refs: [], read: () => null, unread: refused(named.code) };
  const ids = entityIds(state, ctx, t.entity);
  const read = (ref: string): Instance | null => {
    const event = eventOf(state.time, ctx, ref);
    if (!event.ok) return event.code === "event_unknown" ? null : { unread: refused(event.code) };
    const isIn = placeOf(event.value) === null || isPlacedIn(event.value, from, to);
    if (event.value.kind !== t.eventKind || !isIn || !namesEntity(event.value, ids)) return null;
    return { trigger: eventTrigger(event.value), resting: eventRests(event.value) };
  };
  return { refs: named.value, read, unread: null };
}

/** A due date undetermined for want of what to count it from. */
const undated = (due: DueBasis): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_open_end", fills: {} },
    ...setBy(due),
  }) as DueAnswer;

/** A due date undetermined because the event it is timed from was put off. */
const postponed = (due: DueBasis): DueAnswer =>
  ({
    undetermined: true,
    code: "anchor_undetermined",
    why: { code: "anchor_postponed", fills: {} },
    ...setBy(due),
  }) as DueAnswer;

/** Whether the due date is counted from the trigger's own date, or before it, and not stated by itself. */
export const timedFromTrigger = (due: DueBasis): boolean => !("date" in due) || due.date === null;

/** A due date undetermined because calendar could not count it. */
const uncounted = (due: DueBasis): DueAnswer =>
  ({
    undetermined: true,
    code: "due_undetermined",
    why: { code: "due_open_end", fills: {} },
    ...setBy(due),
  }) as DueAnswer;

/** What an occurrence's due date is counted from: the obligation's basis applied to its trigger, as `dueDate` is
 *  asked; `null` where there is nothing to count from (no date stated and a trigger placed nowhere, or a dependency
 *  whose trigger is no event). */
// canon:f1g411 — Every due date carries its basis kind from the start
// canon:008vds — A contract's deadline is a commitment that binds its parties, never a legal deadline unless a law or order makes it one
export function askOf(fields: ObligationFields, trigger: OccurrenceTrigger): DueAsk | null {
  const basis = fields.due;
  const event = trigger.kind === "event" ? (trigger.ref as EventId) : null;
  switch (basis.basis) {
    case "rule": {
      if ("statedBy" in basis) {
        const at = basis.date ?? trigger.when;
        return at === null ? null : { basis: "rule", statedBy: basis.statedBy, anchor: { at }, cites: basis.cites };
      }
      const office = basis.office ?? (fields.trigger.kind === "event" ? fields.trigger.entity : null);
      if (event !== null) return { basis: "rule", rule: basis.rule, anchor: { event }, office };
      return trigger.when === null ? null : { basis: "rule", rule: basis.rule, anchor: { at: trigger.when }, office };
    }
    case "commitment": {
      const date = basis.date ?? trigger.when;
      return date === null ? null : { ...basis, date };
    }
    case "window": {
      const date = basis.date ?? trigger.when;
      return date === null ? null : { basis: "window", date };
    }
    case "dependency":
      return event === null
        ? null
        : { basis: "dependency", precedes: event, lead: basis.lead as never, why: basis.why };
  }
}

/** An occurrence's due date as derived by `substrate/calendar`'s `dueDate`, with why it is undetermined. Its trigger's
 *  status, where it is an event, is judged first and on every basis: for one canceled nothing is owed, even by a date
 *  stated; what is timed from one put off is undetermined until its new day is known. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:7934m1 — A computed date is derived on read and never stored, except an obligation's state changes
// canon:qe1kkf — A body's time duty is an obligation; this dimension supplies its due date and the calendar
export function dueOf(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
  event: Pick<EventRests, "status" | "putOff"> | null,
): { readonly due: DueDate; readonly reason: UndeterminedReason | null } {
  const basis = fields.due;
  if (event?.status === "canceled") return { due: { nothingOwed: "event_canceled", ...setBy(basis) }, reason: null };
  if (event?.putOff === true && timedFromTrigger(basis)) return { due: postponed(basis), reason: "trigger_postponed" };
  const ask = askOf(fields, trigger);
  if (ask === null)
    return trigger.when === null && !(basis.basis === "dependency" && trigger.kind === "event")
      ? { due: undated(basis), reason: "trigger_undated" }
      : { due: uncounted(basis), reason: "due_not_computed" };
  const counted = dueDate(state.calendar, ctx, ask);
  if (!counted.ok) {
    if (counted.code === "rule_unknown" && "rule" in ask) {
      // The profiles no longer hold the rule: civil time is asked to count a rule with none of its fields, and answers
      // what it cannot count, in its own words.
      const anchor = "at" in ask.anchor ? ask.anchor.at : (trigger.when ?? "");
      const bare = civilDue({ basis: "rule", rule: { rule: ask.rule }, anchor, jurisdiction: state.jurisdiction() });
      return { due: bare, reason: "deadline_not_held" };
    }
    return { due: uncounted(basis), reason: "due_not_computed" };
  }
  const answer = counted.value;
  if ("nothingOwed" in answer) return { due: answer, reason: null };
  if ("undetermined" in answer || "refused" in answer)
    return {
      due: answer,
      reason:
        "undetermined" in answer && answer.code === "anchor_undetermined" ? "trigger_undated" : "due_not_computed",
    };
  return { due: answer, reason: null };
}

/** The due of a counted answer, or `null` where it is undetermined or nothing is owed. */
export const dueValue = (answer: DueDate) =>
  "nothingOwed" in answer || "undetermined" in answer || "refused" in answer ? null : answer.due;

/** A state that a dated act settles against the due date: met, met late, or undetermined with why. */
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
function metState(
  when: AsJson<DateTime> | null,
  answer: DueDate,
  reason: UndeterminedReason | null,
): { readonly state: OccurrenceState; readonly reason: UndeterminedReason | null } {
  const due = dueValue(answer);
  if (due === null) return { state: "undetermined", reason: reason ?? "due_not_computed" };
  if (when === null) return { state: "undetermined", reason: "match_undated" };
  const span = bounds(when);
  if ("refused" in span || span.earliest === null || span.latest === null)
    return { state: "undetermined", reason: "match_undated" };
  const onTime = overdueOn({ due, at: secondOf(Date.parse(span.latest) - 1000), side: "body" });
  if (onTime === "not_overdue") return { state: "met", reason: null };
  const late = overdueOn({ due, at: secondOf(Date.parse(span.earliest)), side: "body" });
  if (late === "overdue") return { state: "met_late", reason: null };
  const candidates = typeof due === "object" && "candidates" in due;
  return { state: "undetermined", reason: candidates ? "due_between_days" : "order_unsettled" };
}

/** A date something is met on, with the events it was read from and what each read rests on. */
type DatedRead = { readonly when: AsJson<DateTime> | null; readonly from: readonly DatedBy[] };

/** The date a money fact is placed at: the first dated event it concerns, nowhere while that event is put off or once
 *  it is canceled, else its own period. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
function factDate(state: ObligationsState, ctx: CallContext, fact: MoneyFactId): DatedRead {
  const read = factOf(state.money, ctx, fact);
  if (!read.ok) return { when: null, from: [] };
  for (const target of read.value.concerns) {
    if (!target.startsWith("EVT-")) continue;
    const event = eventOf(state.time, ctx, target);
    if (event.ok && event.value.when !== null) return { when: placeOf(event.value), from: [datedBy(event.value)] };
  }
  return { when: read.value.period.period, from: [] };
}

/** The date the money facts of a payment discharge it on, the latest of their own dates; `null` where one is placed
 *  nowhere. */
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
function paymentDate(state: ObligationsState, ctx: CallContext, facts: readonly MoneyFactId[]): DatedRead {
  let latest: { readonly at: number; readonly when: AsJson<DateTime> } | null = null;
  const from: DatedBy[] = [];
  for (const fact of facts) {
    const read = factDate(state, ctx, fact);
    from.push(...read.from);
    if (read.when === null) return { when: null, from };
    const span = bounds(read.when);
    if ("refused" in span || span.latest === null) return { when: null, from };
    const at = Date.parse(span.latest);
    if (latest === null || at > latest.at) latest = { at, when: read.when };
  }
  return { when: latest?.when ?? null, from };
}

/** The date a match meets its occurrence on: its event's, or its payment's. */
function matchDate(state: ObligationsState, ctx: CallContext, match: Match): DatedRead {
  if (match.event === null) return paymentDate(state, ctx, match.payment ?? []);
  const event = eventOf(state.time, ctx, match.event);
  return event.ok ? { when: placeOf(event.value), from: [datedBy(event.value)] } : { when: null, from: [] };
}

/** A match row as answered. */
function matchOf(row: Record<string, unknown>): Match {
  return {
    occurrence: text(row.occurrence) as OccurrenceKey,
    version: Number(row.version),
    event: textOrNull(row.event) as EventId | null,
    exception: row.exception === null ? null : Number(row.exception),
    payment: row.payment === null ? null : json<MoneyFactId[]>(row.payment),
    reason: text(row.reason),
    by: text(row.author) as Match["by"],
    at: text(row.made_at) as Instant,
  };
}

/** Whether the call may see what a match names: its event, or every money fact it pays with. */
function matchSeen(state: ObligationsState, ctx: CallContext, match: Match): boolean {
  if (match.event !== null) return eventOf(state.time, ctx, match.event).ok;
  if (match.payment !== null) return match.payment.every((fact) => factOf(state.money, ctx, fact).ok);
  return true;
}

/** The match governing an occurrence as known at the instant: the latest made on or before it that the call may see. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export function governingMatch(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  key: string,
  asOf: string,
): Match | null {
  const rows = state.rows(
    sql`SELECT * FROM ${MATCH} WHERE obligation = ${obligation} AND occurrence = ${key} AND made_at <= ${asOf} ORDER BY seq DESC`,
  );
  for (const row of rows) {
    const match = matchOf(row);
    if (matchSeen(state, ctx, match)) return match;
  }
  return null;
}

/** A transition row as answered. */
export function transitionOf(row: Record<string, unknown>): Transition {
  return {
    obligation: text(row.obligation) as ObligationId,
    occurrence: text(row.occurrence) as OccurrenceKey,
    state: text(row.state) as OccurrenceState,
    asOf: text(row.as_of) as Instant,
    at: text(row.recorded_at) as Instant,
    cause: text(row.cause) as Transition["cause"],
    derivation: json<Derivation>(row.derivation),
    by: text(row.author) as Transition["by"],
  };
}

/** An occurrence's recorded transitions that the call may see, in the order recorded. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function transitionsFor(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  key: string,
): readonly Transition[] {
  const seen = transitionSight(state, ctx);
  return state
    .rows(
      sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${key} ORDER BY write_order`,
    )
    .filter(seen)
    .map(transitionOf);
}

/** The measured evidence registered sources answer for an occurrence, with the names of those read and those that
 *  refused. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
function evidenceFor(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  version: number,
  key: OccurrenceKey,
  trigger: OccurrenceTrigger,
  due: DueDate,
): {
  readonly evidence: readonly ({ readonly source: string } & MeasuredEvidence)[];
  readonly read: readonly string[];
  readonly unread: readonly SourceUnread[];
} {
  const evidence: ({ readonly source: string } & MeasuredEvidence)[] = [];
  const read: string[] = [];
  const unread: SourceUnread[] = [];
  for (const [name, source] of [...state.slots.evidence].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const answered = source(ctx, {
      obligation: obligation as ObligationId,
      version,
      occurrence: key,
      trigger,
      due: due as unknown as AsJson<DueRead>,
    });
    if (!answered.ok) {
      unread.push({ source: name, why: "refused", code: answered.code });
      continue;
    }
    read.push(name);
    for (const one of answered.value) evidence.push({ source: name, ...one });
  }
  return { evidence, read, unread };
}

/** One occurrence as of the instant, and the sources that could not be read while deriving it. */
export function deriveOccurrence(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  version: number,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
  asOf: Instant,
  inForce: InForceRead,
  resting: EventRests | null,
): { readonly occurrence: Occurrence; readonly unread: readonly SourceUnread[]; readonly rests: Rests } {
  const key = occurrenceKey(obligation, trigger.kind, trigger.ref);
  const { due, reason: dueReason } = dueOf(state, ctx, fields, trigger, resting);
  const match = governingMatch(state, ctx, obligation, key, asOf);
  const { evidence, read, unread } = evidenceFor(state, ctx, obligation, version, key, trigger, due);
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  let state_: { readonly state: OccurrenceState; readonly reason: UndeterminedReason | null } | null =
    "nothingOwed" in due ? { state: "discharged", reason: null } : null;
  let met: AsJson<DateTime> | null = null;
  let counted: Rests["evidence"] = null;
  let dated: readonly DatedBy[] = [];
  if (state_ === null && match !== null) {
    if (match.exception !== null) state_ = { state: "discharged", reason: null };
    else {
      const read = matchDate(state, ctx, match);
      state_ = metState(read.when, due, dueReason);
      met = read.when;
      dated = read.from;
    }
  } else if (state_ === null) {
    const measured = evidence.find((one) => one.current && one.when !== null);
    if (measured !== undefined) {
      state_ = metState(measured.when, due, dueReason);
      met = measured.when;
      counted = {
        source: measured.source,
        calculation: measured.calculation,
        ask: { obligation: obligation as ObligationId, version, occurrence: key, trigger, due: due as never },
      };
    }
  }
  if (state_ === null) {
    const value = dueValue(due);
    if (value === null) state_ = { state: "undetermined", reason: dueReason ?? "due_not_computed" };
    else {
      const over = overdueOn({ due: value, at: asOf, side: "body" });
      if (over === "not_overdue") state_ = { state: "pending", reason: null };
      // An evidence source that could not be read might hold what meets it, so it is not said to be overdue.
      else if (over === "overdue")
        state_ =
          unread.length > 0 ? { state: "undetermined", reason: "source_unread" } : { state: "overdue", reason: null };
      else
        state_ = {
          state: "undetermined",
          reason:
            typeof over === "object" && "code" in over && over.code === "possibly_overdue"
              ? "due_between_days"
              : "due_not_computed",
        };
    }
  }
  if (state_.state !== "met" && state_.state !== "met_late") met = null;
  const dueAt = dueValue(due);
  const derivation: Derivation = {
    sourceInForce: inForce,
    triggerDate: trigger.when,
    dueDate: dueAt !== null && typeof dueAt === "object" && "value" in dueAt ? dueAt : null,
    basis: due.basisKind,
    lawSet: due.lawSet,
    ...("statedBy" in due ? { statedBy: due.statedBy } : {}),
    level: "meaning",
    evidenceRead: read,
  };
  return {
    occurrence: {
      key,
      trigger,
      due: due as unknown as DueRead,
      state: state_.state,
      reason: state_.state === "undetermined" ? state_.reason : null,
      met,
      match,
      evidence,
      derivation,
      transitions: transitionsFor(state, ctx, obligation, key),
    },
    unread,
    rests: {
      triggerSource: fields.trigger.kind === "source" ? fields.trigger.source : null,
      concerning: fields.trigger.kind === "event" ? fields.trigger.entity : null,
      governing: resting?.governing ?? null,
      status: resting?.statusBy ?? null,
      match: matchRests(match),
      dated,
      evidence: counted,
    },
  };
}

/** Whether a trigger falls after the obligation's withdrawal, so derives no occurrence. */
export function afterWithdrawal(trigger: OccurrenceTrigger, withdrawnAt: string | null): boolean {
  if (withdrawnAt === null || trigger.when === null) return false;
  return compare(trigger.when, withdrawnAt) === "after";
}

/** The occurrences of a held obligation in the window, as of the instant. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export async function deriveAll(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  from: string,
  to: string,
  asOf: Instant,
  period: ContractPeriod | null,
  events: EventsRead = "paged",
): Promise<{
  readonly occurrences: readonly Occurrence[];
  readonly unread: readonly SourceUnread[];
  /** Whether every instance of the trigger in the window was read, whatever evidence was not. */
  readonly whole: boolean;
  readonly rests: ReadonlyMap<string, Rests>;
}> {
  const fields = fieldsOf(held);
  const id = text(held.row.id);
  const version = Number(held.row.version);
  const { items, unread, resting } = await triggersOf(state, ctx, id, fields, from, to, events);
  const inForce = inForceOn(state, ctx, fields, dayOf(state, asOf), period);
  const withdrawnAt = textOrNull(held.row.withdrawn_at);
  const occurrences: Occurrence[] = [];
  const unreadAll: SourceUnread[] = [...unread];
  const rests = new Map<string, Rests>();
  for (const trigger of items) {
    if (afterWithdrawal(trigger, withdrawnAt)) continue;
    const one = deriveOccurrence(
      state,
      ctx,
      id,
      version,
      fields,
      trigger,
      asOf,
      inForce,
      resting.get(trigger.ref) ?? null,
    );
    if (rests.has(one.occurrence.key)) continue;
    rests.set(one.occurrence.key, one.rests);
    occurrences.push(one.occurrence);
    for (const u of one.unread) if (!unreadAll.some((x) => x.source === u.source && x.why === u.why)) unreadAll.push(u);
  }
  return { occurrences, unread: unreadAll, whole: unread.length === 0, rests };
}

/** The default window's first day, for a window that ends on the day given: a year before the obligation's adoption. A
 *  recurrence is expanded for 24 months or 500 instances and no further, so from that day alone its latest instances
 *  would come to be left out: its window begins no more than two years before its end, or one where two hold too many. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
export function windowStart(state: ObligationsState, held: Held, to: string): string {
  const adopted = addDays(dayOf(state, text(held.row.adopted_at)), -BACK_DAYS);
  const { trigger } = fieldsOf(held);
  if (trigger.kind !== "recurrence") return adopted;
  const from = later(adopted, addDays(to, -EXPANDED_DAYS));
  const expanded = expansion(trigger, from, to);
  return "truncated" in expanded && expanded.truncated ? later(adopted, addDays(to, -BACK_DAYS)) : from;
}

const later = (a: string, b: string): string => (a > b ? a : b);

/** An instant from outside at the second, `YYYY-MM-DDTHH:MM:SSZ`, or `null`. */
export function instantOf(value: unknown): Instant | null {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/.test(value)) return null;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && secondOf(ms) === value ? (value as Instant) : null;
}

/** Takes an obligation, the instant it is read as of and the window's days, and answers its occurrences. */
// canon:4ahvgz — Every read of occurrences names the date it is read as of
export async function occurrencesRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<Occurrences, "arguments_malformed" | "date_malformed" | "obligation_unknown"> {
  const args = parseOccurrences(given);
  if (!args.ok) return args;
  const asOf = instantOf(args.value.asOf);
  if (asOf === null) return refuse("date_malformed");
  for (const day of [args.value.from, args.value.to])
    if (day !== null && !isCalendarDate(day)) return refuse("date_malformed");
  const held = seenHeld(state, ctx, args.value.obligation);
  if (held === null) return refuse("obligation_unknown");
  const to = args.value.to ?? dayOf(state, asOf);
  const from = args.value.from ?? windowStart(state, held, to);
  if (from > to) return refuse("date_malformed");
  const period = periodOf(state, ctx, fieldsOf(held));
  const derived = await deriveAll(state, ctx, held, from, to, asOf, period);
  const undated = (one: Occurrence) => one.trigger.kind === "event" && one.trigger.when === null;
  return accept({
    obligation: text(held.row.id) as ObligationId,
    version: Number(held.row.version),
    asOf,
    from,
    to,
    occurrences: derived.occurrences.filter((one) => !undated(one)),
    undated: derived.occurrences.filter(undated),
    unread: [...derived.unread, ...consumerUnread(state, text(held.row.id), derived.occurrences)],
  });
}

/** What the transitions' consumer has not read of the obligation's events, as `transitions`, stated where its pass has
 *  gone through a part of them so far or could not read one, and the call derives an occurrence of an event with no recorded change it
 *  may see: that occurrence's changes may be missing, so it gets no "Noticed" and no live deadline from the record. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
function consumerUnread(
  state: ObligationsState,
  obligation: string,
  occurrences: readonly Occurrence[],
): readonly SourceUnread[] {
  const [row] = state.rows(sql`SELECT why, code FROM ${EVENTS_UNREAD} WHERE obligation = ${obligation}`);
  if (row === undefined) return [];
  if (!occurrences.some((one) => one.trigger.kind === "event" && one.transitions.length === 0)) return [];
  const why = text(row.why) as SourceUnread["why"];
  return [{ source: "transitions", why, code: row.code === null ? null : (text(row.code) as ForeignCode) }];
}

/** A matter from outside, or `null`. */
function matterFrom(value: unknown): Matter | null {
  if (!isObject(value) || Object.keys(value).length !== 1) return null;
  if (typeof value.proceeding === "string" && idText(value.proceeding) !== null)
    return { proceeding: value.proceeding as never };
  if (typeof value.document === "string" && idText(value.document) !== null)
    return { document: value.document as never };
  return null;
}

/** Takes up to 200 matters and an instant, and answers the standing obligations arising in them with their
 *  occurrences and what could not be read of them. Of one the call may not see it says nothing. */
// canon:8ghvb1 — Undetermined is a first-class answer
// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export async function arisingRun(
  state: ObligationsState,
  ctx: CallContext,
  given: unknown,
): Answer<
  { readonly obligations: readonly Arising[] },
  "arguments_malformed" | "date_malformed" | "matters_over" | "matter_unknown" | "proceedings_unreadable"
> {
  const args = parseArising(given);
  if (!args.ok) return args;
  const read = await readArising(state, ctx, args.value.matters, args.value.asOf, "paged");
  return read.ok ? accept({ obligations: read.value.obligations }) : read;
}

/** Whether every duty arising in the matters is met or met late, as the system's own sight reads them. For an event
 *  canceled there is no duty to meet, so it neither counts nor stands in the way. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:fqn1kh — Only the system's own sight asks whether every duty of a kind is met
export async function allMet(
  state: ObligationsState,
  ctx: CallContext,
  { matters, asOf }: { readonly matters: readonly Matter[]; readonly asOf: Instant },
): Answer<
  { readonly allMet: boolean },
  | "sight_not_whole"
  | "arguments_malformed"
  | "date_malformed"
  | "matters_over"
  | "matter_unknown"
  | "proceedings_unreadable"
> {
  if (ctx.sight.projects !== "all") return refuse("sight_not_whole");
  const read = await readArising(state, ctx, matters, asOf, "concerning");
  if (!read.ok) return read;
  const { obligations, whole } = read.value;
  const met = (one: Arising) => {
    const owed = one.occurrences.filter((o) => !("nothingOwed" in o.due));
    return owed.length > 0 && owed.every((o) => o.state === "met" || o.state === "met_late");
  };
  return accept({ allMet: whole && obligations.length > 0 && obligations.every(met) });
}

/** The standing obligations of the matters that the call may see, with whether every instance of their triggers was
 *  read. */
async function readArising(
  state: ObligationsState,
  ctx: CallContext,
  given: readonly unknown[],
  at: unknown,
  events: EventsRead,
): Answer<
  { readonly obligations: readonly Arising[]; readonly whole: boolean },
  "arguments_malformed" | "date_malformed" | "matters_over" | "matter_unknown" | "proceedings_unreadable"
> {
  if (given.length > MATTERS_MAX) return refuse("matters_over");
  const matters: Matter[] = [];
  for (const one of given) {
    const read = matterFrom(one);
    if (read === null) return refuse("arguments_malformed");
    matters.push(read);
  }
  const asOf = instantOf(at);
  if (asOf === null) return refuse("date_malformed");
  for (const matter of matters) {
    const judged = judgeMatter(state, ctx, matter);
    if (judged !== null) return refuse(judged);
  }
  const out: Arising[] = [];
  let whole = true;
  const seen = new Set<string>();
  for (const matter of matters) {
    const key = matterKey(matter) as string;
    if (seen.has(key)) continue;
    seen.add(key);
    for (const row of state.rows(
      sql`SELECT id FROM ${OBLIGATION} WHERE matter = ${key} AND withdrawn_at IS NULL ORDER BY id`,
    )) {
      const held = seenHeld(state, ctx, row.id);
      if (held === null) continue;
      const fields = fieldsOf(held);
      const period = periodOf(state, ctx, fields);
      const today = dayOf(state, asOf);
      const derived = await deriveAll(state, ctx, held, windowStart(state, held, today), today, asOf, period, events);
      whole &&= derived.whole;
      out.push({
        obligation: text(held.row.id) as ObligationId,
        matter,
        modality: fields.modality,
        obligor: fields.obligor,
        occurrences: derived.occurrences.map((o) => ({ key: o.key, trigger: o.trigger, due: o.due, state: o.state })),
        unread: derived.unread,
      });
    }
  }
  return accept({ obligations: out, whole });
}
