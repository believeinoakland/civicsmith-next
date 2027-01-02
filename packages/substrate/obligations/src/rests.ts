// What a recorded change of state rests on beyond its obligation, and whether a call may see it. The consumer derives
// with the scheduler's sight, which is every project; a member reads a recorded change only where they may see all it
// rests on: the obligation, the occurrence's trigger (for an event, its event and that event's naming the entity), the
// governing match's event or money facts and the attestations that date it, the measured evidence that counted, the
// clauses a contract's period beside its source cites. What a member matched is asked by reading, so that whoever doesn't
// see it is told what the occurrence comes to without it (`Rests.told`). Of what the source's in-force answer
// rested on, and of the amounts held of its event, each is told what they read of these themselves (`restsSeen`), and the
// change where it is one to their reading (`Rests.told`). A
// public document a hidden project captured is held team-wide and seen by all; what rests on confidential material or a
// project's own thinking is withheld.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { bundleHeld, purgedBundle } from "@civicsmith/kernel-record";
import { type Row, sql } from "@civicsmith/kernel-store";
import { clauseAt } from "@civicsmith/substrate-contracts";
import { type EntityId, entityOf } from "@civicsmith/substrate-entities";
import { factOf, type MoneyFactId } from "@civicsmith/substrate-money";
import { type NormId, normOf } from "@civicsmith/substrate-norms";
import { setsOf } from "@civicsmith/substrate-obligation-forms";
import { lineSeenBy } from "@civicsmith/substrate-organisations";
import {
  type AttestationId,
  type Event,
  type EventId,
  eventOf,
  eventWithdrawn,
  type LimitedTo,
  limitedTo,
} from "@civicsmith/substrate-time";
import type {
  ChangeLimits,
  Derivation,
  EvidenceAsk,
  InForceRead,
  Match,
  ObligationFields,
  ObligationId,
  OccurrenceKey,
  OccurrenceState,
  OccurrenceTrigger,
  Transition,
  TransitionCause,
  TriggerCondition,
} from "../contract.ts";
import { factIn } from "./behind.ts";
import { evidenceAsOf, matchCame } from "./came.ts";
import { heldAgainst, idsOfEvent, type Lies, liesTo } from "./condition-read.ts";
import type { Occurring } from "./event-keys.ts";
import { type ForceReader, type ForceRests, forceReader, forceSeen, isToldOf } from "./force.ts";
import { type Gone, goneSeen, type Held, seenBy, seenHeld } from "./held.ts";
import { type LineBy, type LinesAbove, lineSeen, linesAbove, linesFound, officeCounted } from "./lines.ts";
import {
  countedOf,
  dayOf,
  eventRests,
  evidenceFor,
  governingMatch,
  isWithdrawn,
  limitsOnce,
  type MatchSight,
  matchDate,
  matchSeen,
} from "./occurrences.ts";
import { canonical, dayBand, isObject, json, placeless, text } from "./shapes.ts";
import type { ObligationsState } from "./state.ts";
import { SOURCE_SAID, TRANSITION } from "./tables.ts";
import { isCut, isPastApart, limitsTold, type Reader, type Told, toldIn, toldStill } from "./whom.ts";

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
 *  it names an exception), with when it was made, of money facts alone; or, marked so in changes recorded before each was told to those it is one for (`told`), those
 *  of one whose being taken back made the change, or of one of which it can't be told whether it had happened (`isUnsure`); the events that dated that match (absent from changes recorded before it was kept); what it
 *  takes to see an event trigger beside the documents its day was read from (absent as those are); what its norm's
 *  in-force answer turned on (`null` for another source, and where no day sets it off); where its trigger had a condition,
 *  that, how its event lay to it, and every money fact that this was judged by (`amounts`); the lines between offices by
 *  which the calendar of its due date was found, where that is counted at an office (`lines`, absent from changes recorded
 *  before it was kept); to whom the change is told,
 *  where not to all, by the reading that each has of the source, the amounts and what met it (`told`); that its event was canceled, so that nothing was owed whatever met it (`calledOff`); that the answer of its source, which
 *  decides nothing of it, is another to some, so that each is told their own beside it (`own`); that it was undetermined
 *  since some of the days that it may be due on had passed, and not the last (`between`); and the
 *  measured evidence that counted, with what its source was asked (`null` where none counted), and whether it was one that
 *  the duty's own rule doesn't judge (`bare`). Recorded with each change of state. */
export type Rests = {
  readonly triggerSource: string | null;
  readonly concerning?: EntityId | null;
  readonly governing?: AttestationId | null;
  readonly status?: AttestationId | null;
  readonly dated?: readonly DatedBy[];
  readonly eventBeside?: EventBeside | null;
  readonly force?: ForceRests | null;
  readonly amounts?: Pick<Lies, "lies" | "by"> & { readonly condition: TriggerCondition };
  readonly lines?: readonly LineBy[];
  readonly told?: Told;
  readonly calledOff?: true;
  readonly own?: true;
  readonly between?: true;
  readonly match: {
    readonly event: EventId | null;
    readonly payment: readonly MoneyFactId[] | null;
    readonly at?: Instant;
    readonly isTakenBack?: true;
    readonly isUnsure?: true;
  } | null;
  readonly evidence: {
    readonly source: string;
    readonly calculation: string;
    readonly ask: EvidenceAsk;
    readonly bare?: true;
  } | null;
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

/** Whether the call sees an event with what it was read to date by, or could until that was withdrawn: what was told by it
 *  stays told. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function datingSeen(state: ObligationsState, ctx: CallContext, one: DatedBy): boolean {
  if (eventSeen(state, ctx, one.event, datedBeside(one))) return true;
  const withdrawn = eventWithdrawn(state.time, ctx, one.event);
  const isOne = (by: AttestationId | null) => by === null || withdrawn.some(({ attestation }) => attestation === by);
  return withdrawn.length > 0 && isOne(one.governing) && isOne(one.putOffBy);
}

/** What a governing match rests on, marked where it can't be told whether that had happened. */
export const matchRests = (match: Match | null, isUnsure = false): Rests["match"] =>
  match === null || (match.event === null && match.payment === null)
    ? null
    : {
        ...{ event: match.event, payment: match.payment },
        ...(match.payment === null ? {} : { at: match.at }),
        ...(isUnsure ? { isUnsure } : {}),
      };

/** Whether two records of what a state rests on name the same match, whenever it was made: one made again is no change. */
export function sameMatch(a: Rests["match"], b: Rests["match"]): boolean {
  const named = (one: Rests["match"]) => JSON.stringify(one === null ? null : { ...one, at: undefined });
  return named(a) === named(b);
}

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

/** The documents that a recorded change's days, or what its source said, were read from; `null` where that wasn't kept. */
const documentsOf = (row: Record<string, unknown>): readonly string[] | null =>
  row.documents === null ? null : json(row.documents);

/** Whether the days a recorded change tells, or what one's source said, still stand where they were read, but for those of
 *  a text that the obligation was adopted from (`gone`). */
// canon:xr88q9 — What Civicsmith filled into a letter from a document goes once that document is expunged
export function daysStand(state: ObligationsState, row: Record<string, unknown>, gone: ReturnType<Gone>): boolean {
  const at = text(row.recorded_at) as Instant;
  return documentsOf(row)?.every((one) => gone.has(one) || state.standsIn(one, at)) ?? true;
}

/** What the source of a recorded change was read to say as that was recorded, with the documents it was read in; `null`
 *  where that went, or what it was read in stands no more. One recorded before that was kept apart has it in its own
 *  derivation, and goes with it. */
// canon:ar2gpe — A recorded change is never rewritten by a later capture, correction or rule change
function saidThen(
  state: ObligationsState,
  row: Record<string, unknown>,
  gone: ReturnType<Gone>,
): { readonly said: OnSource; readonly documents: readonly string[] | null } | null {
  const { sourceInForce, sourceEnded } = json<Partial<OnSource>>(row.derivation);
  if (sourceInForce !== undefined)
    return {
      said: { sourceInForce, ...(sourceEnded === undefined ? {} : { sourceEnded }) },
      documents: documentsOf(row),
    };
  const [held] = state.rows(
    sql`SELECT * FROM ${SOURCE_SAID} WHERE obligation = ${text(row.obligation)} AND occurrence = ${text(row.occurrence)} AND state = ${text(row.state)} AND as_of = ${text(row.as_of)}`,
  );
  if (held === undefined || !daysStand(state, held, gone)) return null;
  return { said: json(held.said), documents: documentsOf(held) };
}

/** The version of an obligation that stood at an instant. */
const stoodAt = (versions: Held["versions"], at: string) =>
  versions.findLast((one) => one.at <= at) ?? (versions[0] as (typeof versions)[number]);

/** The lines by which the calendar of a recorded change's due date was found; of one recorded before that was kept, every
 *  one that leads up from its office, since nothing says whether one of these moved the day. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const linesOf = (
  row: Record<string, unknown>,
  { lines }: Rests,
  versions: Held["versions"],
  above: LinesAbove,
): readonly LineBy[] => lines ?? above(officeCounted(stoodAt(versions, text(row.recorded_at)).fields));

/** Whether a call sees what a recorded change names as having met its occurrence, with what dated that as read, and the
 *  lines by which its due date was counted; or a reading, by the sight that it asks of a match (`sight`). */
// canon:p80hn5 — A fact from a public document follows that document's visibility
export function metSeen(
  state: ObligationsState,
  ctx: CallContext,
  { match, dated = [] }: Rests,
  lines: readonly LineBy[],
  sight: MatchSight = () => ctx,
): boolean {
  const by = match === null ? ctx : sight(match);
  return (
    by !== null &&
    (match === null || matchSeen(state, by, match)) &&
    dated.every((one) => datingSeen(state, ctx, one)) &&
    lines.every((one) => lineSeen(state, ctx, one))
  );
}

/** The states that say of a duty that it wasn't met by its day. */
const LATE: ReadonlySet<string> = new Set(["overdue", "met_late"]);

/** Whether a change to one of those, or one that rests on a calculation, holds for a call that is in more projects than its
 *  reading goes by (`isCut`), and so may see another day, match or calculation than its reading does, or that this is stale: where those that govern for it, of the matches made by
 *  then and the calculations as they are now, and what dates them, that counted by then, and the lines by which its calendar
 *  is found, are what the change rests on. Any other call is told each change of its reading. */
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
function lateStands(
  state: ObligationsState,
  ctx: CallContext,
  row: Record<string, unknown>,
  rests: Rests,
  fields: ObligationFields,
): boolean {
  const told = toldIn(rests);
  const mayDiffer = LATE.has(text(row.state)) || rests.evidence !== null;
  if (told === null || !mayDiffer || !isCut(state, told, ctx)) return true;
  const trigger = json<OccurrenceTrigger>(row.trigger);
  let of: Occurring = { obligation: text(row.obligation), trigger, resting: null };
  if (trigger.kind === "event") {
    const event = eventOf(state.time, ctx, trigger.ref);
    const resting = event.ok ? eventRests(state, ctx, event.value) : null;
    if ((resting?.governing ?? null) !== (rests.governing ?? null)) return false;
    if ((resting?.statusBy ?? null) !== (rests.status ?? null)) return false;
    if (event.ok) of = { ...of, trigger: { kind: "event", ref: event.value.id }, resting };
  }
  const named = (lines: readonly LineBy[] | null) => canonical(lines?.map(({ line }) => line) ?? []);
  if (rests.lines !== undefined && named(linesFound(state, ctx, fields, trigger)) !== named(rests.lines)) return false;
  // As of when the change was derived: what has happened since took nothing from what was so then.
  const asOf = text(row.as_of);
  const { match } = governingMatch(state, ctx, of, asOf);
  const came = match === null ? "no" : matchCame(state, ctx, match, asOf);
  const ask = rests.evidence?.ask ?? told.ask;
  const counted =
    came !== "yes" && ask !== undefined
      ? countedOf(evidenceAsOf(state, evidenceFor(state, ctx, ask).evidence, asOf))
      : undefined;
  if (counted?.calculation !== rests.evidence?.calculation) return false;
  if (match === null || came === "no") return rests.match === null || rests.match.isTakenBack === true;
  // One that may have met it leaves a state standing only where a calculation meets the duty, and in time where what was
  // matched was withdrawn, or its amount wasn't found.
  if (came !== "yes")
    return rests.match === null && rests.evidence !== null && (came === "unsure" || text(row.state) !== "met_late");
  const isSame = match.exception === null && sameMatch(matchRests(match), rests.match);
  return isSame && canonical(matchDate(state, ctx, match).from) === canonical(rests.dated ?? []);
}

/** What a derivation says of the source: its answer, and that it had ended before the due date. */
type OnSource = Pick<Derivation, "sourceInForce" | "sourceEnded">;
/** The same, with how its event lay to its trigger's condition: what each reader is told by their own sight. */
type Own = OnSource & Pick<Derivation, "heldAgainst">;

/** How a recorded change says that its event lay to the condition, as the call is told it: as it was recorded, where the
 *  call sees every fact that this was judged by; else as the call reads the amounts itself now, and nothing where it no
 *  longer reads the event. */
// canon:m6svhy — A money fact follows its source's visibility
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
function amountsSeen(
  state: ObligationsState,
  ctx: CallContext,
  { amounts }: Rests,
  row: Record<string, unknown>,
): Pick<Derivation, "heldAgainst"> {
  const recorded = json<Derivation>(row.derivation).heldAgainst;
  if (amounts === undefined || recorded === undefined) return {};
  if (amounts.by.every((id) => factOf(state.money, ctx, id).ok)) return { heldAgainst: recorded };
  const trigger = json<OccurrenceTrigger>(row.trigger);
  const event = eventOf(state.time, ctx, trigger.ref);
  if (!event.ok) return {};
  // Merged into another since, it is that one, under whose id its amounts may be held.
  const ids = idsOfEvent({ ref: event.value.id }, eventRests(state, ctx, event.value));
  return { heldAgainst: heldAgainst(liesTo(state, ctx, amounts.condition, ids)) };
}

/** What the call is told of the source by a recorded change of state, where it may see what the change rests on, the
 *  obligation aside: the answer recorded, where that stands and it sees all that this turned on, else its own for the same
 *  days (`own`), whatever that is; `null` where it may not. Where the state doesn't rest on that answer, as with a contract's period or
 *  a law whose duty has no day, its own is that of the day the change was derived as of. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:smaexf — An obligation under a contract's clause is read as held under the contract, with the contract's period beside it
function restsSeen(
  state: ObligationsState,
  ctx: CallContext,
  row: Record<string, unknown>,
  { versions, gone: goneAt }: Pick<Held, "versions" | "gone">,
  own: OwnReading,
  above: LinesAbove,
): Own | null {
  const at = text(row.recorded_at) as Instant;
  const gone = goneAt(at);
  const rests = json<Rests>(row.rests);
  if (!metSeen(state, ctx, rests, linesOf(row, rests, versions, above))) return null;
  if (rests.evidence !== null) {
    const { source: name, calculation, ask } = rests.evidence;
    const source = state.slots.evidence.get(name);
    const read = source === undefined ? null : source(ctx, ask);
    if (read === null || !read.ok || !read.value.evidence.some((one) => one.calculation === calculation)) return null;
  }
  const then = saidThen(state, row, gone);
  const force = rests.force ?? null;
  const isNamedSeen =
    force !== null ||
    idsIn(then?.said.sourceInForce).every((id) =>
      id.startsWith("EVT-") ? eventOf(state.time, ctx, id).ok : normOf(state.norms, ctx, id as NormId).ok,
    );
  // One recorded before the word on its source was kept may rest on it.
  if (!isNamedSeen && rests.force === undefined) return null;
  if (!triggerSeen(state, ctx, text(row.obligation), json<OccurrenceTrigger>(row.trigger), rests)) return null;
  const { fields } = stoodAt(versions, at);
  if (!lateStands(state, ctx, row, rests, fields)) return null;
  const beside = amountsSeen(state, ctx, rests, row);
  const isAllSeen =
    rests.own !== true &&
    isNamedSeen &&
    then !== null &&
    periodSeen(state, ctx, then.said.sourceInForce, then.documents, gone) &&
    (force === null || forceSeen(state, ctx, force, gone) === "seen");
  if (isAllSeen) return { ...then.said, ...beside };
  const saysEnded = force?.ended === true || then?.said.sourceEnded !== undefined;
  const day = dayOf(state, text(row.as_of));
  const { source, obligor } = fields;
  const { sourceInForce: mine, sourceEnded: ended } = own(
    { ...(force ?? { source, days: { earliest: day, latest: day } }), obligor },
    row,
  );
  return {
    sourceInForce: "answer" in mine ? { ...mine, answer: { ...mine.answer, removed: [] } } : mine,
    ...(!saysEnded || ended === undefined ? {} : { sourceEnded: ended }),
    ...beside,
  };
}

/** The word on its source that a recorded change rests on; `null` where it rests on none, or it wasn't kept. */
export const forceOf = (row: Record<string, unknown>): ForceRests | null =>
  json<Pick<Rests, "force">>(row.rests).force ?? null;

/** Whether a recorded change took an occurrence back: its event lying outside its trigger's condition (`outside`), or its
 *  source not having been in force on the day that set it off (`back`), or having ended before the due date (`ended`). One
 *  recorded for the one ground stays with that where the other takes its place, nothing being owed by either. */
export function takenBack({ amounts, force = null }: Rests): "outside" | "back" | "ended" | null {
  if (amounts?.lies === "outside") return "outside";
  return force?.holds === "no" ? "back" : force?.ended === true ? "ended" : null;
}

/** What a change says, for whether it is one from the last before it, and why: its state; for what it says that nothing is
 *  owed, where it does (`takenBack`); how its event lies by its amounts; that its event was canceled; that the first of the
 *  days it may be due on had passed, and not the last; and what met it. */
export type Said = Pick<Rests, "match" | "evidence"> & {
  readonly state: string;
  readonly ground: ReturnType<typeof takenBack>;
  readonly lies: Lies["lies"] | undefined;
  readonly isCalledOff: boolean;
  readonly isBetween: boolean;
  /** That it came to it by a day that the passage cited for it was found not to give, or since something behind its source
   *  was withdrawn, of what is so now alone. */
  readonly isDayUnfound?: boolean;
};
const saidBy = (row: Record<string, unknown>): Said => {
  const { match, evidence, amounts, calledOff, between, ...rests } = json<Rests>(row.rests);
  return {
    ...{ state: text(row.state), ground: takenBack({ ...rests, match, evidence, amounts } as Rests) },
    ...{ lies: amounts?.lies, isCalledOff: calledOff === true, isBetween: between === true },
    ...{ match: match?.isTakenBack === true ? null : match, evidence },
  };
};

/** Whether what a duty comes to is a change from what a reader was told last. What is no occurrence is one only where it
 *  once was owed. */
// canon:5zj7n7 — Each change of an occurrence's state is recorded, append-only, the one stored exception to deriving occurrences on read
export function isChange(last: Said | undefined, { state, ground }: Pick<Said, "state" | "ground">): boolean {
  if (ground === "outside") return last !== undefined && last.state !== "discharged";
  if (ground === "back") return last !== undefined && (last.state !== "discharged" || last.ground === "ended");
  return last === undefined || last.ground !== ground || (ground === null && last.state !== state);
}

/** Why a state changed, from what was told last and what is so now: an amount, where the event lies otherwise by it to the
 *  trigger's condition, or that was given or taken away; its source or its event, where either says that nothing is owed
 *  for one of these; else a match is the cause where the governing match differs from the one the last change rested on,
 *  whatever second it was made in; and that the day passed, or the first that it may be, though a calculation that isn't judged by the duty's own rule
 *  had been made by then, or something matched of which it can't be told whether it had happened. Where that can't be told
 *  any more of the very match that the last change rested on, what it rests on changed, and nobody matched anything. */
// canon:35b01g — Transition, of an occurrence
export function causeOf(last: Said | undefined, now: Said): TransitionCause {
  if (last === undefined) return "first_derived";
  if (now.ground !== null || last.ground !== null) return "source_changed";
  if (last.lies !== now.lies || last.isCalledOff !== now.isCalledOff) return "source_changed";
  const isPassed = now.state === "overdue" || now.evidence?.bare === true || now.match?.isUnsure === true;
  const isUnmet = ({ match, evidence }: Said) => match === null && evidence === null;
  const mayHavePassed = now.isBetween || now.isDayUnfound === true;
  if (last.state === "pending" && mayHavePassed && isUnmet(now)) return "due_may_have_passed";
  if ((last.state === "pending" || (last.isBetween && isUnmet(last))) && isPassed) return "due_passed";
  // The same match, of which it can't be told any more: its day moved, or a figure that it was paid by was withdrawn.
  const isDoubted = now.match?.isUnsure === true && last.match !== null && last.match.isUnsure !== true;
  if (isDoubted && sameMatch(now.match, { ...last.match, isUnsure: true })) return "source_changed";
  if (now.match !== null && !sameMatch(now.match, last.match)) return "matched";
  if (now.evidence !== null) return "evidence_read";
  return "source_changed";
}

/** What a recorded change is to a reader: one that it goes by and whose grounds it sees (`seen`); one told to it, whose
 *  grounds it doesn't see now (`hidden`); or none of its own, told to others or gone (`apart`). */
export type Judged = "seen" | "hidden" | "apart";
/** The changes of an occurrence that a reader is told, of those recorded, the oldest first: each that is one from the last
 *  that it was told, with that one, and whether another lies between them that it doesn't see now. One that says that
 *  nothing is owed is told to nobody who sees none of what came before it. By this one rule a change is recorded and
 *  read, so that nobody is told one state twice, nor learns by it that something lay between. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:6t0dsw — An overdue occurrence of an adopted obligation reaches members once
export function changesTold<R extends Record<string, unknown>>(
  rows: readonly R[],
  judge: (row: R) => Judged,
): readonly { readonly row: R; readonly said: Said; readonly before: Said | undefined; readonly isOver: boolean }[] {
  const out: { row: R; said: Said; before: Said | undefined; isOver: boolean }[] = [];
  let isOver = false;
  for (const row of rows) {
    const is = judge(row);
    if (is === "hidden") isOver = true;
    if (is !== "seen") continue;
    const before = out.at(-1)?.said;
    const said = saidBy(row);
    if (before === undefined && !isOver ? false : !isChange(before, said)) continue;
    out.push({ row, said, before, isOver });
    isOver = false;
  }
  return out;
}

/** Whether a recorded change is one of those that the call goes by, and not one told to others alone
 *  (`Rests.told`); or that a reading does (`set`, with the sight of its projects). */
export function isTheirs(
  state: ObligationsState,
  ctx: CallContext,
  row: Record<string, unknown>,
  gone: ReturnType<Gone>,
  set?: Reader["set"],
): boolean {
  return isToldOf(state, ctx, json<Rests>(row.rests), gone, set);
}

/** Every change recorded of an occurrence, whoever may see it, the oldest first. */
export const recordedOf = (state: ObligationsState, obligation: string, occurrence: string): readonly Row[] =>
  state.rows(
    sql`SELECT * FROM ${TRANSITION} WHERE obligation = ${obligation} AND occurrence = ${occurrence} ORDER BY write_order`,
  );

/** What a call reads itself of the source of a recorded change, for the days given. */
type OwnReading = (
  of: Pick<ObligationFields, "source" | "obligor"> & Pick<ForceRests, "days">,
  row: Record<string, unknown>,
) => OnSource;
/** Answers that, memoised for one read by the source and who owes. */
function ownReading(state: ObligationsState, ctx: CallContext): OwnReading {
  const forces = new Map<string, ForceReader>();
  return ({ source, obligor, days }, row) => {
    const key = canonical([source, obligor]);
    const force = forces.get(key) ?? forceReader(state, ctx, { source, obligor });
    forces.set(key, force);
    const { dueDate } = json<Derivation>(row.derivation);
    const dueFrom = dueDate === null ? null : dayBand(dueDate).earliest;
    const sourceEnded = dueFrom === null ? null : force.ended(dueFrom, dayOf(state, text(row.as_of)));
    return { sourceInForce: force(days).read, ...(sourceEnded === null ? {} : { sourceEnded }) };
  };
}

/** A derivation as each reader is told it alike, without what each is told of the source and the amounts by their own sight. */
export const withoutSource = ({ sourceInForce: _, sourceEnded: __, heldAgainst: ___, ...rest }: Derivation) => rest;

/** A recorded change as answered, with what the call is told of the source and the amounts, each passage that went with a text its
 *  obligation was adopted from naming its document whole. */
const transitionOf = (
  row: Record<string, unknown>,
  gone: ReturnType<Gone>,
  own: Own,
  cause: TransitionCause,
): Transition => ({
  obligation: text(row.obligation) as ObligationId,
  occurrence: text(row.occurrence) as OccurrenceKey,
  state: text(row.state) as OccurrenceState,
  asOf: text(row.as_of) as Instant,
  at: text(row.recorded_at) as Instant,
  cause,
  derivation: placeless({ ...withoutSource(json<Derivation>(row.derivation)), ...own }, gone),
  by: text(row.author) as Transition["by"],
});

/** What a recorded change is to a call, with what this is told of the source; memoised for one read by obligation. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
// canon:wt0wed — Obligations, occurrences and their recorded changes are team-scoped records that may name a project as their focus
export function changeSight(
  state: ObligationsState,
  ctx: CallContext,
): (row: Record<string, unknown>) => {
  readonly is: Judged;
  readonly own: Own | null;
  readonly gone: ReturnType<Gone>;
} {
  const memo = new Map<string, Held | null>();
  const own = ownReading(state, ctx);
  const above = linesAbove(state, ctx);
  const none: ReturnType<Gone> = new Map();
  return (row) => {
    const obligation = text(row.obligation);
    let held = memo.get(obligation);
    if (held === undefined) {
      held = seenHeld(state, ctx, obligation);
      memo.set(obligation, held);
    }
    if (held === null) return { is: "apart", own: null, gone: none };
    const gone = held.gone(text(row.recorded_at) as Instant);
    if (!daysStand(state, row, gone) || !isTheirs(state, ctx, row, gone)) return { is: "apart", own: null, gone };
    const source = restsSeen(state, ctx, row, held, own, above);
    return { is: source === null ? "hidden" : "seen", own: source, gone };
  };
}

/** What reads a recorded change of state as the call is told it, `null` where it isn't: it may not see what the change
 *  rests on, or the change is none from the last that it is told (`changesTold`). Its cause is worked out anew where it was
 *  that of a change between, which the call doesn't see now. Memoised for one read by occurrence. */
export function transitionSight(
  state: ObligationsState,
  ctx: CallContext,
): (row: Record<string, unknown>) => Transition | null {
  const sight = changeSight(state, ctx);
  const memo = new Map<string, ReadonlyMap<number, Transition>>();
  return (row) => {
    const [obligation, occurrence] = [text(row.obligation), text(row.occurrence)];
    const key = `${obligation} ${occurrence}`;
    let told = memo.get(key);
    if (told === undefined) {
      const judged = new Map<unknown, ReturnType<typeof sight>>();
      const changes = changesTold(recordedOf(state, obligation, occurrence), (one) => {
        const is = sight(one);
        judged.set(one, is);
        return is.is;
      });
      told = new Map(
        changes.flatMap(({ row: one, said, before, isOver }) => {
          const { own, gone } = judged.get(one) as ReturnType<typeof sight>;
          const cause = isOver ? causeOf(before, said) : (text(one.cause) as TransitionCause);
          return own === null ? [] : [[Number(one.write_order), transitionOf(one, gone, own, cause)] as const];
        }),
      );
      memo.set(key, told);
    }
    return told.get(Number(row.write_order)) ?? null;
  };
}

/** The limits of what nobody is taken to see. */
const NOBODY: LimitedTo = [[]];
/** What a change that nobody is taken to see is limited to. */
export const SEEN_BY_NOBODY: ChangeLimits = { limitedTo: NOBODY, item: null };
/** The limits on who may see a recorded change, by all that `transitionSight` judges, read with a sight of the whole
 *  record: a trigger source's item is named and not judged, and a matter's proceeding, an entity, limits no member. What
 *  can't be told is seen by nobody: so too, which of an event's attestations a reader has to see is not told apart, and
 *  each of them counts. The word on its source, and on its event's amounts, limits nobody, who reads their own in its
 *  place; but to which readings the change is told is kept (`Rests.told`): their projects then count, and one told to a reading and not to every larger one
 *  is told to nobody here, since whom it leaves out no limit says. */
// canon:p80hn5 — A fact from a public document follows that document's visibility
function limitsBy(
  state: ObligationsState,
  whole: CallContext,
  row: Record<string, unknown>,
  /** The readings that count as told, `null` for all, where these aren't as recorded. */
  told = toldIn(json<Rests>(row.rests)),
): ChangeLimits {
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
    if (!event.ok && !isWithdrawn(state, whole, id)) return NOBODY;
    return limitsOnce(state, whole, id, event.ok ? event.value.attestations.flatMap((one) => by(one.id)) : []);
  };
  const named = held.versions.flatMap(({ fields, at }): LimitedTo => {
    const gone = held.gone(at);
    const { held: documents, facts } = seenBy(state, () => whole, fields, gone);
    return [...documents.flatMap((id) => (id === null ? NOBODY : under(gone)(id))), ...facts.flatMap(factUnder(gone))];
  });
  const trigger = json<OccurrenceTrigger>(row.trigger);
  // Nobody is told of a change that an event set off of which nothing stands.
  if (trigger.kind === "event" && !eventOf(state.time, whole, trigger.ref).ok) return SEEN_BY_NOBODY;
  const force = rests.force ?? null;
  const toSome = told === null ? [] : limitsTold(toldStill(state, told));
  if (force?.to === "others" || toSome === null) return SEEN_BY_NOBODY;
  // Whoever is in some of them may see another match than their reading does (`lateStands`), which no limit says.
  if (told !== null && isPastApart(told) && LATE.has(text(row.state))) return SEEN_BY_NOBODY;
  // A document deleted since is seen by whom it was limited to, where that is told still, as `forceSeen` has it.
  const isTold = (id: string): boolean =>
    then.has(id) ||
    (id.startsWith("STD-")
      ? normOf(state.norms, whole, id as NormId).ok
      : bundleHeld(state.record, id as Id<string>) ||
        (!purgedBundle(state.record, id as Id<string>) && limitedTo(state.time, id as Id<string>).length > 0));
  const seers = force?.to === "seers" ? force : null;
  const turnedOn = seers?.by ?? [];
  // One with a word on its source kept, here or apart, says the same to whoever may not see what that names.
  const inForce = force === null ? idsIn(json<Partial<OnSource>>(row.derivation).sourceInForce) : turnedOn;
  if (!turnedOn.every((id) => id.startsWith("EVT-") || isTold(id))) return SEEN_BY_NOBODY;
  const lines = linesOf(row, rests, held.versions, linesAbove(state, whole));
  const linesBy = lines.map(({ line }) => lineSeenBy(state.organisations, line as Id<string>));
  if (linesBy.some((one) => one === null || one.purged)) return SEEN_BY_NOBODY;
  const dated = [...(rests.dated ?? []), ...lines.flatMap((one) => one.dated), ...(seers?.events ?? [])];
  const events = [
    ...[rests.match?.event ?? null, trigger.kind === "event" ? trigger.ref : null],
    ...[...dated.map(({ event }) => event), ...inForce.filter((id) => id.startsWith("EVT-"))],
  ];
  const statuses = [rests.status ?? null, ...dated.map(({ putOffBy }) => putOffBy)];
  const readIn = new Set<string>([...read, ...linesBy.flatMap((one) => one?.documents ?? [])]);
  const others = [...inForce.filter((id) => !id.startsWith("EVT-")), ...readIn];
  const limits = [
    ...toSome,
    ...named,
    ...[...new Set(events)].flatMap((id) => (id === null ? [] : byEvent(id))),
    ...statuses.flatMap((id) => (id === null ? [] : by(id))),
    ...others.flatMap(by),
    ...(rests.match?.payment ?? []).flatMap(factUnder(then)),
  ];
  return { limitedTo: limits, item: trigger.kind === "source" ? (trigger.ref as Id<string>) : null };
}

/** The same of a change as it is told (`changesTold`): where one before says what it says, whoever doesn't see what lay
 *  between isn't told it. So a reading to which it is none is left out, and of any other all that its last change before
 *  rests on is counted too, but for a limit to one of its own projects. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function limitsOf(state: ObligationsState, whole: CallContext, row: Record<string, unknown>): ChangeLimits {
  const gone = seenHeld(state, whole, row.obligation)?.gone;
  if (gone === undefined) return SEEN_BY_NOBODY;
  const at = Number(row.write_order);
  const goneOf = (one: Row) => gone(text(one.recorded_at) as Instant);
  const rows = recordedOf(state, text(row.obligation), text(row.occurrence)).filter(
    (one) => Number(one.write_order) <= at && daysStand(state, one, goneOf(one)),
  );
  const now = saidBy(row);
  const earlier = rows.filter((one) => Number(one.write_order) < at);
  const isAgain = earlier.some((one) => {
    const { state: was, ground } = saidBy(one);
    return was === now.state && ground === now.ground;
  });
  if (!isAgain && now.ground !== "outside" && now.ground !== "back") return limitsBy(state, whole, row);
  const told = toldIn(json<Rests>(row.rests));
  const named = earlier.flatMap((one) => toldIn(json<Rests>(one.rests))?.projects ?? []);
  const sets = told?.sets ?? setsOf([...new Set(named)]);
  const beside: string[][] = [];
  const kept = sets.filter((set) => {
    const changes = changesTold(rows, (one) => (isTheirs(state, whole, one, goneOf(one), set) ? "seen" : "apart"));
    if (Number(changes.at(-1)?.row.write_order) !== at) return false;
    const before = changes.at(-2)?.row;
    const limits = before === undefined ? [] : limitsBy(state, whole, before, null).limitedTo;
    beside.push(...limits.filter((one) => !one.some((project) => set.includes(project))).map((one) => [...one]));
    return true;
  });
  if (kept.length === 0 || (told === null && kept.length < sets.length)) return SEEN_BY_NOBODY;
  const isKept = told?.sets.map((set) => kept.includes(set)) ?? [];
  const as = told && { ...told, sets: kept, on: told.on.filter((_, one) => isKept[one]) };
  const { limitedTo: limits, item } = limitsBy(state, whole, row, as);
  const all = [...limits, ...beside];
  return all.some((one) => one.length === 0) ? SEEN_BY_NOBODY : { limitedTo: all as unknown as LimitedTo, item };
}
