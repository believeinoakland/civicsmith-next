// The line of a determination, and where in it a breach is read, with its harm and its cures. How each determination of it
// stands is asked of `slice/determinations`, and nothing of one is kept here. What a member found of a norm is read in this
// file and in `cures.ts` and `curing.ts` alone.

import { parsePortionPath } from "@civicsmith/found-passages";
import { canonicalJson, type Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import type * as D from "@civicsmith/slice-determinations";
import { type DeterminationInLine, determinationLine, determinationStands } from "@civicsmith/slice-determinations";
import { type EntityId } from "@civicsmith/substrate-entities";
import { officeReadAs } from "@civicsmith/substrate-organisations";
import { type EventId, eventOf } from "@civicsmith/substrate-time";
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
/** An office is the one the record reads in a corrected one's place. */
export const officeNow = (state: State, office: string): EntityId =>
  officeReadAs(state.given.organisations, office as EntityId);

// ---- where a breach is read ----

export const isBreach = ({ determined }: Pick<NormInLine, "determined">): boolean => determined === "noncompliant";
/** The last of a line that found an outcome of a norm, or `null`. */
export const lastFinding = (
  line: readonly InLine[],
  norm: { readonly norm: string; readonly portion: string | null },
  outcome: D.NormOutcome,
): InLine | null =>
  line.findLast(({ norms }) => norms.some((one) => one.determined === outcome && sameNorm(one, norm))) ?? null;
/** The last of a line that finds a breach of the norm, under which its harm and its cures are read; or `null`. */
export const breachReadUnder = (
  line: readonly InLine[],
  norm: { readonly norm: string; readonly portion: string | null },
): InLine | null => lastFinding(line, norm, "noncompliant");
/** Every part of harm read under a determination, the replaced ones with it, the oldest first. */
export const harmEverUnder = (state: State, kept: InLine): readonly ConsequenceKept[] => {
  const line = lineOf(state, kept.determination);
  return line
    .flatMap(({ determination }) => partsRecordedOn(state, determination))
    .filter((part) => breachReadUnder(line, part)?.determination === kept.determination)
    .sort((one, other) => one.n - other.n);
};
/** The same, the replaced ones left out. */
export const harmReadUnder = (state: State, kept: InLine): readonly ConsequenceKept[] =>
  harmEverUnder(state, kept).filter(({ consequence }) => replacedBy(state, consequence) === null);

type BreachRefused = D.DeterminationSuperseded | C.DeterminationUnsettled | C.NotABreach;
/** The breach that an act on a determination is about, or why it can't be acted on there: a later one of the line finds
 *  it, which is named; the determination has to be looked at again first; or it finds no such breach that the call may
 *  see. One that was superseded by a determination that doesn't find the breach is still acted on. */
export function breachActedOn(
  eyes: Eyes,
  kept: InLine,
  { norm, portion }: { readonly norm: string; readonly portion: string | null },
): Outcome<NormInLine, BreachRefused, OffendingItems> {
  const { state } = eyes;
  const path = portion === null ? null : parsePortionPath(portion);
  const named = path?.ok === false || !eyes.sees(norm) ? null : { norm, portion: path?.path ?? null };
  const line = lineOf(state, kept.determination);
  const last = named === null ? null : breachReadUnder(line, named);
  if (
    last !== null &&
    line.findIndex((one) => one.determination === last.determination) >
      line.findIndex((one) => one.determination === kept.determination)
  )
    return refuse("determination_superseded", { items: [last.determination] });
  if (standingOf(state, kept.determination) === "undetermined")
    return refuse("determination_unsettled", { items: [kept.determination] });
  const breach =
    named === null || last?.determination !== kept.determination
      ? undefined
      : kept.norms.find((one) => isBreach(one) && sameNorm(one, named));
  return breach === undefined ? refuse("not_a_breach", { items: [idOf(norm)] }) : accept(breach);
}
