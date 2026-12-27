// How much a run has taken of each bound, and how much it may still take. `spend` alone writes it, and everybody who
// asks how much was spent asks here (rule: what counts to a bound). It is held apart for each answer, since a standing
// question's readings have bounds of their own.
// canon:weerrh — A run is bounded, and its bounds are recorded as allowed and consumed
import { BOUNDS, type Bound, type Bounds } from "@civicsmith/fleet-agent";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Run } from "./runs.ts";
import { runIn, type State } from "./state.ts";
import { SPENT } from "./tables.ts";

const MINUTE = 60_000;

/** Counts to a bound, or gives back where `by` is below zero. Minutes are given in milliseconds. */
export function spend(tx: Transaction, run: Pick<Run, "n" | "project">, answer: number, bound: Bound, by: number) {
  if (by === 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${SPENT} (n, answer, bound, project, amount) VALUES (${run.n}, ${answer}, ${bound}, ${run.project}, ${by}) ON CONFLICT (n, answer, bound) DO UPDATE SET amount = amount + excluded.amount`,
  );
}

/** How much an answer has taken of each bound, the minutes of a stretch that goes on among them, begun ones whole. */
export function spentBy(state: State, run: Run, answer: number): Bounds {
  const taken = new Map(
    state
      .rows(sql`SELECT bound, amount FROM ${SPENT} WHERE n = ${run.n} AND answer = ${answer}`)
      .map(({ bound, amount }) => [String(bound), Number(amount)]),
  );
  const { work } = run;
  const goesOn = work !== null && work.answer === answer && work.begun !== null;
  const since = goesOn && work.begun !== null ? state.now() - Date.parse(work.begun) : 0;
  return Object.fromEntries(
    BOUNDS.map((bound) => [
      bound,
      bound === "minutes" ? Math.floor(((taken.get(bound) ?? 0) + since) / MINUTE) : (taken.get(bound) ?? 0),
    ]),
  ) as Bounds;
}

/** How much of each bound is left to the answer a run works toward; below zero where the last thing went past it. */
export function leftOf(state: State, run: Run): Bounds {
  const spent = spentBy(state, run, run.work?.answer ?? 1);
  return Object.fromEntries(BOUNDS.map((bound) => [bound, run.allowed[bound] - spent[bound]])) as Bounds;
}
/** The first of the bounds named, in the order they are asked, of which nothing is left. */
export const firstSpent = (left: Bounds, of: readonly Bound[]): Bound | null =>
  BOUNDS.find((bound) => of.includes(bound) && left[bound] <= 0) ?? null;
