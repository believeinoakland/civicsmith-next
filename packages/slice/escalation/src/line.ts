// The line of a breach: the determinations that took one another's place, and the norms pursued along it. Both are read
// whole, as the record has them, since they decide what may be done; what a call is shown of them is `eyes.ts`'.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type DeterminationHeld, type DeterminationId, determinationLine } from "@civicsmith/slice-determinations";
import { heldWhole } from "./once.ts";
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
/** The whole line of an escalation, those before the one it was opened on too: whatever rests on one of them is of it. */
export function wholeLine(state: State, { first, line }: { readonly first: string; readonly line: Line }): Line {
  return first === line[0].determination ? line : (lineFrom(state, first, lastOf(line).determination) ?? line);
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
/** The norms of determinations of one line, each once, by the last that names it: the evidence on one act reads alike in
 *  all of them. */
export const normsOf = (line: readonly (DeterminationHeld | null)[]): ReadonlyMap<string, Norm> =>
  new Map(line.flatMap((one) => one?.norms.map((norm) => [keyOf(norm), norm] as const) ?? []));
/** Whether a norm's history doesn't tell yet of the last change of what it reads, which waits to be noted (`had` of
 *  `slice/norm-answers`): it had read as not followed and no entry says so, or the newest entry is what it reads now. */
export const isUnnoted = (one: Norm, wasBroken: boolean): boolean =>
  wasBroken && (!one.had.some(({ outcome }) => outcome === "not_followed") || one.had[0]?.outcome === showsOf(one));
/** The norms pursued along a line since an escalation of it was opened (rule: the norms pursued), by their key. One that
 *  had read as not followed only before that is none. That one had read so is known before its history tells it
 *  (`wasBroken`), and then it is pursued. */
export function normsPursued(state: State, line: Line, opened: Instant): ReadonlyMap<string, Named> {
  const from = Date.parse(opened);
  const broken = new Set(
    determinationLine(state.given.determinations, line[0].determination, state.within ?? undefined).flatMap(
      ({ norms }) => norms.filter(({ wasBroken }) => wasBroken).map(keyOf),
    ),
  );
  return keyed(
    [...normsOf(line).values()].filter(
      (one) =>
        showsOf(one) === "not_followed" ||
        isUnnoted(one, broken.has(keyOf(one))) ||
        one.had.some(({ outcome, until }) => outcome === "not_followed" && Date.parse(until) >= from),
    ),
  );
}
