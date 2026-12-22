// The published bounds on what arrives: a sliding window over two stretches, counted in the commit that takes an arrival
// in. It is worked in whole numbers, so that the bound told and the bound held are never a rounding apart.
import { instantAt } from "@civicsmith/kernel-grammar";
import type { CallContext } from "@civicsmith/kernel-ops";
import { type Row, type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import type { ArrivalBounds, BoundReached, BoundTold, Counted } from "../contract.ts";
import { runIn, type SourcesState } from "./state.ts";
import { COUNTED, TURNED_AWAY } from "./tables.ts";
import { DAY, dayOf, MINUTE } from "./values.ts";

/** What one arrival is counted under: its kind, the bounds of that kind, and by whom and among what. */
export type Counting = {
  readonly kind: string;
  readonly bounds: ArrivalBounds;
  readonly one: string;
  readonly all: string;
};

/** The two counts an arrival belongs to: by the caller's opaque source, and with all of its kind, unless its owner
 *  names what it is counted by. Callers whose address nobody knows are one sender. */
// canon:by3gze — At most 5 knocks from one source and 10 in total in any 10 minutes
export const countingOf = (
  kind: string,
  bounds: ArrivalBounds,
  ctx: CallContext,
  counted: Counted | null = null,
): Counting => ({
  kind,
  bounds,
  one: counted === null ? `from:${ctx.source ?? ""}` : `one:${counted.sender}`,
  all: counted === null ? "all" : `all:${counted.whole}`,
});

/** A count of the stretch now going on, and of the one before it. */
type Counts = { readonly before: number; readonly now: number };

type Asking = (statement: Statement) => readonly Row[];

const stretchOf = (bounds: ArrivalBounds): number => bounds.minutes * MINUTE;

function countsOf(ask: Asking, { kind, bounds }: Counting, whose: string, now: number): Counts {
  const at = Math.floor(now / stretchOf(bounds));
  const rows = ask(
    sql`SELECT stretch, count FROM ${COUNTED} WHERE kind = ${kind} AND whose = ${whose} AND stretch >= ${at - 1}`,
  );
  const of = (stretch: number): number => Number(rows.find((row) => Number(row.stretch) === stretch)?.count ?? 0);
  return { before: of(at - 1), now: of(at) };
}

/** Whether a bound is reached, the stretch before weighed by how much of it the last minutes still reach. */
const isReached = ({ before, now }: Counts, most: number, elapsed: number, length: number): boolean =>
  before * (length - elapsed) + now * length >= most * length;

/** The first millisecond, from the start of the stretch now going on, at which one more would be let in if nothing else
 *  came. */
function freeAfter({ before, now }: Counts, most: number, length: number): number {
  // Reached until (before × what is left of the stretch) falls below what the bound leaves.
  const last = (count: number, room: number): number => Math.floor(((count - room) * length) / count) + 1;
  return now < most ? last(before, most - now) : length + last(now, most);
}

/** Which bounds an arrival would meet now, the sender's first, and until when. */
function met(ask: Asking, counting: Counting, now: number) {
  const { bounds, one, all } = counting;
  const length = stretchOf(bounds);
  const elapsed = now % length;
  const each = (
    [
      ["bound_reached_sender", one, bounds.perSender],
      ["bound_reached_all", all, bounds.inAll],
    ] as const
  ).flatMap(([bound, whose, most]) => {
    const counts = countsOf(ask, counting, whose, now);
    return isReached(counts, most, elapsed, length)
      ? [{ bound, until: now - elapsed + freeAfter(counts, most, length) }]
      : [];
  });
  const [first] = each;
  if (first === undefined) return null;
  return {
    bound: first.bound as BoundReached,
    until: Math.max(...each.map(({ until }) => until)),
    full: each.some(({ bound }) => bound === "bound_reached_all"),
  };
}

/** The bound an arrival would meet now, whether the bound in all is reached too, or `null`. */
export const boundMet = (state: SourcesState, counting: Counting) =>
  met((statement) => state.rows(statement), counting, state.now());

/** Counts an arrival in the commit that takes it in, or answers the bound it meets and counts nothing. */
// canon:wphg6m — A limit the team publishes is a bound it holds, counted in the same transaction as the write
export function countIn(state: SourcesState, tx: Transaction, counting: Counting): ReturnType<typeof met> {
  const now = state.now();
  const reached = met((statement) => runIn(tx, statement), counting, now);
  if (reached !== null) return reached;
  const length = stretchOf(counting.bounds);
  const stretch = Math.floor(now / length);
  for (const whose of [counting.one, counting.all])
    runIn(
      tx,
      sql`INSERT INTO ${COUNTED} (kind, whose, stretch, count, ends_ms) VALUES (${counting.kind}, ${whose}, ${stretch}, 1, ${(stretch + 2) * length}) ON CONFLICT (kind, whose, stretch) DO UPDATE SET count = count + 1`,
    );
  return null;
}

// canon:3w96wr — A would-be knocker is told whenever a limit is in effect
export function boundTold(state: SourcesState, counting: Counting): BoundTold {
  const reached = boundMet(state, counting);
  return {
    bounds: { ...counting.bounds },
    inEffect: reached === null ? null : { bound: reached.bound, until: instantAt(reached.until, "millisecond") },
  };
}

/** How many days the totals of what was turned away are kept. */
const TALLY_DAYS = 30;

const oldestDay = (now: number): string => dayOf(new Date(now - (TALLY_DAYS - 1) * DAY).toISOString());

/** Counts one knock turned away, by the day alone, and whether the whole door was at its bound. */
// canon:54cr6t — Knocks turned away are counted as totals only
export function turnAway(state: SourcesState, full: boolean): void {
  const day = dayOf(state.instant());
  state.write(null, (tx) => {
    runIn(
      tx,
      sql`INSERT INTO ${TURNED_AWAY} (day, count, while_full) VALUES (${day}, 1, ${full ? 1 : 0}) ON CONFLICT (day) DO UPDATE SET count = count + 1, while_full = while_full + excluded.while_full`,
    );
    dropOldDays(state, tx);
  });
}

export const dropOldDays = (state: SourcesState, tx: Transaction): void =>
  void runIn(tx, sql`DELETE FROM ${TURNED_AWAY} WHERE day < ${oldestDay(state.now())}`);

export const turnedAway = (state: SourcesState) =>
  state
    .rows(sql`SELECT * FROM ${TURNED_AWAY} WHERE day >= ${oldestDay(state.now())} ORDER BY day DESC`)
    .map((row) => ({ day: String(row.day), count: Number(row.count), whileFull: Number(row.while_full) }));
