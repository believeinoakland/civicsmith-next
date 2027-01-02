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
  localDay,
  overdueOn,
  setBy,
} from "@civicsmith/found-civil-time";
import type { Id, Instant, Outcome } from "@civicsmith/kernel-grammar";
import { type CallContext, call, type ForeignCode } from "@civicsmith/kernel-ops";
import type { RemovedNote } from "@civicsmith/kernel-passages";
import { type Row, sql } from "@civicsmith/kernel-store";
import { type DueDate, dueDate } from "@civicsmith/substrate-calendar";
import type { AsJson } from "@civicsmith/substrate-entities";
import { concernsWithdrawn, factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { dueAsked, occurrenceKeyOf } from "@civicsmith/substrate-obligation-forms";
import {
  type AttestationId,
  dateGiven,
  EVENTS_CONCERNING_MAX,
  type Event,
  type EventKind,
  type EventStatus,
  eventAttestedOnce,
  eventIdsConcerning,
  eventOf,
  eventsConcerning,
  eventsFor,
  eventWithdrawn,
  isDayUnfound,
  type LimitedTo,
  limitedTo,
} from "@civicsmith/substrate-time";
import type {
  Derivation,
  DueBasis,
  DueRead,
  EventOutside,
  EvidenceAsk,
  Match,
  MeasuredEvidence,
  NotOwed,
  ObligationFields,
  ObligationId,
  Occurrence,
  OccurrenceState,
  OccurrenceTrigger,
  SourceEnded,
  SourceUnread,
  Transition,
  UndeterminedReason,
} from "../contract.ts";
import { dueInTextOf } from "./behind.ts";
import { type Came, evidenceAsOf, matchCame } from "./came.ts";
import { heldAgainst, type Lies, liesOf } from "./condition-read.ts";
import { allIdsOf, asStands, factWasSeen, isLost, matchRows, type Occurring, rowsFor, wasSeen } from "./event-keys.ts";
import { type Days as Band, type ForceReader, forceReader } from "./force.ts";
import { fieldsOf, type Held } from "./held.ts";
import { matchesRemoved, oneEach } from "./matched.ts";
import { type Governing, governingOf, matchesOf } from "./matches.ts";
import { type DatedBy, datedBy, entityIds, matchRests, namesEntity, type Rests, transitionSight } from "./rests.ts";
import { addDays, canonical, dayBand, LIST_MAX, secondOf, text, textOrNull } from "./shapes.ts";
import { type ObligationsState } from "./state.ts";
import { TRANSITION, VERSION } from "./tables.ts";

/** How many pages of an entity's events a derivation reads before it says it stopped. */
const EVENT_PAGES_MAX = 10;
/** How far back from its adoption a derivation reads by default, in days: a year. */
export const BACK_DAYS = 365;
/** The days before a window's last that 24 months from its first always reach past. */
const EXPANDED_DAYS = 729;
/** How many days of a recurrence are expanded at once where one expansion can't hold them all: fewer than the engine
 *  gives in one, whether it stops at 24 months or at 500 instances. */
export const PIECE_DAYS = 480;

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
 *  attestation stating it; whether it was put off with no new day known; whether the passage cited for its when was found
 *  not to give it, and no other that may (`isDayUnfound` of `substrate/time`); the ids of what was merged into it; and
 *  what the call is told went from it. Each is as the call reads the event. */
export type EventRests = {
  readonly governing: AttestationId | null;
  readonly status: EventStatus | null;
  readonly statusBy: AttestationId | null;
  readonly putOff: boolean;
  readonly isDayUnfound: boolean;
  readonly aliases: Event["aliases"];
  readonly removed: Event["removed"];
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

export const eventRests = (state: ObligationsState, ctx: CallContext, event: Event): EventRests => ({
  governing: event.attestations.find((one) => one.governs)?.id ?? null,
  status: event.status,
  statusBy: event.statusBy,
  putOff: event.putOff,
  isDayUnfound: isDayUnfound(state.time, ctx, event),
  aliases: event.aliases,
  removed: event.removed,
});

/** A recurrence expanded over the window's days. */
export const expansion = (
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

/** The inclusive local days an obligation's trigger is looked for in; and, where they go on past the present, the day it
 *  falls on, after which a recurrence is expanded apart, so that what is ahead takes none of the bounds of what was. */
export type Days = { readonly from: string; readonly to: string; readonly today?: string };

/** The windows a recurrence is expanded in to cover the days. */
// canon:e8d7zz — A recurrence is expanded within bounds: at most 24 months or 500 instances
function expandedIn({ from, to, today = to }: Days): readonly (readonly [string, string])[] {
  if (to <= today) return [[from, to]];
  const out: (readonly [string, string])[] = from <= today ? [[from, today]] : [];
  for (let first = later(from, addDays(today, 1)); first <= to; first = addDays(first, PIECE_DAYS)) {
    const last = addDays(first, PIECE_DAYS - 1);
    out.push([first, last < to ? last : to]);
  }
  return out;
}

/** Whether the obligation gives instances: under a power nothing is owed, whatever sets it off, so it gives none by any
 *  door. A prohibition gives them, though nobody owes one: what set it off is told, and never that it is met or late. */
// canon:a1s848 — Power
export const isOwed = ({ modality }: Pick<ObligationFields, "modality">): boolean => modality !== "power";

/** Whether it is a duty, which alone falls due: what may not be done is owed on no day. */
export const isDuty = ({ modality }: Pick<ObligationFields, "modality">): boolean => modality === "duty";

/** Whether it says what must not be done, which nothing meets. */
export const isProhibition = ({ modality }: Pick<ObligationFields, "modality">): boolean => modality === "prohibition";

/** How an instance of a prohibition stands, by no day, match or calculation: nothing shows whether it was kept. */
// canon:8ghvb1 — Undetermined is a first-class answer
const KEPT_UNTOLD = {
  state: "undetermined",
  reason: "kept_untold",
  match: null,
  evidence: null,
  dated: [],
  isMetUnfound: false,
} as const;

/** What an obligation's trigger gives over some days: its instances, the sources that could not answer, and what each
 *  event's rests on beside its date. */
export type Triggers = {
  readonly items: readonly OccurrenceTrigger[];
  readonly unread: readonly SourceUnread[];
  readonly resting: ReadonlyMap<string, EventRests>;
};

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
  days: Days,
  events: EventsRead = "paged",
  withUndated = true,
): Promise<Triggers> {
  const { from, to } = days;
  const t = fields.trigger;
  const items: OccurrenceTrigger[] = [];
  const unread: SourceUnread[] = [];
  const resting = new Map<string, EventRests>();
  if (!isOwed(fields)) return { items, unread, resting };
  const take = (event: Event): void => {
    items.push(eventTrigger(event));
    resting.set(event.id, eventRests(state, ctx, event));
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
        if (event.kind === t.eventKind && isPlacedIn(event, from, to) && namesEntity(event, ids))
          take({ ...event, aliases: allIdsOf(state, ctx, event) });
      if (read.value.next === null) break;
      after = read.value.next;
    }
  } else if (t.kind === "recurrence") {
    for (const [first, last] of expandedIn(days)) {
      const expanded = expansion(t, first, last);
      if ("refused" in expanded || "undetermined" in expanded) {
        unread.push({ source: "recurrence", why: "refused", code: null });
        break;
      }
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

/** Whether an instance lies in the days, or is placed nowhere. */
export const isWithin = ({ when }: OccurrenceTrigger, { from, to }: Days): boolean => inWindow(when, from, to);

/** Whom the documents that attest an event, or say its status, are limited to. A split may have left the attestation of
 *  its status with the other event. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function limitsOfEvent(state: ObligationsState, { attestations, statusBy }: Event): LimitedTo {
  const by = new Set([...attestations.map((one) => one.id), ...(statusBy === null ? [] : [statusBy])]);
  return [...by].flatMap((one) => limitedTo(state.time, one));
}

/** Those limits of an event (`own`), and beside them those of every other attestation of it that the record still holds the
 *  documents of: what was withdrawn of it is limited as it was, and whoever could see that reads the event otherwise than
 *  whoever sees only what stands. Read with a sight of the whole record; or with none (`null`), and then those of what is
 *  gone count too, since whoever saw that hears still of what was matched by it. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function limitsOnce(state: ObligationsState, whole: CallContext | null, id: string, own: LimitedTo): LimitedTo {
  const held = eventAttestedOnce(state.time, id as Id<string>).filter((on) =>
    on.every((one) => whole === null || state.sees(whole, one)),
  );
  const known = new Set(own.map((one) => canonical(one)));
  const others = held.flat().flatMap((one) => limitedTo(state.time, one));
  const beside = new Map(others.map((one) => [canonical(one), one]));
  return [...own, ...[...beside].flatMap(([key, one]) => (known.has(key) ? [] : [one]))];
}

/** Whether what was recorded of an event was withdrawn, for a call that could see it and sees nothing else of it. */
export const isWithdrawn = (state: ObligationsState, ctx: CallContext, id: string): boolean =>
  eventWithdrawn(state.time, ctx, id).length > 0;

/** One instance of a trigger, with what an event's rests on beside its date, or why it could not be read. */
export type Instance =
  { readonly trigger: OccurrenceTrigger; readonly resting: EventRests | null } | { readonly unread: SourceUnread };

/** Every instance of the obligation's trigger in the window by its reference, in the order of those, and the reading of
 *  one, `null` for a reference that is of no instance there after all; for the consumer, which takes them in parts. An
 *  event trigger's are named by the links to its entity alone, none cut, and each is read only as its part comes, one
 *  outside the window too where a document of it is limited to somebody, whose day may be another; any
 *  other source answers its whole window at once. */
// canon:rw0sg1 — Nothing in a dimension may slow members' everyday reads and acts
export async function instancesOf(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  fields: ObligationFields,
  days: Days,
): Promise<{
  readonly refs: readonly string[];
  readonly read: (ref: string) => Instance | null;
  readonly unread: SourceUnread | null;
}> {
  const t = fields.trigger;
  if (t.kind !== "event" || !isOwed(fields)) {
    const { items } = await triggersOf(state, ctx, obligation, fields, days, "concerning");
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
    if (event.value.kind !== t.eventKind || !namesEntity(event.value, ids)) return null;
    if (!isWithin(eventTrigger(event.value), days) && limitsOfEvent(state, event.value).length === 0) return null;
    return { trigger: eventTrigger(event.value), resting: eventRests(state, ctx, event.value) };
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
  const ask = dueAsked(fields, trigger);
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
      const jurisdiction = state.jurisdiction();
      const bare = civilDue({ basis: "rule", rule: { rule: ask.rule }, anchor, jurisdiction, level: "unknown" });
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

/** Whether the latest day that a due date may be has no end, as where the office's closed days aren't known: nothing comes
 *  overdue by such a one. */
// canon:rctqk2 — Where the due date is uncertain, an occurrence is overdue only after the latest candidate date
export function isEndless(due: ReturnType<typeof dueValue>): boolean {
  const last = due !== null && typeof due === "object" && "candidates" in due ? due.candidates.at(-1) : undefined;
  const span = last === undefined ? null : bounds(last);
  return span !== null && !("refused" in span) && span.latest === null;
}

/** The moment at which a due date comes, in milliseconds: the start of the date, or of the earliest day it may fall on;
 *  `null` where it is none. */
export function comesAt(answer: DueDate): number | null {
  const value = dueValue(answer);
  if (value === null) return null;
  let first = Number.POSITIVE_INFINITY;
  for (const one of typeof value === "object" && "candidates" in value ? value.candidates : [value]) {
    const span = bounds(one);
    if ("refused" in span || span.earliest === null) return null;
    first = Math.min(first, Date.parse(span.earliest));
  }
  return first;
}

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
  if (typeof due !== "object" || !("candidates" in due)) return { state: "undetermined", reason: "order_unsettled" };
  return { state: "undetermined", reason: isEndless(due) ? "due_not_computed" : "due_between_days" };
}

/** A date something is met on, with the events it was read from and what each read rests on; and whether the passage cited
 *  for the day of one of these was found not to give it; or that of one alone that isn't the last, by which it is no less
 *  late; or that it has none since what was recorded of an event that gave it was withdrawn. */
type DatedRead = {
  readonly when: AsJson<DateTime> | null;
  readonly from: readonly DatedBy[];
  readonly isDayUnfound: boolean;
  readonly isLastFound?: boolean;
  readonly isWithdrawn?: true;
};
const UNDATED: DatedRead = { when: null, from: [], isDayUnfound: false };
const WITHDRAWN: DatedRead = { ...UNDATED, isWithdrawn: true };
const datedOn = (state: ObligationsState, ctx: CallContext, event: Event): DatedRead => ({
  ...{ when: placeOf(event), from: [datedBy(event)], isDayUnfound: isDayUnfound(state.time, ctx, event) },
});

/** The date a money fact is placed at: the first dated event it concerns, nowhere while that event is put off or once
 *  it is canceled, else its own period; but nowhere where what was recorded of an event that it concerns was withdrawn
 *  that comes before that one, or where there is none, since neither its period nor a later event says the day that it was
 *  paid on. The fact itself may be read by another sight (`by`) than its events; an event that the fact was kept by under
 *  an id that the call didn't know, and that it sees as one with another since, dates it for that sight alone. */
// canon:0sqc31 — Nothing is owed for a meeting that did not happen
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function factDate(state: ObligationsState, ctx: CallContext, fact: MoneyFactId, by = ctx): DatedRead {
  const read = factOf(state.money, by, fact);
  if (!read.ok) return UNDATED;
  const withdrawn = concernsWithdrawn(state.money, ctx, fact);
  const own = by === ctx ? read : factOf(state.money, ctx, fact);
  for (const target of read.value.concerns) {
    if (!target.startsWith("EVT-") || (own.ok && !own.value.concerns.includes(target))) continue;
    const event = eventOf(state.time, ctx, target);
    if (!event.ok || event.value.when === null) continue;
    return withdrawn.every(({ before }) => before.includes(target)) ? datedOn(state, ctx, event.value) : WITHDRAWN;
  }
  if (withdrawn.length > 0) return WITHDRAWN;
  const { period, inText, beneath } = read.value;
  return { ...UNDATED, when: period.period, isDayUnfound: (inText ?? beneath)?.period === false };
}

/** The date the money facts of a payment discharge it on, the latest of their own dates; `null` where one is placed
 *  nowhere. */
// canon:rqr2w3 — A pay obligation cites money facts, and its discharge is recorded
function paymentDate(
  state: ObligationsState,
  ctx: CallContext,
  facts: readonly MoneyFactId[],
  by: CallContext,
): DatedRead {
  let latest: { readonly at: number; readonly when: AsJson<DateTime> } | null = null;
  const from: DatedBy[] = [];
  let [isUnfound, isLastFound] = [false, false];
  for (const fact of facts) {
    const read = factDate(state, ctx, fact, by);
    from.push(...read.from);
    isUnfound ||= read.isDayUnfound;
    if (read.isWithdrawn === true) return { ...WITHDRAWN, from };
    if (read.when === null) return { ...UNDATED, from };
    const span = bounds(read.when);
    if ("refused" in span || span.latest === null) return { ...UNDATED, from };
    const at = Date.parse(span.latest);
    if (latest === null || at > latest.at) {
      latest = { at, when: read.when };
      isLastFound = !read.isDayUnfound;
    } else if (at === latest.at) isLastFound ||= !read.isDayUnfound;
  }
  return { when: latest?.when ?? null, from, isDayUnfound: isUnfound, isLastFound };
}

/** What a match names, but for an exception, which every sight sees; with when it was made, where that is known. */
type Named = Pick<Match, "event" | "payment"> & { readonly at?: Instant };

/** The date a match meets its occurrence on: its event's, or its payment's, whose facts may be read by another sight
 *  (`by`) than what dates them. */
export function matchDate(state: ObligationsState, ctx: CallContext, match: Named, by = ctx): DatedRead {
  if (match.event === null) return paymentDate(state, ctx, match.payment ?? [], by);
  const event = eventOf(state.time, ctx, match.event);
  if (event.ok) {
    const isJoined = event.value.aliases.some((one) => one.startsWith("EVT-"));
    return isJoined && isLost(state, ctx, match) ? WITHDRAWN : datedOn(state, ctx, event.value);
  }
  return isWithdrawn(state, ctx, match.event) ? WITHDRAWN : UNDATED;
}

/** Whether the call may see what a match names: its event, by a paper that it had when the match was made, or every money
 *  fact it pays with, each of which it could read then (`factWasSeen`). An event of which what the call saw was withdrawn counts, also once another was joined into it
 *  (`isLost`), so that the match stands until a member puts it right. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function matchSeen(state: ObligationsState, ctx: CallContext, match: Named): boolean {
  if (match.event !== null)
    return (
      ((eventOf(state.time, ctx, match.event).ok || isWithdrawn(state, ctx, match.event)) &&
        wasSeen(state, ctx, match.event, match.at ?? null)) ||
      isLost(state, ctx, match)
    );
  if (match.payment !== null)
    return match.payment.every((fact) => factWasSeen(state, ctx, fact, match.at ?? null) === true);
  return true;
}

/** By which sight a reading asks of a match: its own; or, where whom the match is limited to can't be told, that of the
 *  whole record, and none (`null`) for a reading of who doesn't see it. */
export type MatchSight = (match: Named) => CallContext | null;

/** What governs of an occurrence's matches, by their rows, for a call, whose sight of what each names may be another. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function governingFor(
  state: ObligationsState,
  ctx: CallContext,
  of: Occurring,
  all: readonly Row[],
  isSeen: (match: Match) => boolean,
): Governing {
  const { rows, corrects } = rowsFor(state, ctx, of, all);
  return governingOf(rows, isSeen, corrects);
}

/** What governs an occurrence as known at the instant (`governingOf`), of the matches made on or before it. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
export const governingMatch = (state: ObligationsState, ctx: CallContext, of: Occurring, asOf: string): Governing =>
  governingFor(state, ctx, of, matchRows(state, of, asOf), (match) => matchSeen(state, ctx, match));

/** An occurrence before what was recorded of it is read, which only whoever answers it does. */
type Untraced = Omit<Occurrence, "transitions">;
export const traced = (
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  occurrence: Untraced,
): Occurrence => ({ ...occurrence, transitions: transitionsFor(state, ctx, obligation, occurrence.key) });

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
    .flatMap((row) => seen(row) ?? []);
}

/** What a source answers of one calculation, with the source's name. */
export type Measured = { readonly source: string } & MeasuredEvidence;

/** The moment by which what a calculation measures was surely so; the last of all where it says none. */
function surelyBy({ when }: MeasuredEvidence): number {
  const span = when === null ? null : bounds(when);
  return span === null || "refused" in span || span.latest === null
    ? Number.POSITIVE_INFINITY
    : Date.parse(span.latest);
}

/** The measured evidence registered sources answer for an occurrence, by the day that each measures, so that of several
 *  that meet it the first in time counts, and none is called late beside one in time; with what the call is told went of
 *  it, and the names of those read and those that refused. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
export function evidenceFor(
  state: ObligationsState,
  ctx: CallContext,
  ask: EvidenceAsk,
): {
  readonly evidence: readonly Measured[];
  readonly removed: readonly RemovedNote[];
  readonly read: readonly string[];
  readonly unread: readonly SourceUnread[];
} {
  const evidence: Measured[] = [];
  const removed: RemovedNote[] = [];
  const read: string[] = [];
  const unread: SourceUnread[] = [];
  for (const [name, source] of [...state.slots.evidence].sort(([a], [b]) => (a < b ? -1 : 1))) {
    const answered = source(ctx, ask);
    if (!answered.ok) {
      unread.push({ source: name, why: "refused", code: answered.code });
      continue;
    }
    read.push(name);
    removed.push(...answered.value.removed);
    for (const one of answered.value.evidence) evidence.push({ source: name, ...one });
  }
  const inTurn = evidence.map((one) => [surelyBy(one), one] as const).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return { evidence: inTurn.map(([, one]) => one), removed, read, unread };
}

/** A calculation as an occurrence answers it. An event that it goes by of which all that the call saw was withdrawn is left
 *  out once another was joined into it: its id is that other's to the call since (`isLost`), which wasn't withdrawn. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function evidenceTold(
  state: ObligationsState,
  ctx: CallContext,
  { stalings: _, withheld: __, withdrawn = [], ...one }: Measured,
): Occurrence["evidence"][number] {
  const told = withdrawn.filter((event) => !eventOf(state.time, ctx, event).ok);
  return told.length === 0 ? one : { ...one, withdrawn: told };
}

/** Whether a calculation would say that the duty's own rule was met, but for an event of which what the call saw was
 *  withdrawn. */
const isByWithdrawn = ({ withdrawn = [] }: MeasuredEvidence): boolean => withdrawn.length > 0;

/** Whether a calculation may say of a duty that it was met, or that this can't be told. */
export const mayDecide = ({ current, when, meets }: MeasuredEvidence): boolean =>
  current && when !== null && meets !== false;

/** The measured evidence that counts, where no match governs: of what is current and dated, the first by which the duty's
 *  own rule is met; else the first that would say so but for an event that was withdrawn, since a figure that was never
 *  judged by the rule mustn't hide the one that met the duty; else the first of which it can't be told whether it is enough.
 *  One that says that the rule isn't met leaves the duty as it is without it. */
// canon:kqg8pf — A measured occurrence may cite a calculation as its evidence
// canon:8ghvb1 — Undetermined is a first-class answer
export function countedOf<E extends MeasuredEvidence>(evidence: readonly E[]): E | undefined {
  const told = evidence.filter(mayDecide);
  return told.find((one) => one.meets === true) ?? told.find(isByWithdrawn) ?? told[0];
}

/** The rule by which alone a calculation meets the duty: that of its source, where it is a law or an order, for the body
 *  that owes it. */
export const ruleOf = ({ source, obligor }: ObligationFields): EvidenceAsk["rule"] =>
  source.kind === "norm" || source.kind === "court" ? { norm: source.norm, path: source.path, body: obligor } : null;

/** The days of which one sets an occurrence off, for whether its source was in force then: its trigger's or, where the due
 *  date comes first, that, since what is to be done before a meeting is owed before it, or not at all. `null` where the
 *  trigger has none: what is due by a stated day may have been set off long before it, while its source stood. */
// canon:vvsgb4 — An occurrence is dated from an event's own date, never from when the team captured a document
export function setOffOn({ when }: OccurrenceTrigger, answer: DueDate): Band | null {
  if (when === null) return null;
  const due = dueDays(answer);
  const day = dayBand(when);
  if (due === null) return day;
  const lasts = [day.latest, due.latest].filter((one) => one !== null).sort();
  return { earliest: leastOf([day.earliest, due.earliest]), latest: lasts[0] ?? null };
}

/** The days a due date may fall on; `null` where there is none. */
export function dueDays(answer: DueDate): Band | null {
  const value = dueValue(answer);
  const dues = value === null ? [] : typeof value === "object" && "candidates" in value ? value.candidates : [value];
  if (dues.length === 0) return null;
  const last = dues.map((one) => dayBand(one).latest);
  return {
    earliest: leastOf(dues.map((one) => dayBand(one).earliest)),
    latest: last.includes(null) ? null : (last.sort().at(-1) ?? null),
  };
}

/** The first of some days, `null` where one of them may be any day before. */
const leastOf = (days: readonly (string | null)[]): string | null =>
  days.includes(null) ? null : ([...days].sort()[0] ?? null);

/** What a version's row says of whether the passage cited for its stated day gives it. */
const dueSaid = (state: ObligationsState, obligation: string, version: number): unknown =>
  state.rows(sql`SELECT due_in_text FROM ${VERSION} WHERE obligation = ${obligation} AND version = ${version}`)[0]
    ?.due_in_text;

/** What answers, for one obligation, whether its source was in force on the day that sets an occurrence off, and whether
 *  it had ended before what that starts is due. */
export type SourceForce = ForceReader;

/** Whether what a trigger gives is known to be no occurrence: its event lies outside the condition, or the obligation's
 *  source wasn't in force on the day that would set it off. */
// canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export function isNotOwed(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
  resting: EventRests | null,
  force: SourceForce,
): boolean {
  if (liesOf(state, ctx, fields, trigger, resting)?.lies === "outside") return true;
  if (fields.source.kind !== "norm" && fields.source.kind !== "court") return false;
  const days = setOffOn(trigger, dueOf(state, ctx, fields, trigger, resting).due);
  return days !== null && force(days).holds === "no";
}

/** How what a trigger gave stands, by one reading of the obligation's source, of the amounts held of its event and of what met it: why it
 *  is no occurrence, where it is none (`none`: its event lies outside the condition, or the source wasn't in force on the
 *  day); the state that its dates and what met it give, or that its amount can't be told (`byAmount`); whether the source
 *  had ended before it was due, or had, but that what met it was in time (`openByMet`); what the source answered of
 *  the day; and what of its matches and its evidence its state rests on, one of these at most. */
export type Standing = {
  readonly none: "outside" | "source" | null;
  readonly stands: OccurrenceState;
  readonly reason: UndeterminedReason | null;
  readonly byAmount: boolean;
  readonly sourceEnded: SourceEnded | null;
  readonly openByMet: boolean;
  readonly inForce: ReturnType<SourceForce>["read"];
  readonly holds: ReturnType<SourceForce>["holds"];
} & Pick<Rests, "match" | "evidence"> & { readonly dated: readonly DatedBy[] };

/** One occurrence as of the instant, and the sources that could not be read while deriving it. Where its event lies
 *  outside the trigger's condition, or else its source is known not to have been in force on the day that sets it off, it
 *  is none (`none`), and what is derived says that nothing is owed. Where it can't be told how its event lies it is
 *  undetermined, whatever met it, unless nothing is owed either way: its event was canceled, or its source ended first.
 *  Where it can't be told whether the source was in force that day it stands as its dates and what met it say, and its
 *  derivation says beside it that it can't, with why: a deadline is never dropped for want of a record of its source, since "overdue" only asks. Where the
 *  source is known to have ended before the due date, on every day that this may be, and by the instant, nothing is owed
 *  any more, and the derivation says the last day it was in force; but what was met stays met. Once the obligation is
 *  withdrawn, nothing falls due after that: whether it is overdue, or its source ended first, is asked of that instant, and
 *  what met it late stands as it did then, unless it was overdue by then. By a day that the passage cited for it was found
 *  not to give (`DueInText`), be it that of the event it is counted from or that met it, nothing is overdue, met or met
 *  late: once it comes to that, it can't be told; nor can it, by the first two, once its source has ended, whether that
 *  was before it was due. Nor is it called late where what was recorded was withdrawn of an event that says when it was
 *  met, or by which a calculation would say that it was, or, where its source isn't surely in force, of one behind that:
 *  that too can't be told (`event_withdrawn`); nor by a payment with an amount that wasn't found in its passage
 *  (`paid_amount_not_found`). One of a prohibition is never pending, met, met late or overdue (`KEPT_UNTOLD`). */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
// canon:8ghvb1 — Undetermined is a first-class answer
export function deriveOccurrence(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  version: number,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
  asOf: Instant,
  force: SourceForce,
  resting: EventRests | null,
  withdrawnAt: string | null,
  /** By whose sight the evidence is read, where a reading chooses of the whole record's (`by`). */
  evidenceBy = ctx,
): {
  readonly occurrence: Untraced;
  readonly none: Standing["none"];
  /** How its event lies to its trigger's condition, as the call sees the amounts held of it. */
  readonly lies: Lies | null;
  /** How it stands by another reading of the source, of its event's amounts, of its matches and of its evidence. */
  readonly by: (
    force: SourceForce,
    lies: Lies | null,
    own: CallContext,
    sight: MatchSight,
    evidence: readonly Measured[],
  ) => Standing;
  /** The evidence as it was read, with what makes any of it stale, which no occurrence answers. */
  readonly evidenceHeld: readonly Measured[];
  /** What the sources of evidence were asked. */
  readonly ask: EvidenceAsk;
  readonly unread: readonly SourceUnread[];
  /** What it rests on by every reading alike. */
  readonly rests: Omit<Rests, "match" | "dated" | "evidence">;
  /** Every match made of it, whoever sees it, corrected or taken back or not. */
  readonly matches: readonly Match[];
} {
  const until = withdrawnAt !== null && Date.parse(withdrawnAt) < Date.parse(asOf) ? (withdrawnAt as Instant) : asOf;
  const key = occurrenceKeyOf(obligation as ObligationId, trigger.kind, trigger.ref);
  const { due, reason: dueReason } = dueOf(state, ctx, fields, trigger, resting);
  // Every match, since one derivation may serve several readings: what each may hear of is asked of each (`datesBy`).
  const of: Occurring = { obligation, trigger, resting };
  const rows = matchRows(state, of, asOf);
  const ask: EvidenceAsk = {
    obligation: obligation as ObligationId,
    version,
    occurrence: key,
    trigger,
    due: due as unknown as AsJson<DueRead>,
    rule: ruleOf(fields),
  };
  const { evidence, removed, read, unread } = evidenceFor(state, evidenceBy, ask);
  const isDueUnfound =
    dueInTextOf(fields, dueSaid(state, obligation, version)).dueInText === false ||
    (resting?.isDayUnfound === true && timedFromTrigger(fields.due));
  /** What the matches that a sight sees, or else the evidence given, make of it by its dates, those of what dates a match by
   *  the reading's own (`own`). What a match names counts once it has surely happened by the instant (`matchCame`): until
   *  then what is due stands as without it, evidence that meets it counting meanwhile; and once it is overdue and it can't
   *  be told whether that happened, it isn't known whether it was met. By a payment with an amount that wasn't found it is
   *  neither met nor late: once it is overdue, only what is measured to meet it in time says that it was met. */
  // canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
  const datesBy = (own: CallContext, sight: MatchSight, evidence: readonly Measured[]) => {
    const governing = governingFor(state, own, of, rows, (one) => {
      const by = sight(one);
      return by !== null && matchSeen(state, by, one);
    });
    const { match } = governing;
    const came: Came = match === null ? "no" : matchCame(state, own, match, asOf, sight(match) ?? own);
    const isMet = match !== null && came === "yes";
    const on = {
      ...{ governing, isMet, match: isMet ? matchRests(match) : null, evidence: null, dated: [], met: null },
      isMetUnfound: false,
    };
    // canon:0sqc31 — Nothing is owed for a meeting that did not happen
    if ("nothingOwed" in due) return { ...on, match: null, state: "discharged", reason: null } as const;
    if (match !== null && match.exception !== null) return { ...on, state: "discharged", reason: null } as const;
    const counted = isMet ? undefined : countedOf(evidenceAsOf(state, evidence, asOf));
    const measured = counted?.meets === true ? counted : undefined;
    const restOn = (one: Measured) => ({ source: one.source, calculation: one.calculation, ask });
    const read =
      isMet && match !== null
        ? matchDate(state, own, match, sight(match) ?? own)
        : measured === undefined
          ? null
          : { ...UNDATED, when: measured.when };
    const value = dueValue(due);
    const met = read === null ? null : metState(read.when, due, dueReason);
    const its = {
      ...on,
      dated: read?.from ?? [],
      evidence: measured === undefined ? null : restOn(measured),
      isMetUnfound: read !== null && read.isDayUnfound && !(met?.state === "met_late" && read.isLastFound === true),
    };
    // What was still to come when the obligation was withdrawn is called late by nothing that was done, or found, since.
    const isLateSince =
      met?.state === "met_late" &&
      until !== asOf &&
      value !== null &&
      overdueOn({ due: value, at: until, side: "body" }) !== "overdue";
    // One that is late by a calculation may have been met in time by what the match names.
    const isUntoldLate = (came === "withdrawn" || came === "unfound") && met?.state === "met_late";
    if (read !== null && met !== null && !isLateSince && !isUntoldLate) return { ...its, met: read.when, ...met };
    if (value === null) return { ...its, state: "undetermined", reason: dueReason ?? "due_not_computed" } as const;
    const over = overdueOn({ due: value, at: until, side: "body" });
    if (over === "not_overdue") return { ...its, state: "pending", reason: null } as const;
    const isUntold = came === "withdrawn" || came === "unfound" || (came === "unsure" && measured === undefined);
    if (over === "overdue" && match !== null && isUntold) {
      const { from } = matchDate(state, own, match, sight(match) ?? own);
      const unsure = { ...on, match: matchRests(match, true), dated: from };
      const whys = { withdrawn: "event_withdrawn", unfound: "paid_amount_not_found", unsure: "match_unsure" } as const;
      const reason = whys[came];
      return { ...unsure, state: "undetermined", reason } as const;
    }
    // Once it was due, and not before, a figure that isn't judged by the duty's own rule makes it undetermined: until then
    // it is pending with it or without it.
    if (over === "overdue" && counted !== undefined && measured === undefined) {
      const evidence = { ...restOn(counted), bare: true as const };
      const reason = isByWithdrawn(counted) ? "event_withdrawn" : "measure_not_judged";
      return { ...its, evidence, state: "undetermined", reason } as const;
    }
    // An evidence source that could not be read might hold what meets it, so it is not said to be overdue.
    if (over === "overdue" && unread.length === 0) return { ...its, state: "overdue", reason: null } as const;
    if (over === "overdue") return { ...its, state: "undetermined", reason: "source_unread" } as const;
    const isBetween = typeof over === "object" && "code" in over && over.code === "possibly_overdue";
    return { ...its, state: "undetermined", reason: isBetween ? "due_between_days" : "due_not_computed" } as const;
  };
  const dates = datesBy(ctx, () => ctx, evidence);
  const today = dayOf(state, asOf);
  const days = setOffOn(trigger, due);
  const dueOn = dueDays(due);
  const dueFrom = dueOn?.earliest ?? null;
  /** Whether what was recorded was withdrawn of an event behind the source's answer, where that isn't surely that it was in
   *  force on the days that set the duty off and on its due day. */
  const isSourceWithdrawn = (reader: SourceForce): boolean =>
    [days, dueOn].some((on) => on !== null && reader.withdrawn(on));
  // canon:gswtca — An obligation may state limits for an amount, and then only an event within them sets it running
  const by = (reader: SourceForce, lies: Lies | null, byDates: ReturnType<typeof datesBy>) => {
    const isUntoldKept = isProhibition(fields) && byDates.state !== "discharged";
    const { state: stands, ...met } = isUntoldKept ? { ...byDates, ...KEPT_UNTOLD } : byDates;
    const { read: inForce, holds: held } = reader(days ?? { earliest: today, latest: today });
    const holds = days === null ? "yes" : held;
    const none = lies?.lies === "outside" ? "outside" : holds === "no" ? "source" : null;
    const why = lies?.lies === "undetermined" && !("nothingOwed" in due) ? lies.why : null;
    const ended = none !== null || dueFrom === null ? null : reader.ended(dueFrom, dayOf(state, until));
    // What was met in time stays so, or would be so, if its amount were told to lie within.
    const wasMet = stands === "met";
    // canon:8ghvb1 — Undetermined is a first-class answer
    const isSettled = wasMet || stands === "met_late";
    const isByUnfound = isDueUnfound
      ? isSettled || stands === "overdue" || (ended !== null && stands === "pending")
      : met.isMetUnfound && isSettled;
    const isLate = stands === "overdue" || stands === "met_late";
    const isCalledLate = isLate && why === null && !isByUnfound && none === null && ended === null;
    const isWithdrawn = isCalledLate && isSourceWithdrawn(reader);
    return {
      none,
      stands: why === null && !isByUnfound && !isWithdrawn ? stands : "undetermined",
      reason: why ?? (isByUnfound ? "due_day_not_found" : isWithdrawn ? "event_withdrawn" : met.reason),
      byAmount: why !== null,
      sourceEnded: wasMet || isDueUnfound ? null : ended,
      openByMet: wasMet && ended !== null && !isDueUnfound,
      ...{ inForce, holds, match: met.match, evidence: met.evidence, dated: met.dated },
    } satisfies Standing;
  };
  const lies = liesOf(state, ctx, fields, trigger, resting);
  const { none, stands, reason, sourceEnded, inForce, holds } = by(force, lies, dates);
  const comesTo: OccurrenceState = none !== null || sourceEnded !== null ? "discharged" : stands;
  const { isMet } = dates;
  const { match, takenBack, read: matches } = dates.governing;
  const back = takenBack === null ? null : asStands(state, ctx, takenBack.match);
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
    ...(sourceEnded === null ? {} : { sourceEnded }),
    ...(lies === null ? {} : { heldAgainst: heldAgainst(lies) }),
  };
  return {
    occurrence: {
      key,
      trigger,
      triggerRemoved: resting?.removed ?? [],
      // Measured evidence counts only where no member's match does.
      matchRemoved: oneEach([...matchesRemoved(state, ctx, matches), ...(isMet ? [] : removed)]),
      due: due as unknown as DueRead,
      ...(isDueUnfound && dueAt !== null ? { isDueUnfound } : {}),
      state: comesTo,
      reason: comesTo === "undetermined" ? reason : null,
      met: comesTo === "met" || comesTo === "met_late" ? dates.met : null,
      match: match === null ? null : asStands(state, ctx, match),
      ...(takenBack === null || back === null ? {} : { matchTakenBack: { ...takenBack, match: back } }),
      // canon:m3nb22 — A count is a disclosure
      evidence: evidence.flatMap((one) => (one.withheld === true ? [] : [evidenceTold(state, ctx, one)])),
      derivation,
    },
    none,
    lies,
    by: (reader, lies, own, sight, evidence) => by(reader, lies, datesBy(own, sight, evidence)),
    evidenceHeld: evidence,
    ask,
    unread,
    matches: matchesOf(rows),
    rests: {
      triggerSource: fields.trigger.kind === "source" ? fields.trigger.source : null,
      concerning: fields.trigger.kind === "event" ? fields.trigger.entity : null,
      governing: resting?.governing ?? null,
      status: resting?.statusBy ?? null,
      ...("nothingOwed" in due ? { calledOff: true as const } : {}),
      force:
        fields.source.kind !== "norm" && fields.source.kind !== "court"
          ? null
          : days !== null
            ? { source: fields.source, days, holds, by: [], events: [] }
            : dueFrom === null
              ? null
              : { source: fields.source, days: { earliest: today, latest: today }, holds: "yes", by: [], events: [] },
    },
  };
}

/** Whether an obligation was withdrawn before the trigger, and before the due date of what it starts, where that comes
 *  first: such a trigger derives no occurrence. What fell due while the obligation stood is still derived. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
export function afterWithdrawal(
  state: ObligationsState,
  ctx: CallContext,
  fields: ObligationFields,
  trigger: OccurrenceTrigger,
  resting: EventRests | null,
  withdrawnAt: string | null,
): boolean {
  if (withdrawnAt === null || trigger.when === null || compare(trigger.when, withdrawnAt) !== "after") return false;
  const comes = comesAt(dueOf(state, ctx, fields, trigger, resting).due);
  return comes === null || comes > Date.parse(withdrawnAt);
}

/** The occurrences that what a held obligation's trigger gave started, as of the instant; apart, each event that its
 *  condition leaves out; and, of what is none for its source not having been in force, what was recorded of it all the
 *  same. */
// canon:0f52ww — Occurrences are derived on read, from the obligation's trigger, its source in force and the events that meet it
export function deriveAll(
  state: ObligationsState,
  ctx: CallContext,
  held: Held,
  { items, unread, resting }: Triggers,
  asOf: Instant,
): {
  readonly occurrences: readonly Occurrence[];
  readonly outside: readonly EventOutside[];
  readonly notOwed: readonly NotOwed[];
  readonly unread: readonly SourceUnread[];
  /** Whether every instance of the trigger was read, whatever evidence was not. */
  readonly whole: boolean;
} {
  const fields = fieldsOf(held);
  const id = text(held.row.id);
  const version = Number(held.row.version);
  const force = forceReader(state, ctx, fields);
  const withdrawnAt = textOrNull(held.row.withdrawn_at);
  const occurrences: Occurrence[] = [];
  const outside: EventOutside[] = [];
  const notOwed: NotOwed[] = [];
  const unreadAll: SourceUnread[] = [...unread];
  const seen = new Set<string>();
  for (const trigger of items) {
    const rests = resting.get(trigger.ref) ?? null;
    if (afterWithdrawal(state, ctx, fields, trigger, rests, withdrawnAt)) continue;
    const one = deriveOccurrence(state, ctx, id, version, fields, trigger, asOf, force, rests, withdrawnAt);
    if (seen.has(one.occurrence.key)) continue;
    seen.add(one.occurrence.key);
    const occurrence = traced(state, ctx, id, one.occurrence);
    if (one.none === "outside") {
      outside.push(outsideOf(occurrence));
      continue;
    }
    if (one.none !== null) {
      const { match, matchRemoved, transitions } = occurrence;
      if (match !== null || matchRemoved.length + transitions.length > 0) notOwed.push(notOwedOf(occurrence));
      continue;
    }
    occurrences.push(occurrence);
    for (const u of one.unread) if (!unreadAll.some((x) => x.source === u.source && x.why === u.why)) unreadAll.push(u);
  }
  return { occurrences, outside, notOwed, unread: unreadAll, whole: unread.length === 0 };
}

/** What was recorded of a trigger that gives no occurrence. */
// canon:nee22w — Matching an event to an occurrence is a member's act, recorded with who, when and why, and correctable by a later act that keeps the earlier one
const recordedOfNone = (one: Occurrence): Omit<NotOwed, "sourceInForce"> => ({
  key: one.key,
  trigger: one.trigger,
  triggerRemoved: one.triggerRemoved,
  matchRemoved: one.matchRemoved,
  match: one.match,
  transitions: one.transitions,
});
/** What is told of one that is none for its source not having been in force; and for its event lying outside. */
export const notOwedOf = (one: Occurrence): NotOwed => ({
  ...recordedOfNone(one),
  sourceInForce: one.derivation.sourceInForce,
});
export const outsideOf = (one: Occurrence): EventOutside => ({
  ...recordedOfNone(one),
  heldAgainst: one.derivation.heldAgainst?.facts ?? [],
});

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
