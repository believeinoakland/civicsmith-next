// The line of a breach: the determinations that took one another's place, and the norms pursued along it. Both are read
// whole, as the record has them, since they decide what may be done; what a call is shown of them is `eyes.ts`'.
import { type ListPart, samePart } from "@civicsmith/found-rule-questions";
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type DeterminationHeld,
  type DeterminationId,
  determinationLine,
  determinationSight,
} from "@civicsmith/slice-determinations";
import { heldSeen, heldWhole } from "./once.ts";
import type { State } from "./state.ts";

/** Determinations of one line in their order, the last being the one that stands. */
export type Line = readonly [DeterminationHeld, ...DeterminationHeld[]];
export const lastOf = (line: Line): DeterminationHeld => line.at(-1) as DeterminationHeld;

/** The line from one of its determinations to the last, or to `until`; `null` where one can't be read. */
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
export function lineFrom(state: State, determination: string, until: string | null = null): Line | null {
  const first = heldWhole(state, determination);
  if (first === null) return null;
  const line: [DeterminationHeld, ...DeterminationHeld[]] = [first];
  for (let one = first; one.determination !== until && one.standing.is === "superseded"; ) {
    const next = heldWhole(state, one.standing.by);
    if (next === null) return null;
    line.push(next);
    one = next;
  }
  return line;
}
/** Those of the line of a determination that a call is told are of its act. One made since the call withdrew that act's
 *  event tells it neither that nor whose place it took, and neither does anything here: only who sees a paper that holds
 *  the event still can have made it. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export const lineTold = (state: State, ctx: CallContext, determination: string): ReadonlySet<string> =>
  new Set(determinationSight(state.given.determinations, ctx, determination)?.line ?? [determination]);
/** A line as a call is told it: to the last that it is told is of the act, which stands as the call reads it. */
export function endingAsTold(state: State, ctx: CallContext, line: Line, told: ReadonlySet<string>): Line {
  const [first, ...later] = line;
  const rest = later.filter(({ determination }) => told.has(determination));
  if (rest.length === later.length) return line;
  const last = rest.at(-1) ?? first;
  const ending = { ...last, standing: heldSeen(state, ctx, last.determination)?.standing ?? last.standing };
  return rest.length === 0 ? [ending] : [first, ...rest.slice(0, -1), ending];
}
/** The whole line of an escalation as its call is told it, those before the one it was opened on too: whatever rests on one
 *  of them is of it. */
export function wholeLine(
  state: State,
  { first, line, told }: { readonly first: string; readonly line: Line; readonly told: ReadonlySet<string> },
): readonly DeterminationHeld[] {
  const all = first === line[0].determination ? line : (lineFrom(state, first, lastOf(line).determination) ?? line);
  return all.filter(({ determination }) => told.has(determination));
}
/** The first determination of the line, by which a breach is known here; `null` where one can't be read. */
export function firstOf(state: State, determination: string): DeterminationId | null {
  let one = heldWhole(state, determination);
  while (one !== null && one.supersedes !== null) one = heldWhole(state, one.supersedes.determination);
  return one?.determination ?? null;
}

export type Norm = DeterminationHeld["norms"][number];
export type Named = Pick<Norm, "norm" | "portion">;
/** The one spelling of a norm pursued: a whole norm and a portion of it are two. */
export const keyOf = ({ norm, portion }: Named): string => JSON.stringify([norm, portion]);
const keyed = (norms: readonly Named[]): ReadonlyMap<string, Named> =>
  new Map(norms.map(({ norm, portion }) => [keyOf({ norm, portion }), { norm, portion }]));

/** What the evidence shows of a norm, though its determination reads undetermined; `null` where nothing is stated. */
// canon:mc3h9x — The evidence decides whether a norm was followed; Civicsmith states what it shows, and neither a member nor an AI decides it
export const showsOf = ({ shows }: Norm): Norm["reads"] => ("by" in shows ? shows.worked.states.is : null);
/** The part of a norm that this speaks of; none where it is all of it, or nothing is stated. */
// canon:d738cc — An outcome names the part of the norm it speaks of, and what wasn't looked at stands beside it
export const partOf = ({ shows }: Norm): ListPart | null => ("by" in shows ? shows.part : null);
/** The norms of determinations of one line, each once, by the last that names it: the evidence on one act reads alike in
 *  all of them. */
export const normsOf = (line: readonly (DeterminationHeld | null)[]): ReadonlyMap<string, Norm> =>
  new Map(line.flatMap((one) => one?.norms.map((norm) => [keyOf(norm), norm] as const) ?? []));
type InLine = ReturnType<typeof determinationLine>[number]["norms"][number];
/** Each norm of a line for the project, whoever asks, by its key: what it was noted as last, and what it rests on. */
export type HeldNorms = ReadonlyMap<string, InLine>;
export const heldNorms = (state: State, line: Line): HeldNorms =>
  new Map(
    determinationLine(state.given.determinations, line[0].determination, state.within ?? undefined).flatMap(
      ({ norms }) => norms.map((one) => [keyOf(one), one] as const),
    ),
  );
/** Whether a norm's history doesn't tell yet of the last change of what it reads, or of which part, which waits to be noted. */
export const isUnnoted = (one: Norm, held: HeldNorms): boolean =>
  held.get(keyOf(one))?.noted.some(({ reads, part }) => reads !== showsOf(one) || !samePart(part, partOf(one))) ===
  true;
/** The norms pursued along a line since an escalation of it was opened (rule: the norms pursued), by their key. One that
 *  had read as not followed only before that is none. One noted last as read so did until its change, which its history
 *  tells once that is noted. */
export function normsPursued(state: State, line: Line, opened: Instant): ReadonlyMap<string, Named> {
  const from = Date.parse(opened);
  const held = heldNorms(state, line);
  return keyed(
    [...normsOf(line).values()].filter(
      (one) =>
        showsOf(one) === "not_followed" ||
        held.get(keyOf(one))?.noted.some(({ reads }) => reads === "not_followed") === true ||
        one.had.some(({ outcome, until }) => outcome === "not_followed" && Date.parse(until) >= from),
    ),
  );
}
