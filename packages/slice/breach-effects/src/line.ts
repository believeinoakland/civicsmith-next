// The line of a determination, and where in it a breach is read, with its harm and its cures. How each determination of it
// stands, and how a norm of it reads, are asked of `slice/determinations`, and nothing of one is kept here. How a norm reads
// is read in this file alone.

import { parsePortionPath } from "@civicsmith/found-passages";
import { coversPart } from "@civicsmith/found-rule-questions";
import { canonicalJson, compareInstants, type Id, type Instant, type Outcome } from "@civicsmith/kernel-grammar";
import type { CallContext, OffendingItems } from "@civicsmith/kernel-ops";
import type * as D from "@civicsmith/slice-determinations";
import { type DeterminationInLine, determinationLine, determinationStands } from "@civicsmith/slice-determinations";
import { thingsSeen } from "@civicsmith/slice-project-stances";
import { type EntityId } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import {
  type EventId,
  eventListed,
  eventLost,
  eventOf,
  eventWithdrawn,
  knownBy,
  knownByEach,
} from "@civicsmith/substrate-time";
import type * as C from "../contract.ts";
import type { Eyes } from "./eyes.ts";
import { type ConsequenceKept, partsRecordedOn, replacedBy } from "./kept.ts";
import { idOf, type State } from "./state.ts";
import { accept, refuse } from "./values.ts";

export type InLine = DeterminationInLine;
export type NormInLine = InLine["norms"][number];
/** The line a determination is in, from the first to the newest. */
export const lineOf = (state: State, determination: string): readonly InLine[] =>
  determinationLine(state.given.determinations, idOf(determination), state.within ?? undefined);
/** How a determination stands, for whoever asks. */
export function standingOf(state: State, determination: string): D.Standing["is"] {
  const stands = determinationStands(state.given.determinations, idOf(determination));
  if (stands === null) throw new TypeError("breach-effects: no such determination");
  return stands;
}

// ---- one spelling ----

export const sameNorm = (
  one: { readonly norm: string; readonly portion: string | null },
  other: { readonly norm: string; readonly portion: string | null },
): boolean => canonicalJson([one.norm, one.portion]) === canonicalJson([other.norm, other.portion]);

/** An event is the one its owner reads for the id today, since events are merged; an id it doesn't read is itself. It
 *  is asked for what is so, never for what a call may see. */
export function eventNow(state: State, event: string): EventId {
  const read = eventOf(state.given.time, state.given.whole(), event);
  return read.ok ? read.value.id : (event as EventId);
}
/** Whether what a call could see of an event was withdrawn as recorded by mistake, and it sees nothing else of it. The event
 *  tells that call nothing then, whatever the whole record says: a paper that it may not see may still hold the event, and
 *  nothing may tell of that. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const isWithdrawn = (state: State, ctx: CallContext, event: string): boolean =>
  withdrawnAt(state, ctx, event) !== null;
/** Since when, as the contract's `eventWithdrawnAt` says. Where another event was joined into the one that the call had lost
 *  (`eventLost`), the id names that other to the call, so when that was withdrawn is told by the whole record: of the papers
 *  by which the one was known by this id, those that the call sees, or could see as they went. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function withdrawnAt(
  { given: { time, whole, stances } }: State,
  ctx: CallContext,
  event: string,
): Instant | null {
  const id = event as Id<string>;
  const last = (all: readonly (Instant | null)[]): Instant | null =>
    all
      .flatMap((at) => at ?? [])
      .sort(compareInstants)
      .at(-1) ?? null;
  const lost = last(eventWithdrawn(time, ctx, event).map(({ at }) => at));
  if (knownBy(time, ctx, id, null).length > 0) {
    if (lost !== null || eventListed(time, ctx, id) !== null) return lost;
    // Each paper that was withdrawn is removed by now too.
    return last(knownByEach(time, ctx, id, null).map(({ withdrawn }) => withdrawn));
  }
  if (eventLost(time, ctx, id, null) === null) return lost;
  const isCalls = (documents: readonly Id<string>[]): boolean =>
    thingsSeen(stances, ctx, documents).every((one) => one === "seen" || one === "gone");
  const its = knownByEach(time, whole(), id, null).filter(({ documents }) => isCalls(documents));
  return last(its.map(({ withdrawn }) => withdrawn)) ?? lost;
}
/** An office is the one the record reads in a corrected one's place. */
export const officeNow = (state: State, office: string): EntityId =>
  officeReadAs(state.given.organisations, office as EntityId);

// ---- where a breach is read ----

type NormNamed = { readonly norm: string; readonly portion: string | null };
/** A norm as a determination of a line names it, or `undefined`. */
export const normIn = ({ norms }: InLine, norm: NormNamed): NormInLine | undefined =>
  norms.find((one) => sameNorm(one, norm));
/** The last of a line that names a norm, under which the harm of its breach and its cures are read, whatever it reads there
 *  now; or `null`. */
export const readUnderIn = (line: readonly InLine[], norm: NormNamed): InLine | null =>
  line.findLast((one) => normIn(one, norm) !== undefined) ?? null;
type Reads = D.NormShown["reads"];
/** How a norm reads now on a determination of a line, as its page has it: undetermined while that one is. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export function readsOn(state: State, one: InLine, norm: NormNamed): Reads {
  const reads = normIn(one, norm)?.reads ?? null;
  return standingOf(state, one.determination) === "undetermined" ? "undetermined" : reads;
}
/** How the norm of a breach reads now where the breach is read, given the determination its record is on. */
export function breachReads(state: State, determination: string, norm: NormNamed): Reads {
  const under = readUnderIn(lineOf(state, determination), norm);
  return under === null ? null : readsOn(state, under, norm);
}
/** The part of the norm that this speaks of; none where it is all of it, or nothing is stated. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export function breachPart(state: State, determination: string, norm: NormNamed): NormInLine["part"] {
  const under = readUnderIn(lineOf(state, determination), norm);
  return under === null ? null : (normIn(under, norm)?.part ?? null);
}
/** Whether a norm of a later act, as it reads now, was followed on every part that was broken, or on all of it. */
// canon:vs0tsj — Compliance is restored by a cure that a member links: a later act of the office determined compliant, or its own undoing of the act
export const curesPart = (
  later: Pick<NormInLine, "reads" | "part"> | undefined,
  { broken }: Pick<NormInLine, "broken">,
): boolean => later?.reads === "followed" && broken.every((one) => coversPart(later.part, one));
/** Whether a norm that reads so was broken. */
export const isBreach = (reads: Reads): boolean => reads === "not_followed";
/** Whether a norm that was broken is shown now not to have been: it reads so on every part that was broken,
 *  or on all of it. One that reads as followed on another part says nothing of those. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export const isCleared = ({ reads, part, broken }: Pick<NormInLine, "reads" | "part" | "broken">): boolean =>
  (reads === "followed" || reads === "asked_nothing") && broken.every((one) => coversPart(part, one));

/** Every part of harm read under a determination, the replaced ones with it, the oldest first; for a call, by those of the
 *  line that it is told are of one act (`told`). */
export const harmEverUnder = (
  state: State,
  kept: InLine,
  told: ReadonlySet<string> | null = null,
): readonly ConsequenceKept[] => {
  const line = lineOf(state, kept.determination).filter(({ determination }) => told?.has(determination) ?? true);
  return line
    .flatMap(({ determination }) => partsRecordedOn(state, determination))
    .filter((part) => readUnderIn(line, part)?.determination === kept.determination)
    .sort((one, other) => one.n - other.n);
};
/** The same, the replaced ones left out. */
export const harmReadUnder = (state: State, kept: InLine): readonly ConsequenceKept[] =>
  harmEverUnder(state, kept).filter(({ consequence }) => replacedBy(state, consequence) === null);

type BreachRefused = D.DeterminationSuperseded | C.DeterminationUnsettled | C.NotABreach;
/** The norm that an act on a determination is about, or why it can't be acted on there: a later one of the line names it,
 *  which is named; the determination has to be looked at again first; or it names no such norm, or one of whose breach the
 *  call may not be told. One that was superseded by a determination that doesn't name the norm is still acted on. */
function normActedOn(
  eyes: Eyes,
  kept: InLine,
  { norm, portion }: NormNamed,
): Outcome<NormInLine, BreachRefused, OffendingItems> {
  const { state } = eyes;
  const path = portion === null ? null : parsePortionPath(portion);
  const named = { norm, portion: path?.ok === true ? path.path : null };
  const isTold = path?.ok !== false && eyes.sees(norm) && eyes.tellsOfBreach(named);
  const line = lineOf(state, kept.determination);
  const last = isTold ? readUnderIn(line, named) : null;
  const one = normIn(kept, named);
  const placeOf = ({ determination }: InLine) => line.findIndex((each) => each.determination === determination);
  if (last !== null && placeOf(last) > placeOf(kept))
    return refuse("determination_superseded", { items: [last.determination] });
  // Before how it stands: to whom the breach isn't told, that would differ by a later one that they aren't told of.
  if (!isTold) return refuse("not_a_breach", { items: [idOf(norm)] });
  if (standingOf(state, kept.determination) === "undetermined")
    return refuse("determination_unsettled", { items: [kept.determination] });
  return one === undefined ? refuse("not_a_breach", { items: [idOf(norm)] }) : accept(one);
}
/** The breach that an act on a determination is about, or why it can't be acted on there: as `normActedOn`, or the norm
 *  doesn't read that it wasn't followed. */
export function breachActedOn(
  eyes: Eyes,
  kept: InLine,
  norm: NormNamed,
): Outcome<NormInLine, BreachRefused, OffendingItems> {
  const one = normActedOn(eyes, kept, norm);
  if (!one.ok || isBreach(one.value.reads)) return one;
  return refuse("not_a_breach", { items: [one.value.norm] });
}
/** The norm of a part that is to be revised to what is stated of `norm`, and whether that has to measure zero: where the
 *  part's own norm is shown never to have been broken nothing was done by a breach of it, so the part is settled as that,
 *  of the same norm, and in no other way. */
// canon:v2vz12 — Ending is a member's act, refused unless every breach pursued is shown put right and the consequences read addressed, or there was no breach
export function breachRevised(
  eyes: Eyes,
  kept: InLine,
  part: NormNamed,
  norm: NormNamed,
): Outcome<{ readonly breach: NormInLine; readonly mustBeZero: boolean }, BreachRefused, OffendingItems> {
  const own = normActedOn(eyes, kept, part);
  if (!own.ok) return own;
  if (isBreach(own.value.reads)) {
    const breach = breachActedOn(eyes, kept, norm);
    return breach.ok ? accept({ breach: breach.value, mustBeZero: false }) : breach;
  }
  const now = normActedOn(eyes, kept, norm);
  if (!now.ok) return now;
  return isCleared(own.value) && sameNorm(own.value, now.value)
    ? accept({ breach: now.value, mustBeZero: true })
    : refuse("not_a_breach", { items: [own.value.norm] });
}
