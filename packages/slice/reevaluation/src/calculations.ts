// The calculations that legs name, and when each last moved for anybody. That one went stale is told to each from the day
// on which it did for them (`slice/question-reading`), and `staleSince` tells it so too; so the consumer, which sees
// everything, learns by no feed that one went stale to somebody who doesn't. It goes by the mark of how each stands
// (`standingMark`) instead, which says that something moved and neither what nor for whom, so that much is all that is
// kept here: where to look, told to nobody.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { BasisHeld } from "@civicsmith/slice-question-reading";
import { markedStale, standingMark } from "@civicsmith/substrate-analysis";
import { runIn, type State } from "./state.ts";
import { MOVED_CALCULATION, RESTS } from "./tables.ts";
import { apart, isAfter, latestOf } from "./values.ts";

type Marks = ReadonlyMap<string, string>;
/** The calculations that legs name, each with when a leg on it was first written. */
function namedIn(bases: readonly BasisHeld[]): ReadonlyMap<string, Instant> {
  const first = new Map<string, Instant>();
  for (const { legs } of bases)
    for (const { target, at } of legs) {
      if (target.kind !== "calculation") continue;
      const known = first.get(target.calculation);
      if (known === undefined || isAfter(known, at)) first.set(target.calculation, at);
    }
  return first;
}
const markOf = ({ given }: State, calculation: string): string =>
  standingMark(given.analysis, calculation as Id<"CALC">) ?? "";
/** How the calculations that legs name stand, read before a look at them, so that what moves during it is met after. */
export const marksUnder = (state: State, bases: readonly BasisHeld[]): Marks =>
  new Map([...namedIn(bases).keys()].map((one) => [one, markOf(state, one)]));

/** The calculations looked at before that stand otherwise now, at most so many. */
export function calculationsMoved(state: State, limit: number): readonly (readonly [string, string])[] {
  const moved: (readonly [string, string])[] = [];
  for (const { calculation, mark } of state.rows(sql`SELECT calculation, mark FROM ${MOVED_CALCULATION}`)) {
    if (moved.length === limit) break;
    const now = markOf(state, String(calculation));
    if (now !== mark) moved.push([String(calculation), now]);
  }
  return moved;
}
export const keepMoved = (tx: Transaction, calculation: string, mark: string, at: Instant): void =>
  void runIn(tx, sql`UPDATE ${MOVED_CALCULATION} SET mark = ${mark}, moved = ${at} WHERE calculation = ${calculation}`);

/** A leg this much older than the first look at it may be on a calculation that moved in between. */
const FRESH = 10 * 60_000;
/** Keeps how the calculations a question rests on stood before a look at it, those met for the first time; leaves out
 *  those that nothing rests on any more; and answers when each last moved for somebody, as the consumer learned of it, and
 *  every instant from which one may be stale to somebody. A list lays a question at one of these that is the reader's own,
 *  so that no order tells of another's. */
// canon:m3nb22 — A count is a disclosure
export function calculationMoves(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  bases: readonly BasisHeld[],
  before: Marks,
  at: Instant,
): { readonly moved: readonly Instant[]; readonly stale: readonly Instant[] } {
  const [all, stale]: [Instant[], Instant[]] = [[], []];
  for (const [calculation, cited] of namedIn(bases)) {
    const marked = markedStale(state.given.analysis, ctx, calculation as Id<"CALC">);
    stale.push(...marked);
    const mark = before.get(calculation);
    const isFresh = apart(at, cited) <= FRESH && !marked.some((one) => isAfter(one, cited));
    if (mark !== undefined)
      runIn(
        tx,
        sql`INSERT INTO ${MOVED_CALCULATION} (calculation, mark, moved) VALUES (${calculation}, ${mark}, ${isFresh ? null : at}) ON CONFLICT DO NOTHING`,
      );
    const [row] = state.rows(sql`SELECT moved FROM ${MOVED_CALCULATION} WHERE calculation = ${calculation}`);
    const moved = (row?.moved ?? null) as Instant | null;
    if (moved !== null) all.push(moved);
  }
  runIn(tx, sql`DELETE FROM ${MOVED_CALCULATION} WHERE NOT EXISTS (SELECT 1 FROM ${RESTS} r WHERE r.id = calculation)`);
  return { moved: all, stale };
}
/** Whether one of these moves came after the last look at a question. */
export const isNewSince = (moves: readonly Instant[], looked: Instant | null): boolean => {
  const last = latestOf(moves);
  return last !== null && looked !== null && isAfter(last, looked);
};
