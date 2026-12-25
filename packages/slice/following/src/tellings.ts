// What a settled reading's finding is told as, and to whom: the one judge of it, for the two kinds of item that tell of
// changes, and for the package that tells of what neither of them does.
import type { InformationId } from "@civicsmith/intake-capture";
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import {
  type ReadingFound,
  type ReadingSettled,
  readingsSettledAfter,
  type SettledPosition,
} from "@civicsmith/slice-follow-readings";
import type * as C from "../contract.ts";
import { type Kept, keptOf, State } from "./state.ts";

type Found<K extends ReadingFound["found"]> = Extract<ReadingFound, { readonly found: K }>;
type Several<T> = readonly [T, ...T[]];
/** One thing told: how it was derived, and what of the reading it tells. */
export type News =
  | { readonly by: "by_comparison"; readonly of: Found<"changed" | "listed" | "rows"> }
  | { readonly by: "by_two_looks"; readonly of: Several<Found<"removed">> };
/** What one settled reading tells the caller, of what was read: a stated interest's is `null`, and is a register's. */
export type Told = { readonly settled: ReadingSettled; readonly kept: Kept | null; readonly news: readonly News[] };

/** Whether another version of what is followed is told: of a policy's copy unless the difference is routine; of a
 *  register always; of a dataset, a body's records and a portal's page never. */
// canon:k96jgc — Following watches and captures, and never says what a change means
// canon:e7asd4 — How a follow's reads are taken and handed on
function isTold(kept: Kept | null, found: ReadingFound): boolean {
  if (kept === null) return found.found === "rows";
  if (kept.kind === "policy") return found.found === "changed" && found.judged !== "routine";
  if (found.found === "changed") return kept.reads.of === "register" || kept.reads.of === "register_query";
  return found.found === "listed";
}

/** What a settled reading, as the call sees it, tells the caller. A follow of no project tells the member behind it
 *  alone. */
// canon:m3nb22 — A count is a disclosure
export function toldBy(state: State, ctx: CallContext, settled: ReadingSettled): Told {
  const [kept = null] = keptOf(state, [settled.of]);
  if (kept?.kind === "follow" && kept.project === null && kept.member !== ctx.caller)
    return { settled, kept, news: [] };
  const compared = settled.found.flatMap((of): News[] =>
    of.found !== "removed" && isTold(kept, of) ? [{ by: "by_comparison", of }] : [],
  );
  const [first, ...others] = removedIn(settled);
  return {
    settled,
    kept,
    news: first === undefined ? compared : [...compared, { by: "by_two_looks", of: [first, ...others] }],
  };
}
const removedIn = ({ found }: ReadingSettled): readonly Found<"removed">[] =>
  found.filter((one) => one.found === "removed");

const isDataset = (kept: Kept | null): boolean => kept?.kind === "follow" && kept.reads.of === "dataset";

const BATCH = 100;
/** Every settled reading of something, as the call sees it, the first settled first. */
function* settledOf(
  state: State,
  ctx: CallContext,
  of: { readonly id: Id<string> } | { readonly document: Id<string> },
): Generator<ReadingSettled> {
  for (let after: SettledPosition | null = null, going = true; going; ) {
    const { settled, next } = readingsSettledAfter(state.given.readings, ctx, of, after, BATCH);
    yield* settled;
    going = settled.length > 0 && next !== after;
    after = next;
  }
}

// canon:yjtmcf — Watch mark
export const changesUntold: typeof C.changesUntold = (following, ctx, followed, since) => {
  const state = State.of(following);
  const untold: { readonly at: Instant; readonly by: "by_comparison" | "by_two_looks" }[] = [];
  for (const settled of settledOf(state, ctx, { id: followed })) {
    const { at, found } = settled;
    if (Date.parse(at) <= Date.parse(since)) continue;
    const { kept, news } = toldBy(state, ctx, settled);
    const isDue = (by: News["by"], isFound: boolean) => isFound && !news.some((one) => one.by === by);
    // What a portal newly lists changes its page too, and one that is read for the first time has changed nothing.
    const hasChanged = found.some((one) => one.found === "changed") && !isDataset(kept);
    if (isDue("by_comparison", hasChanged)) untold.push({ at, by: "by_comparison" });
    if (isDue("by_two_looks", removedIn(settled).length > 0)) untold.push({ at, by: "by_two_looks" });
  }
  return untold;
};

// canon:yjtmcf — Watch mark
// canon:m3nb22 — A count is a disclosure
export const toldOtherwise: typeof C.toldOtherwise = (following, ctx, { from, to }) => {
  const state = State.of(following);
  const isIt = (found: ReadingFound, to: InformationId | null): boolean =>
    to === null
      ? found.found === "removed" && found.document === from
      : found.found === "changed" && found.before === from && found.now === to;
  for (const settled of settledOf(state, ctx, { document: from })) {
    if (!settled.found.some((found) => isIt(found, to))) continue;
    const { kept, news } = toldBy(state, ctx, settled);
    if (news.some(({ by }) => by === (to === null ? "by_two_looks" : "by_comparison"))) return true;
    if (to !== null && isDataset(kept)) return true;
  }
  return false;
};
