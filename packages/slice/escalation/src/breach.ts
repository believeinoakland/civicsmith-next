// How a breach stands now, by how each norm reads: which norms an escalation pursues, what of them a call is told, and
// whether there is anything left to press. A call that isn't told how some norm of the line reads is told so of all that
// turns on any (rule: what is withheld).
import { type BreachStands, type DeterminationHeld, determinationSight } from "@civicsmith/slice-determinations";
import type { Held, Seen } from "./eyes.ts";
import { type Line, lastOf, type Named, type Norm, normsOf, normsPursued, showsOf } from "./line.ts";
import type { State } from "./state.ts";

/** The norms of a line that the call is told of, by their key, each as it has them; and whether that is all of them. One
 *  is told where the call may be told how it reads and once read, or that it reads now as not followed. */
export type Told = { readonly norms: ReadonlyMap<string, Norm>; readonly isWhole: boolean };
// canon:m3nb22 — A count is a disclosure
// canon:yw3b6b — A hidden project answers as an id that names nothing
export function toldOf(state: State, { reader, line, shown }: Pick<Seen, "reader" | "line" | "shown">): Told {
  const sights = shown.map(({ determination }) =>
    determinationSight(state.given.determinations, reader.ctx, determination),
  );
  const isTold = ({ norm, portion }: Norm): boolean =>
    shown.every(
      ({ norms }, at) =>
        !norms.some((one) => one.norm === norm && one.portion === portion) ||
        sights[at]?.mayTell({ norm, portion }, "not_followed") === true,
    );
  const norms = new Map([...normsOf(shown)].filter(([, one]) => isTold(one)));
  return { norms, isWhole: norms.size === normsOf(line).size };
}

/** The norms an escalation pursues, whoever asks; of one that ended, those that it did. */
export const pursuedBy = ({ stands, line }: Pick<Held, "stands" | "line">): ReadonlyMap<string, Named> =>
  stands.ended?.norms ?? normsPursued(line, stands.opened);
/** Those of them that the call is told of. */
export const pursuedTold = (one: Held, { norms }: Told): ReadonlyMap<string, Named> =>
  new Map([...pursuedBy(one)].filter(([key]) => norms.has(key)));

/** Whether the evidence shows of a norm pursued that it was not followed, so that there is something to press. */
export function isPressed({ stands, line }: Pick<Held, "stands" | "line">): boolean {
  const norms = normsOf(line);
  return [...pursuedBy({ stands, line }).keys()].some((key) => {
    const one = norms.get(key);
    return one !== undefined && showsOf(one) === "not_followed";
  });
}
const findsBreach = (norms: Iterable<Norm>): boolean => [...norms].some((one) => showsOf(one) === "not_followed");
/** Whether the last determination of a line finds a breach, as it stands. */
export function breachOf(line: Line | readonly [DeterminationHeld]): BreachStands["is"] {
  const { is } = lastOf(line).standing;
  if (is !== "live") return is;
  return findsBreach(normsOf(line).values()) ? "live" : "no_breach";
}
