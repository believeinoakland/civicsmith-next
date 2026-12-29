// The order in which a consumer takes what waits: first what has waited longer than a whole cadence of its own, then
// what serves a project's open gap, then an aspiration, and then what has waited longest.
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
import type { RunContext } from "@civicsmith/kernel-credentials";
import type { State } from "./state.ts";

export type Waits = { readonly over: RunContext; readonly since: number };
export function inOrder<T extends Waits>(state: State, those: readonly T[], cadence: number): readonly T[] {
  const place = ({ over, since }: T): number => {
    if (state.now() - since > cadence) return 0;
    if (over.kind === "record") return 3;
    const serves = state.given.serves(over.item, over.kind === "project" ? over.item : null);
    return serves === "objective_gap" ? 1 : serves === "aspiration" ? 2 : 3;
  };
  return those
    .map((one) => ({ one, at: place(one) }))
    .sort((a, b) => a.at - b.at || a.one.since - b.one.since)
    .map(({ one }) => one);
}
