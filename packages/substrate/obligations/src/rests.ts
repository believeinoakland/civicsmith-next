// What a recorded change of state rests on beyond its obligation, and whether a call may see it. The consumer derives
// with the scheduler's sight, which is every project; a member reads a recorded change only where they may see all it
// rests on: the obligation, the occurrence's trigger (for an event, its event and that event's naming the entity), the
// governing match's event or money facts and the attestations that date it, the measured evidence that counted, the
// clauses a contract's period beside its source cites. What the source's in-force answer rested on says only
// which line of changes a reader goes by, and each is told what they read of the source themselves (`restsSeen`). A
// public document a hidden project captured is held team-wide and seen by all; what rests on confidential material or a
// project's own thinking is withheld.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, purgedBundle } from "@civicsmith/kernel-record";
import { sql } from "@civicsmith/kernel-store";
import { clauseAt } from "@civicsmith/substrate-contracts";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import {
  type AttestationId,
  type Event,
  type EventId,
  eventOf,
  type LimitedTo,
  limitedTo,
} from "@civicsmith/substrate-time";
import type {
  ChangeLimits,
  Derivation,
  EvidenceAsk,
  InForceRead,
  Match,
  ObligationId,
  OccurrenceKey,
  OccurrenceState,
  OccurrenceTrigger,
  Transition,
} from "../contract.ts";
import { factIn } from "./behind.ts";
import { type Force, type ForceReader, type ForceRests, forceReader, forceSeen, isToldOf } from "./force.ts";
import { type Gone, goneSeen, seenBy, seenHeld } from "./held.ts";
import { dayOf } from "./occurrences.ts";
import { canonical, dayBand, isObject, json, placeless, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { TRANSITION } from "./tables.ts";

/** An event that dates what is met, or leaves it undated, as read: the attestation that governed its when, and, where
 *  it was put off or canceled, the one that says so (each `null` where there was none). */
export type DatedBy = {
  readonly event: EventId;
  readonly governing: AttestationId | null;
  readonly putOffBy: AttestationId | null;
};

/** What of an event a call must see, beside the event, to see what was read from it: its naming the entity; the attestation
 *  that governed its when; and the one its status was read from. Each is `null` where it takes nothing more. */
export type EventBeside = {
  readonly entity: EntityId | null;
  readonly governing: AttestationId | null;
  readonly status: AttestationId | null;
};

/** What a derived state rests on beyond its obligation: the name of the trigger source that answered its trigger
 *  (`null` for a trigger of another kind); for an event trigger, the entity its event was read as concerning and the
 *  attestation that governed its when as read (`null` where none governed), and the attestation its status was read
 *  from (`null` where none stated one); the governing match's event or money facts (`null` where no match governs, or
 *  it names an exception); the events that dated that match (absent from changes recorded before it was kept); what it
 *  takes to see an event trigger beside the documents its day was read from (absent as those are); what its norm's
 *  in-force answer turned on (`null` for another source, and where no day sets it off); and the
 *  measured evidence that counted, with what its source was asked (`null` where none counted). Recorded with each
 *  change of state. */
export type Rests = {
  readonly triggerSource: string | null;
  readonly concerning?: EntityId | null;
  readonly governing?: AttestationId | null;
  readonly status?: AttestationId | null;
  readonly dated?: readonly DatedBy[];
  readonly eventBeside?: EventBeside | null;
  readonly force?: ForceRests | null;
  readonly match: { readonly event: EventId | null; readonly payment: readonly MoneyFactId[] | null } | null;
  readonly evidence: { readonly source: string; readonly calculation: string; readonly ask: EvidenceAsk } | null;
};

/** The ids an entity is known by to the call: the id held and the one entities answers it as, after a merge. */
export function entityIds(state: ObligationsState, ctx: CallContext, entity: string): ReadonlySet<string> {
  const found = entityOf(state.entities, ctx, entity);
  return new Set(found.ok ? [entity, found.value.id] : [entity]);
}

/** Whether an event, as the call sees it, names the entity: among the participants it may see, or in what an
 *  attestation it may see says the event concerns. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:vehp3e — Each participant cites the attestation that states it
export const namesEntity = (event: Event, ids: ReadonlySet<string>): boolean =>
  event.participants.some((one) => ids.has(one.entity)) || event.concerns.some((one) => ids.has(one));

/** Whether the call sees the attestation among the event's. */
const attested = (event: Event, attestation: AttestationId): boolean =>
  event.attestations.some((one) => one.id === attestation);

/** Whether the call sees the attestation an event's status was read from: among the event's, or as the one it reads the
 *  status from still, a split having left it with the other event. */
const statusSeen = (event: Event, status: AttestationId | null): boolean =>
  status === null || event.statusBy === status || attested(event, status);

/** What an event dates by, as the call reads it. */
export const datedBy = (event: Event): DatedBy => ({
  event: event.id,
  governing: event.attestations.find((one) => one.governs)?.id ?? null,
  putOffBy: event.putOff || event.status === "canceled" ? event.statusBy : null,
});

/** Whether the call sees an event with what was read from it: the attestations its when, and its status or its being put
 *  off or canceled, come from, and its naming the entity through a participant or a concern the call may see. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function eventSeen(
  state: ObligationsState,
  ctx: CallContext,
  id: string,
  { entity, governing, status }: EventBeside,
): boolean {
  const event = eventOf(state.time, ctx, id);
  return (
    event.ok &&
    (governing === null || attested(event.value, governing)) &&
    statusSeen(event.value, status) &&
    (entity === null || namesEntity(event.value, entityIds(state, ctx, entity)))
  );
}

/** What it takes to see what an event was read to date by. */
export const datedBeside = ({ governing, putOffBy }: DatedBy): EventBeside => ({
  entity: null,
  governing,
  status: putOffBy,
});

/** What a governing match rests on. */
export const matchRests = (match: Match | null): Rests["match"] =>
  match === null || (match.event === null && match.payment === null)
    ? null
    : { event: match.event, payment: match.payment };

/** Whether two records of what a state rests on name the same match. */
export const sameMatch = (a: Rests["match"], b: Rests["match"]): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The event and norm ids a source's in-force answer names, wherever in it they stand. */
export function idsIn(value: unknown, out: string[] = []): string[] {
  if (typeof value === "string") {
    if (value.startsWith("EVT-") || value.startsWith("STD-")) out.push(value);
  } else if (Array.isArray(value)) for (const one of value) idsIn(one, out);
  else if (isObject(value)) for (const one of Object.values(value)) idsIn(one, out);
  return out;
}

/** Whether the call may see an occurrence's trigger: an event it may read, with the attestation that governed its when
 *  as recorded, naming the entity it was read as concerning through a participant or a concern the call may see; or an item its source answers it; a date or a
 *  recurrence's instance rests on nothing beyond the obligation. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:rxzg3q — An event's "when" is derived from its governing attestation, rebuilt with every change to its attestations, and refused when stale
function triggerSeen(
  state: ObligationsState,
  ctx: CallContext,
  obligation: string,
  trigger: OccurrenceTrigger,
  rests: Rests,
): boolean {
  const name = rests.triggerSource;
  // The recorded trigger date and the due date counted from it come from the governing attestation as read, so the call
  // sees them only where it sees that attestation. So with its status, which a canceled or postponed event's state comes
  // from.
  // canon:0sqc31 — Nothing is owed for a meeting that did not happen
  if (trigger.kind === "event") {
    const { concerning = null, governing = null, status = null } = rests;
    return eventSeen(state, ctx, trigger.ref, { entity: concerning, governing, status });
  }
  if (trigger.kind !== "source") return true;
  const source = name === null ? undefined : state.slots.triggers.get(name);
  if (source === undefined) return false;
  // Asked for by its reference over every day: a request's date moves with its receipt, and an item sought where it
  // stood when the change was recorded would then read as one the call may not see.
  const ask = { obligation: obligation as ObligationId, from: "0001-01-01", to: "9999-12-31" };
  const read = source(ctx, { ...ask, ref: trigger.ref as Id<string> });
  return read.ok && read.value.some((one) => one.ref === trigger.ref);
}

/** Whether the call may see every clause a contract's period beside the in-force answer cites: the consumer reads the
 *  period with every project in sight, so a bound whose clause the call may not see withholds the change; but not where
 *  each document that the change's days were read from is seen, or is the text the obligation was adopted from and went
 *  from who could see it. */
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
// canon:te0cnm — An obligation adopted from the text of a norm or a contract stays once the team's copy of that text is expunged
function periodSeen(
  state: ObligationsState,
  ctx: CallContext,
  inForce: InForceRead,
  documents: readonly string[] | null,
  gone: ReturnType<Gone>,
): boolean {
  if (inForce.source !== "clause" || inForce.period === null) return true;
  const { start, end, longestExtension } = inForce.period;
  const isRead = [start, end, longestExtension].every(
    (bound) => bound.stated !== true || clauseAt(state.contracts, ctx, bound.cites).ok,
  );
  return isRead || (documents?.every((one) => state.sees(ctx, one) || goneSeen(state, ctx, gone, one)) ?? false);
}

/** The documents that a recorded change's days were read from; `null` where that wasn't kept. */
const documentsOf = (row: Record<string, unknown>): readonly string[] | null =>
  row.documents === null ? null : json(row.documents);

/** Whether the days a recorded change tells still stand where they were read, but for those of a text that the
 *  obligation was adopted from (`gone`). */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function daysStand(state: ObligationsState, row: Record<string, unknown>, gone: ReturnType<Gone>): boolean {
  const at = text(row.recorded_at) as Instant;
  return documentsOf(row)?.every((one) => gone.has(one) || state.standsIn(one, at)) ?? true;
}

/** What a derivation says of the source: its answer, and that it had ended before the due date. */
type OnSource = Pick<Derivation, "sourceInForce" | "sourceEnded">;

/** What the call is told of the source by a recorded change of state, where it may see what the change rests on, the
 *  obligation aside, and goes by it: the answer recorded, where it sees all that this turned on, else its own for the same
 *  days (`own`), whatever that is; `null` where it may not. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function restsSeen(
  state: ObligationsState,
  ctx: CallContext,
  row: Record<string, unknown>,
  gone: ReturnType<Gone>,
  own: OwnReading,
): OnSource | null {
  const documents = documentsOf(row);
  if (!daysStand(state, row, gone)) return null;
  const rests = json<Rests>(row.rests);
  if (rests.match !== null) {
    if (rests.match.event !== null && !eventOf(state.time, ctx, rests.match.event).ok) return null;
    for (const fact of rests.match.payment ?? []) if (!factOf(state.money, ctx, fact).ok) return null;
  }
  if (!(rests.dated ?? []).every((one) => eventSeen(state, ctx, one.event, datedBeside(one)))) return null;
  if (rests.evidence !== null) {
    const { source: name, calculation, ask } = rests.evidence;
    const source = state.slots.evidence.get(name);
    const read = source === undefined ? null : source(ctx, ask);
    if (read === null || !read.ok || !read.value.evidence.some((one) => one.calculation === calculation)) return null;
  }
  const { sourceInForce, sourceEnded } = json<OnSource>(row.derivation);
  const recorded = { sourceInForce, ...(sourceEnded === undefined ? {} : { sourceEnded }) };
  const force = rests.force ?? null;
  if (force === null)
    for (const id of idsIn(sourceInForce)) {
      const seen = id.startsWith("EVT-") ? eventOf(state.time, ctx, id).ok : normOf(state.norms, ctx, id as NormId).ok;
      if (!seen) return null;
    }
  if (!periodSeen(state, ctx, sourceInForce, documents, gone)) return null;
  if (!triggerSeen(state, ctx, text(row.obligation), json<OccurrenceTrigger>(row.trigger), rests)) return null;
  if (force === null) return recorded;
  if (!isToldOf(state, ctx, force, gone, (by) => leadsTo(state, ctx, row, gone, own, by))) return null;
  if (forceSeen(state, ctx, force, gone) === "seen") return recorded;
  const { sourceInForce: mine, sourceEnded: ended } = own(force, row);
  return {
    sourceInForce: "answer" in mine ? { ...mine, answer: { ...mine.answer, removed: [] } } : mine,
    ...(sourceEnded === undefined || ended === undefined ? {} : { sourceEnded: ended }),
  };
}

/** The word on its source that a recorded change rests on; `null` where it rests on none, or it wasn't kept. */
export const forceOf = (row: Record<string, unknown>): ForceRests | null =>
  json<Pick<Rests, "force">>(row.rests).force ?? null;

/** Whether a recorded change took an occurrence back, its source not having been in force on the day that set it off
 *  (`back`), or having ended before the due date (`ended`). */
export function takenBack(row: Record<string, unknown>): "back" | "ended" | null {
  const force = forceOf(row);
  return force?.holds === "no" ? "back" : force?.ended === true ? "ended" : null;
}

/** Whether a recorded change is one of those that the call goes by, and not one told to others alone (`ForceRests.to`). */
export function isTheirs(
  state: ObligationsState,
  ctx: CallContext,
  row: Record<string, unknown>,
  gone: ReturnType<Gone>,
  own: OwnReading,
): boolean {
  const force = forceOf(row);
  return force === null || isToldOf(state, ctx, force, gone, (by) => leadsTo(state, ctx, row, gone, own, by));
}

/** What a call reads itself of the source of a recorded change, for the same days: whether it held on them beside. */
type OwnReading = (rests: ForceRests, row: Record<string, unknown>) => OnSource & Pick<Force, "holds">;
/** Answers that, memoised for one read by the source. */
export function ownReading(state: ObligationsState, ctx: CallContext): OwnReading {
  const forces = new Map<string, ForceReader>();
  return ({ source, days }, row) => {
    const key = canonical(source);
    const force = forces.get(key) ?? forceReader(state, ctx, { source });
    forces.set(key, force);
    const { dueDate } = json<Derivation>(row.derivation);
    const dueFrom = dueDate === null ? null : dayBand(dueDate).earliest;
    const sourceEnded = dueFrom === null ? null : force.ended(dueFrom, dayOf(state, text(row.as_of)));
    const { read, holds } = force(days);
    return { sourceInForce: read, holds, ...(sourceEnded === null ? {} : { sourceEnded }) };
  };
}
/** Whether what a call reads of the source itself gives the state that a change records. What was met, or is owed by
 *  nobody for another reason, stays so though the source ended. */
// canon:xpbt1b — What would fall due after its source ended is no longer owed
function givesIt(row: Record<string, unknown>, { holds, sourceEnded }: ReturnType<OwnReading>): boolean {
  const took = takenBack(row);
  if (holds === "no" || took === "back") return holds === "no" && took === "back";
  const isEnded = sourceEnded !== undefined;
  return took === "ended" ? isEnded : !isEnded || row.state === "met" || row.state === "discharged";
}
/** Whether a recorded change is one to the call: it isn't what they were told last, having kept that while the answers said
 *  otherwise, and, where they go by their own reading (`by`), that gives its state. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
function leadsTo(
  state: ObligationsState,
  ctx: CallContext,
  row: Record<string, unknown>,
  gone: ReturnType<Gone>,
  own: OwnReading,
  by: "line" | "own",
): boolean {
  let told: string | null = null;
  const said = (one: Record<string, unknown>) => `${text(one.state)} ${takenBack(one)}`;
  const isNew = (one: Record<string, unknown>, force: ForceRests, how: "line" | "own") =>
    told !== said(one) && (how === "line" || givesIt(one, own(force, one)));
  const before = state.rows(
    sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${text(row.obligation)} AND occurrence = ${text(row.occurrence)} AND write_order < ${Number(row.write_order)} ORDER BY write_order`,
  );
  for (const one of before) {
    const force = forceOf(one);
    const isTold = force === null || isToldOf(state, ctx, force, gone, (how) => isNew(one, force, how));
    if (isTold && daysStand(state, one, gone)) told = said(one);
  }
  const force = forceOf(row);
  return force === null || isNew(row, force, by);
}

const withoutSource = ({ sourceInForce: _, sourceEnded: __, ...rest }: Derivation) => rest;

/** A recorded change as answered, with what the call is told of the source, each passage that went with a text its
 *  obligation was adopted from naming its document whole. */
const transitionOf = (row: Record<string, unknown>, gone: ReturnType<Gone>, onSource: OnSource): Transition => ({
  obligation: text(row.obligation) as ObligationId,
  occurrence: text(row.occurrence) as OccurrenceKey,
  state: text(row.state) as OccurrenceState,
  asOf: text(row.as_of) as Instant,
  at: text(row.recorded_at) as Instant,
  cause: text(row.cause) as Transition["cause"],
  derivation: placeless({ ...withoutSource(json<Derivation>(row.derivation)), ...onSource }, gone),
  by: text(row.author) as Transition["by"],
});

/** What reads a recorded change of state as the call may see it, `null` where it may not, memoised for one read by
 *  obligation. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export function transitionSight(
  state: ObligationsState,
  ctx: CallContext,
): (row: Record<string, unknown>) => Transition | null {
  const memo = new Map<string, Gone | null>();
  const own = ownReading(state, ctx);
  return (row) => {
    const obligation = text(row.obligation);
    let seen = memo.get(obligation);
    if (seen === undefined) {
      seen = seenHeld(state, ctx, obligation)?.gone ?? null;
      memo.set(obligation, seen);
    }
    if (seen === null) return null;
    const gone = seen(text(row.recorded_at) as Instant);
    const source = restsSeen(state, ctx, row, gone, own);
    return source === null ? null : transitionOf(row, gone, source);
  };
}

/** The limits of what nobody is taken to see. */
const NOBODY: LimitedTo = [[]];
/** What a change that nobody is taken to see is limited to. */
export const SEEN_BY_NOBODY: ChangeLimits = { limitedTo: NOBODY, item: null };
/** The limits on who may see a recorded change, by all that `transitionSight` judges, read with a sight of the whole
 *  record: a trigger source's item is named and not judged, and a matter's proceeding, an entity, limits no member. What
 *  can't be told is seen by nobody: so too, which of an event's attestations a reader has to see is not told apart, and
 *  each of them counts. The word on its source limits nobody, who reads their own in its place, but of a change told to
 *  whoever sees all that this turned on, an end of the source with it (`ForceRests.to`), or that both give again since the
 *  two parted: all that had parted them, and that the record's answer turned on, then counts. One told to the others is told to nobody here, since whom it leaves out no limit says. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function limitsOf(state: ObligationsState, whole: CallContext, row: Record<string, unknown>): ChangeLimits {
  const held = seenHeld(state, whole, row.obligation);
  const rests = json<Rests>(row.rests);
  const read = documentsOf(row);
  if (held === null || rests.evidence !== null || read === null) return SEEN_BY_NOBODY;
  // What went with a text is as limited as that text was, or as it is where it is held still.
  const under = (gone: ReturnType<Gone>) => (id: string) => {
    const went = gone.get(id);
    return went?.limitedTo ?? limitedTo(state.time, went?.document ?? (id as Id<string>));
  };
  const factUnder = (gone: ReturnType<Gone>) => (id: string) => {
    const documents = gone.has(id) ? [id] : factIn(state, whole, id);
    return documents.length === 0 ? NOBODY : documents.flatMap(under(gone));
  };
  const then = held.gone(text(row.recorded_at) as Instant);
  const by = under(then);
  const byEvent = (id: string): LimitedTo => {
    const event = eventOf(state.time, whole, id);
    return event.ok ? event.value.attestations.flatMap((one) => by(one.id)) : NOBODY;
  };
  const named = held.versions.flatMap(({ fields, at }): LimitedTo => {
    const gone = held.gone(at);
    const { held: documents, facts } = seenBy(state, () => whole, fields, gone);
    return [...documents.flatMap((id) => (id === null ? NOBODY : under(gone)(id))), ...facts.flatMap(factUnder(gone))];
  });
  const trigger = json<OccurrenceTrigger>(row.trigger);
  const force = rests.force ?? null;
  if (force?.to === "others") return SEEN_BY_NOBODY;
  // A document deleted since is seen by whom it was limited to, where that is told still, as `forceSeen` has it.
  const isTold = (id: string): boolean =>
    then.has(id) ||
    (id.startsWith("STD-")
      ? normOf(state.norms, whole, id as NormId).ok
      : bundleHeld(state.record, id as Id<string>) ||
        (!purgedBundle(state.record, id as Id<string>) && limitedTo(state.time, id as Id<string>).length > 0));
  const { parted = [], whole: turned = force } = force ?? {};
  const isForAll = force === null || (force.to === undefined && parted.length === 0);
  // Whoever sees all of that may have been told the same before, by a line that a part of the changes before it was kept
  // from, and is told nothing new: so what each of those turned on counts too.
  const before = isForAll
    ? []
    : state.rows(
        sql`SELECT rests FROM ${TRANSITION} WHERE obligation = ${text(row.obligation)} AND occurrence = ${text(row.occurrence)} AND write_order < ${Number(row.write_order)}`,
      );
  const parts = isForAll
    ? []
    : [force, ...parted, ...(turned === null ? [] : [turned]), ...before.flatMap((one) => forceOf(one) ?? [])];
  const turnedOn = [...new Set(parts.flatMap((part) => part.by))];
  // One with a word on its source kept says the same to whoever may not see what that names.
  const inForce =
    force === null ? idsIn(json<{ readonly sourceInForce: InForceRead }>(row.derivation).sourceInForce) : turnedOn;
  if (force !== null && !turnedOn.every((id) => id.startsWith("EVT-") || isTold(id))) return SEEN_BY_NOBODY;
  const dated = [...(rests.dated ?? []), ...parts.flatMap((part) => part.events)];
  const events = [
    ...[rests.match?.event ?? null, trigger.kind === "event" ? trigger.ref : null],
    ...[...dated.map(({ event }) => event), ...inForce.filter((id) => id.startsWith("EVT-"))],
  ];
  const statuses = [rests.status ?? null, ...dated.map(({ putOffBy }) => putOffBy)];
  const others = [...inForce.filter((id) => !id.startsWith("EVT-")), ...read];
  const limits = [
    ...named,
    ...[...new Set(events)].flatMap((id) => (id === null ? [] : byEvent(id))),
    ...statuses.flatMap((id) => (id === null ? [] : by(id))),
    ...others.flatMap(by),
    ...(rests.match?.payment ?? []).flatMap(factUnder(then)),
  ];
  return { limitedTo: limits, item: trigger.kind === "source" ? (trigger.ref as Id<string>) : null };
}
