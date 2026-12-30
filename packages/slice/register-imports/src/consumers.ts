// The consumers. `register-imports` has the readings and counts under way go on, those a member began before those begun
// by a watch; `register-upkeep` lets go of what is over. What each is due for is asked of the tables every time.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import { clearPieces, isPieceOwed } from "./aside.ts";
import { forgetRowWords, isRowOwed } from "./assisted.ts";
import { verdictOn } from "./keeping.ts";
import { forgetPlans, nextToForget } from "./plans.ts";
import { advance, type Budget, budgetOf, owedLooks } from "./reading.ts";
import { type Run, underWay, workOf } from "./runs.ts";
import { runIn, running, type State } from "./state.ts";
import { LOOK_OWED, WORK } from "./tables.ts";
import { accept, must } from "./values.ts";
import { endWatching, nextToEnd } from "./watching.ts";

const isLookOwed = (state: State): boolean => state.rows(sql`SELECT 1 FROM ${LOOK_OWED} LIMIT 1`).length > 0;
/** From when a run is to be taken up: as soon as what it awaits has come, and else when it is due; not before the claim
 *  on it is over. */
export function dueOf(state: State, run: Run, now: Instant): Instant | null {
  const work = workOf(state, run.run);
  if (work === null) return null;
  const hasCome =
    (work.waits === "runs" &&
      running(state, { by: run.by, project: run.project, unattended: run.because === "watched" }).length === 0) ||
    (work.waits === "verdict" && verdictOn(state, run) !== null);
  const due = hasCome && work.due > now ? now : work.due;
  return work.claimedUntil !== null && work.claimedUntil > due ? work.claimedUntil : due;
}
/** From when the next run under way is to be taken up, `null` for none. */
const nextDue = (state: State, now: Instant): Instant | null =>
  underWay(state).reduce<Instant | null>((first, run) => {
    const due = dueOf(state, run, now);
    return due !== null && (first === null || due < first) ? due : first;
  }, null);
/** The runs due now: a member's before a watch's, and among each kind the one that has waited longest. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
const dueRuns = (state: State): readonly Run[] => {
  const now = state.instant();
  const due = underWay(state).flatMap((run) => {
    const due = dueOf(state, run, now);
    return due !== null && due <= now ? [{ run, due }] : [];
  });
  const rank = (run: Run): number => (run.because === "member_asked" || run.began <= state.instant(-WEEK_MS) ? 0 : 1);
  return due
    .sort((a, b) => rank(a.run) - rank(b.run) || (a.due < b.due ? -1 : a.due > b.due ? 1 : 0))
    .map(({ run }) => run);
};
const WEEK_MS = 7 * 24 * 60 * 60_000;

const HOUR_MS = 60 * 60_000;
/** Has a run go on for one turn. One that meets a defect is set aside a while, so that it isn't met again at once. */
export async function takesUp(state: State, ctx: CallContext, run: Run, budget: Budget): Promise<void> {
  try {
    await advance(state, ctx, run, budget);
  } catch (error) {
    state.transact(null, (tx) =>
      accept(runIn(tx, sql`UPDATE ${WORK} SET due = ${state.instant(HOUR_MS)}, waits = NULL WHERE run = ${run.run}`)),
    );
    throw error;
  }
}
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const importsConsumer = (state: State): ConsumerSpec => ({
  name: "register-imports",
  phase: must(parsePhase(6), "the phase"),
  wake: (now: Instant) => (isLookOwed(state) ? now : nextDue(state, now)),
  due: () => (isLookOwed(state) ? "every_firing" : nextDue(state, state.instant())),
  holdsItself: false,
  async run(ctx: CallContext) {
    owedLooks(state, ctx);
    const budget = budgetOf();
    let isAny = false;
    let thrown: { readonly error: unknown } | null = null;
    for (const run of dueRuns(state)) {
      if (budget.bytes <= 0) break;
      isAny = true;
      try {
        await takesUp(state, ctx, run, budget);
      } catch (error) {
        // A defect met by one run holds up no other, and is told once all had their turn.
        thrown ??= { error };
      }
    }
    if (thrown !== null) throw thrown.error;
    return { endedRows: isAny };
  },
});
/** What it has to do comes with a day in hand. */
const nextUpkeep = (state: State): Instant | null => {
  const [forget, end] = [nextToForget(state), nextToEnd(state)];
  return forget === null || (end !== null && end < forget) ? end : forget;
};
const isUpkeepOwed = (state: State): boolean => isPieceOwed(state) || isRowOwed(state);
export const upkeepConsumer = (state: State): ConsumerSpec => ({
  name: "register-upkeep",
  phase: must(parsePhase(7), "the phase"),
  wake: (now: Instant) => (isUpkeepOwed(state) ? now : nextUpkeep(state)),
  due: () => (isUpkeepOwed(state) ? "every_firing" : nextUpkeep(state)),
  holdsItself: false,
  async run(ctx: CallContext) {
    const cleared = await clearPieces(state, 100);
    const done = cleared + forgetPlans(state, ctx, 50) + endWatching(state, ctx) + forgetRowWords(state, ctx);
    return { endedRows: done > 0 };
  },
});
