// Action's work on the scheduler's alarm. Each consumer does a piece before it marks it done, so that one stopped at any
// instant does the same again to the same end, and wants no wake with nothing to do.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type ConsumerSpec, parsePhase } from "@civicsmith/kernel-scheduler";
import { sql } from "@civicsmith/kernel-store";
import type { Actions, RemovedUnderHoldSource } from "../contract.ts";
import { actionHeld, isEnded } from "./action.ts";
import { clockRead, dueOf, lookAgain, standsOf } from "./clocks.ts";
import { type Entry, entryRead } from "./entry.ts";
import { actionsExpungedUnderHold } from "./expunging.ts";
import { draftsWaiting, letDraftsGo } from "./holds.ts";
import { DAY_MS } from "./limits.ts";
import { must } from "./outcome.ts";
import { docketWaits, takeDocket } from "./pressure.ts";
import { tieToStep } from "./recording.ts";
import { Eyes } from "./sight.ts";
import { type ActionState, runIn, setReached } from "./state.ts";
import { CLOCK, ENTRY, REMOVED } from "./tables.ts";
import { keepAct } from "./write.ts";

/** After the packages whose steps, filings and removals they follow. */
const PHASE = must(parsePhase(7), "the phase of action's consumers");
/** The most pieces one run does before it leaves the rest to the next. */
const PIECES = 100;

const at = (ms: number): Instant => instantAt(ms, "millisecond");

/** Does what is waiting, a piece at a time, until there is none or a run has done its share; and says whether it did
 *  any. */
async function until(piece: () => boolean | Promise<boolean>): Promise<boolean> {
  let done = 0;
  while (done < PIECES && (await piece())) done += 1;
  return done > 0;
}
const consumer = (
  name: string,
  dueAt: () => Instant | null,
  run: (ctx: CallContext) => Promise<boolean>,
): ConsumerSpec => ({
  name,
  phase: PHASE,
  holdsItself: false,
  wake: dueAt,
  due: dueAt,
  run: async (ctx) => ({ endedRows: await run(ctx) }),
});

// ---- dates that pass ----

/** Looks at the date that has waited longest to be looked at, and notes it once where it passed. An entry of an action
 *  that has ended waits, and is looked at again within a day, since the action may be reopened. */
// canon:89dx9s — The machine's own writes are three mechanical marks that decide nothing
// canon:m9b3rh — An overdue date notifies once, a nearing date changes display only, and nothing repeats unless asked
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
function lookAtOne(state: ActionState, ctx: CallContext): boolean {
  const row = state.row(sql`SELECT * FROM ${CLOCK} WHERE look_at <= ${state.now()} ORDER BY look_at, n LIMIT 1`);
  if (row === null) return false;
  const clock = clockRead(row);
  const action = actionHeld(state, clock.action);
  const due = dueOf(new Eyes(state, ctx), clock.basis);
  const isPassed = action !== null && !isEnded(action.state) && standsOf(state, clock, due) === "overdue";
  const again =
    clock.settled !== null || isPassed
      ? null
      : action === null || isEnded(action.state)
        ? state.now() + DAY_MS
        : lookAgain(state, clock.basis, due);
  state.write(ctx, (tx) => {
    runIn(tx, sql`UPDATE ${CLOCK} SET look_at = ${again}, passed = ${isPassed ? 1 : 0} WHERE clock = ${clock.id}`);
    if (isPassed && action !== null && !clock.passed)
      keepAct(state, tx, action, { did: "date_passed", by: null, on: clock.id, entry: clock.entry });
  });
  return true;
}
const datesConsumer = (state: ActionState): ConsumerSpec =>
  consumer(
    "action-dates",
    () => {
      const row = state.row(sql`SELECT min(look_at) AS at FROM ${CLOCK} WHERE look_at IS NOT NULL`);
      return row === null || row.at === null ? null : at(Number(row.at));
    },
    (ctx) => until(() => lookAtOne(state, ctx)),
  );

// ---- what came back for a step ----

const untied = (state: ActionState): Entry | null => {
  const row = state.row(sql`SELECT * FROM ${ENTRY} WHERE tie = 1 ORDER BY n LIMIT 1`);
  return row === null ? null : entryRead(row);
};
// canon:tbh9sh — A records request a step needs is started as an action, and what comes back is the step's product
const productsConsumer = (state: ActionState): ConsumerSpec =>
  consumer(
    "action-step-products",
    () => (untied(state) === null ? null : state.instant()),
    (ctx) =>
      until(async () => {
        const entry = untied(state);
        return entry !== null && (await tieToStep(state, ctx, entry));
      }),
  );

// ---- what went under a hold ----

/** Every source of what was removed under a hold, this package's own among them. */
function sourcesOf(state: ActionState): readonly (readonly [string, RemovedUnderHoldSource])[] {
  const handle: object = state;
  const own: RemovedUnderHoldSource = (after, limit) => actionsExpungedUnderHold(handle as Actions, after, limit);
  return [["action", own], ...state.removals];
}
const removedMark = (name: string): string => `removed ${name}`;

/** Reads on in one source, and keeps what is to be told: what a member judged unlawful to hold. */
// canon:5qbxm3 — A litigation hold stops an expunging for confidentiality; one for the other three grounds proceeds, with the hold recorded on it
// canon:rmtktn — The consequences of a change are written before the record of the change
function takeRemoved(state: ActionState, ctx: CallContext): boolean {
  for (const [name, source] of sourcesOf(state)) {
    const after = state.reached(removedMark(name));
    const { removed, next } = source(after, 100);
    if (removed.length === 0 || next === null || next === after) continue;
    state.write(ctx, (tx) => {
      for (const { project, ground, by, at: when } of removed)
        if (ground === "unlawful_to_hold")
          runIn(tx, sql`INSERT INTO ${REMOVED} (project, by_actor, at) VALUES (${project}, ${by}, ${when})`);
      setReached(tx, removedMark(name), next);
    });
    return true;
  }
  return false;
}
const removalWaits = (state: ActionState): boolean =>
  sourcesOf(state).some(([name, source]) => source(state.reached(removedMark(name)), 1).removed.length > 0);

const holdsConsumer = (state: ActionState): ConsumerSpec =>
  consumer(
    "action-holds",
    () => (docketWaits(state) || draftsWaiting(state).length > 0 || removalWaits(state) ? state.instant() : null),
    (ctx) =>
      until(() => {
        const [hold] = draftsWaiting(state);
        if (hold !== undefined) letDraftsGo(state, ctx, hold);
        const took = takeDocket(state, ctx);
        return takeRemoved(state, ctx) || took || hold !== undefined;
      }),
  );

// canon:p5p0rd — Every part of the system that runs unattended assumes it can be stopped at any instant
// canon:t6kyg6 — Outstanding conditions are re-derived from durable state at the next run
// canon:sdgnch — Each consumer's wake and due are asked afresh at every firing, every arming and every start
export const consumersOf = (state: ActionState): readonly ConsumerSpec[] => [
  datesConsumer(state),
  productsConsumer(state),
  holdsConsumer(state),
];
