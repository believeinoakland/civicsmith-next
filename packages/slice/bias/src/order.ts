// The order a consumer takes more work than one batch holds in.
import type { Id } from "@civicsmith/kernel-grammar";
import type { BiasState } from "./state.ts";

/** A piece of due work: since when it waits, what it is over (`null` where it is over nothing work can serve) and the
 *  project it is for. */
export type Due = { readonly since: number; readonly over: string | null; readonly project: string | null };

/** Ranks work by what it serves now: 1 for an objective's open gap, 2 for an aspiration in force, 3 for the rest. Each
 *  question or project is asked of once, however many pieces are over it. */
export function ranks(state: BiasState): (over: string | null, project: string | null) => number {
  const asked = new Map<string, number>();
  return (over, project) => {
    if (state.order === null || over === null) return 3;
    const key = JSON.stringify([over, project]);
    const known = asked.get(key);
    if (known !== undefined) return known;
    const serves = state.order(over as Id<string>, project as Id<string> | null);
    const found = serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
    asked.set(key, found);
    return found;
  };
}

/** The work given, in the order it is taken: first what has waited longer than a whole cadence, then what an
 *  objective's open gap asks for, then what an aspiration in force does, then the rest; the longest waiting first
 *  within each. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
export function inWorkOrder<T extends Due>(
  state: BiasState,
  due: readonly T[],
  now: number,
  cadence: number,
): readonly T[] {
  const serves = ranks(state);
  const rank = ({ since, over, project }: Due): number => (now - since > cadence ? 0 : serves(over, project));
  return due
    .map((one, i) => ({ one, i, rank: rank(one) }))
    .sort((a, b) => a.rank - b.rank || a.one.since - b.one.since || a.i - b.i)
    .map(({ one }) => one);
}
