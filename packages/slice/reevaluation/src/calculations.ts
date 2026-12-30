// The calculations that legs name, and when each last moved for anybody. That one went stale is told to each from the day
// on which it did for them (`slice/question-reading`), and `staleSince` tells it so too; so the consumer, which sees
// everything, learns by no feed that one went stale to somebody who doesn't. It goes by the mark of how each stands
// (`standingMark`) instead, which says that something moved and neither what nor for whom, so that much is all that is
// kept here: where to look, told to nobody.
import type { Id, Instant } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { BasisHeld } from "@civicsmith/slice-question-reading";
import { gradeFactsOf, type StalePosition, staleSince, standingMark } from "@civicsmith/substrate-analysis";
import { runIn, type State } from "./state.ts";
import { MOVED_CALCULATION, RESTS } from "./tables.ts";
import { apart, isAfter, latestOf, must } from "./values.ts";

const PAGE = 500;
type StalePage = Extract<ReturnType<typeof staleSince>, { readonly ok: true }>["value"];
/** Since when a calculation is stale to a call, by its own sight; `null` where it isn't, or can't be seen. */
export function staleAt({ given }: State, ctx: CallContext, calculation: string): Instant | null {
  const read = gradeFactsOf(given.analysis, ctx, calculation as Id<"CALC">);
  if (!read.ok || read.value.status !== "stale") return null;
  let found: Instant | null = null;
  for (let after: StalePosition | null = null; ; ) {
    const page: StalePage = must(staleSince(given.analysis, ctx, after, PAGE), "a page of what went stale");
    for (const one of page.items) if (one.calculation === calculation) found = one.at;
    if (page.items.length < PAGE || page.next === null) return found;
    after = page.next;
  }
}
/** A call as somebody would make it who takes part in no project. */
export const outside = (ctx: CallContext): CallContext => ({ ...ctx, sight: { ...ctx.sight, projects: [] } });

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
 *  those that nothing rests on any more; and answers the instants at which one moved for somebody since a leg on it was
 *  written: when the consumer learned of it, and when it went stale to whoever is in no project, so that a list tells it
 *  where that lies. */
export function calculationMoves(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  bases: readonly BasisHeld[],
  before: Marks,
  at: Instant,
): readonly Instant[] {
  const moves: Instant[] = [];
  for (const [calculation, written] of namedIn(bases)) {
    const mark = before.get(calculation);
    const first = apart(at, written) > FRESH ? at : null;
    if (mark !== undefined)
      runIn(
        tx,
        sql`INSERT INTO ${MOVED_CALCULATION} (calculation, mark, moved) VALUES (${calculation}, ${mark}, ${first}) ON CONFLICT DO NOTHING`,
      );
    const [row] = state.rows(sql`SELECT moved FROM ${MOVED_CALCULATION} WHERE calculation = ${calculation}`);
    const moved = (row?.moved ?? null) as Instant | null;
    if (moved === null || !isAfter(moved, written)) continue;
    moves.push(moved);
    const openly = staleAt(state, outside(ctx), calculation);
    if (openly !== null && isAfter(openly, written)) moves.push(openly);
  }
  runIn(tx, sql`DELETE FROM ${MOVED_CALCULATION} WHERE NOT EXISTS (SELECT 1 FROM ${RESTS} r WHERE r.id = calculation)`);
  return moves;
}
/** Whether one of these moves came after the last look at a question. */
export const isNewSince = (moves: readonly Instant[], looked: Instant | null): boolean => {
  const last = latestOf(moves);
  return last !== null && looked !== null && isAfter(last, looked);
};
