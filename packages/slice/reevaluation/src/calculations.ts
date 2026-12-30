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
/** Keeps how the calculations a question rests on stood before a look at it, those met for the first time, and of each
 *  whether it may stand otherwise to one reader than to another; leaves out those that nothing rests on any more; and
 *  answers when each last moved for somebody, as the consumer learned of it, with those moves by which alone a list finds
 *  the question. One that is stale to everybody from one day is found by that day, as every other cause is. */
export function calculationMoves(
  state: State,
  tx: Transaction,
  ctx: CallContext,
  bases: readonly BasisHeld[],
  before: Marks,
  at: Instant,
): { readonly moved: readonly Instant[]; readonly places: readonly Instant[] } {
  const [all, places]: [Instant[], Instant[]] = [[], []];
  for (const [calculation, cited] of namedIn(bases)) {
    const openly = staleAt(state, outside(ctx), calculation);
    const isAlike = staleAt(state, ctx, calculation) === openly;
    const mark = before.get(calculation);
    const first = isAlike && apart(at, cited) <= FRESH ? null : at;
    if (mark !== undefined)
      runIn(
        tx,
        sql`INSERT INTO ${MOVED_CALCULATION} (calculation, mark, moved, differs) VALUES (${calculation}, ${mark}, ${first}, 0) ON CONFLICT DO NOTHING`,
      );
    const [row] = state.rows(sql`SELECT moved FROM ${MOVED_CALCULATION} WHERE calculation = ${calculation}`);
    const moved = (row?.moved ?? null) as Instant | null;
    // A paper of one project may undo for its members what another did, so that it is stale to nobody in all or in none.
    const differs = moved !== null && !(isAlike && openly !== null);
    runIn(tx, sql`UPDATE ${MOVED_CALCULATION} SET differs = ${differs ? 1 : 0} WHERE calculation = ${calculation}`);
    if (moved !== null) all.push(moved);
    if (differs) places.push(moved);
  }
  runIn(tx, sql`DELETE FROM ${MOVED_CALCULATION} WHERE NOT EXISTS (SELECT 1 FROM ${RESTS} r WHERE r.id = calculation)`);
  return { moved: all, places };
}
/** Whether one of these moves came after the last look at a question. */
export const isNewSince = (moves: readonly Instant[], looked: Instant | null): boolean => {
  const last = latestOf(moves);
  return last !== null && looked !== null && isAfter(last, looked);
};
/** The questions resting on a calculation that may stand otherwise to one reader than to another. A list looks at them
 *  first, and lays each where this reader's own newest move has it: by the order alone somebody could else learn the day
 *  of a move that they aren't told of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
// canon:m3nb22 — A count is a disclosure
export const questionsApart = (state: State): readonly string[] =>
  state
    .rows(
      sql`SELECT DISTINCT r.question AS question FROM ${MOVED_CALCULATION} m JOIN ${RESTS} r ON r.id = m.calculation WHERE m.differs = 1 ORDER BY r.question`,
    )
    .map(({ question }) => String(question));
