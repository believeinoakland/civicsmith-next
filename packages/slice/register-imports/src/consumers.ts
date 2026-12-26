// The consumers. `register-imports` has the readings and counts under way go on, those a member began before those begun
// by a watch; `register-upkeep` lets go of what is over. What each is due for is asked of the tables every time.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { clearPieces, isPieceOwed } from "./aside.ts";
import { forgetPlans, nextToForget } from "./plans.ts";
import { advance, budgetOf, owedLooks } from "./reading.ts";
import { type Run, underWay, workOf } from "./runs.ts";
import type { State } from "./state.ts";
import { LOOK_OWED, WORK } from "./tables.ts";
import { must } from "./values.ts";

const isLookOwed = (state: State): boolean => state.rows(sql`SELECT 1 FROM ${LOOK_OWED} LIMIT 1`).length > 0;
/** From when the next run under way is to be taken up, `null` for none: not before the claim on it is over. */
function nextDue(state: State): Instant | null {
  const [row] = state.rows(
    sql`SELECT MIN(CASE WHEN claimed_until IS NOT NULL AND claimed_until > due THEN claimed_until ELSE due END) AS due FROM ${WORK}`,
  );
  return row === undefined || row.due === null ? null : (String(row.due) as Instant);
}
/** The runs due now: a member's before a watch's, and among each kind the one that has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const dueRuns = (state: State): readonly Run[] => {
  const now = state.instant();
  const due = underWay(state).flatMap((run) => {
    const work = workOf(state, run.run);
    return work !== null && work.due <= now ? [{ run, due: work.due }] : [];
  });
  const rank = (run: Run): number => (run.because === "member_asked" || run.began <= state.instant(-WEEK_MS) ? 0 : 1);
  return due
    .sort((a, b) => rank(a.run) - rank(b.run) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map(({ run }) => run);
};
const WEEK_MS = 7 * 24 * 60 * 60_000;

// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const importsConsumer = (state: State): ConsumerSpec => ({
  name: "register-imports",
  phase: must(parsePhase(6), "the phase"),
  wake: (now: Instant) => (isLookOwed(state) ? now : nextDue(state)),
  due: () => (isLookOwed(state) ? "every_firing" : nextDue(state)),
  holdsItself: false,
  async run(ctx: CallContext) {
    owedLooks(state, ctx);
    const budget = budgetOf();
    let isAny = false;
    for (const run of dueRuns(state)) {
      if (budget.bytes <= 0) break;
      isAny = true;
      await advance(state, ctx, run, budget);
    }
    return { endedRows: isAny };
  },
});
/** What it has to do comes with a day in hand. */
export const upkeepConsumer = (state: State): ConsumerSpec => ({
  name: "register-upkeep",
  phase: must(parsePhase(7), "the phase"),
  wake: (now: Instant) => (isPieceOwed(state) ? now : nextToForget(state)),
  due: () => (isPieceOwed(state) ? "every_firing" : nextToForget(state)),
  holdsItself: false,
  async run() {
    const done = (await clearPieces(state, 100)) + forgetPlans(state, 50);
    return { endedRows: done > 0 };
  },
});
