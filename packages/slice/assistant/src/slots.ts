// What this package answers for others of a run, each by the one place that knows: whose it is, what its AI was told,
// the lens it was formed under, and how its AI was measured.
import type { Id } from "@civicsmith/kernel-grammar";
import { sql } from "@civicsmith/kernel-store";
import type { WorkProductSource } from "@civicsmith/slice-bias";
import type * as C from "../contract.ts";
import { alarmsOf } from "./finds.ts";
import { kindOf, overSeen, type Run, runAt, runFor, runKept } from "./runs.ts";
import { State } from "./state.ts";
import { RUN } from "./tables.ts";

export const runMember: typeof C.runMember = (assistant) => {
  const state = State.of(assistant);
  return (ctx, run) => {
    const member = runFor(state, ctx, run)?.run.member ?? null;
    return member === null ? null : { member };
  };
};

// canon:n2q6py — A run is a recorded object that keeps the conditions it was formed under
export const runInstructions: typeof C.runInstructions = (assistant) => {
  const state = State.of(assistant);
  return (run) => runKept(state, run)?.instructions ?? null;
};

type Product = NonNullable<ReturnType<WorkProductSource["read"]>>;
/** A run as work made under a lens: one that others see, over a question or a project. */
const productOf = (run: Run | null): Product | null =>
  run === null || run.run === null || run.over.kind === "record" || !kindOf(run).shared
    ? null
    : {
        id: run.run,
        over: run.over.item as Id<string>,
        project: run.project,
        member: run.member,
        lens: run.lens,
        since: run.opened,
        finished: run.finished,
        remakes: run.remakes,
      };
// canon:mfjdra — An AI run records the lens it was formed under
export const runsUnderLens: typeof C.runsUnderLens = (assistant) => {
  const state = State.of(assistant);
  return {
    page(after, limit) {
      const rows = state.rows(
        sql`SELECT n, finished FROM ${RUN} WHERE finished > ${after === null ? 0 : Number(after)} AND cut_short = 0 ORDER BY finished LIMIT ${limit}`,
      );
      return {
        products: rows.flatMap(({ n }) => productOf(runAt(state, Number(n))) ?? []),
        next: rows.length === 0 ? null : String(rows.at(-1)?.finished),
      };
    },
    read: (id) => productOf(runKept(state, id)),
    sees(ctx, id) {
      const seen = runFor(state, ctx, id);
      return seen !== null && productOf(seen.run) !== null && overSeen(state, ctx, seen.run.over) !== null;
    },
  };
};

/** No test that an AI passes for a part measures how it judges pairs, or names respects, under the instructions that
 *  such work is told: `found/ai-gate` has no items for either. So nothing is known of any, and none is let judge. */
// canon:nyh9e4 — A part of the assistant reaches members once the chosen AI passes Civicsmith's own automatic test for that part
export const measuredAtJudging: typeof C.measuredAtJudging = () => () => null;

/** A share, as an exact decimal of four places, never less than was measured. */
export const measuredFalseAlarms: typeof C.measuredFalseAlarms = (assistant) => {
  const state = State.of(assistant);
  return (run) => {
    const n = runKept(state, run)?.n;
    const measured = n === undefined ? null : alarmsOf(state, n);
    if (measured === null || measured.of === 0) return null;
    const parts = Math.ceil((measured.met * 10_000) / measured.of);
    return `${Math.floor(parts / 10_000)}.${String(parts % 10_000).padStart(4, "0")}`;
  };
};
