// The line of a breach: the determinations that took one another's place, and the norms pursued along it. Both are read
// whole, as the record has them, since they decide what may be done; what a call is shown of them is `eyes.ts`'.
import {
  type DeterminationHeld,
  type DeterminationId,
  determinationLine,
  determinationOf,
} from "@civicsmith/slice-determinations";
import type { State } from "./state.ts";

/** Determinations of one line in their order, the last being the one that stands. */
export type Line = readonly [DeterminationHeld, ...DeterminationHeld[]];
export const lastOf = (line: Line): DeterminationHeld => line.at(-1) as DeterminationHeld;

const held = (state: State, determination: string): DeterminationHeld | null => {
  const found = determinationOf(state.given.determinations, state.given.whole(), determination);
  return found.ok ? found.value : null;
};
/** The line from one of its determinations to the last, or to `until`; `null` where one can't be read. */
// canon:s0wwq3 — An escalation pursues one noncompliant determination, and each determined breach keeps its own
export function lineFrom(state: State, determination: string, until: string | null = null): Line | null {
  const first = held(state, determination);
  if (first === null) return null;
  const line: [DeterminationHeld, ...DeterminationHeld[]] = [first];
  for (let one = first; one.determination !== until && one.standing.is === "superseded"; ) {
    const next = held(state, one.standing.by);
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
  let one = held(state, determination);
  while (one !== null && one.supersedes !== null) one = held(state, one.supersedes.determination);
  return one?.determination ?? null;
}

export type Named = Pick<DeterminationHeld["norms"][number], "norm" | "portion">;
/** The one spelling of a norm pursued: a whole norm and a portion of it are two. */
export const keyOf = ({ norm, portion }: Named): string => JSON.stringify([norm, portion]);
/** The norms that a determination finds broken now, by their key. */
export const brokenNow = ({ norms }: DeterminationHeld): ReadonlyMap<string, Named> =>
  keyed(norms.filter(({ determined }) => determined === "noncompliant"));
const keyed = (norms: readonly Named[]): ReadonlyMap<string, Named> =>
  new Map(norms.map(({ norm, portion }) => [keyOf({ norm, portion }), { norm, portion }]));
/** The norms pursued along a line (rule: the norms pursued), by their key: each that reads, or once read, that it wasn't
 *  followed, since one that the evidence shows followed since is pursued until somebody ends it. What a norm once read is
 *  known before its history tells it (`wasBroken`): the history waits for the change to be noted. */
export function normsPursued(state: State, line: Line): ReadonlyMap<string, Named> {
  const its = new Set(line.map(({ determination }) => determination));
  return keyed(
    determinationLine(state.given.determinations, line[0].determination)
      .filter(({ determination }) => its.has(determination))
      .flatMap(({ norms }) => norms.filter(({ wasBroken }) => wasBroken)),
  );
}
