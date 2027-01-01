// The feed of what is done to facts, for the packages above. A fact's row holds the position of its recording and of its
// withdrawal, and a tie to an event its own, each written in the transaction of the act, so all travel in an export. What
// was done before there was a feed holds none: it is numbered from 1 as it is read, in the order done. Nothing is added
// to it, so each keeps its number, and all stand before any position the clock gives.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { FactChanged, FactPosition, Money, MoneyFactId } from "../contract.ts";
import { LIST_MAX, text } from "./shapes.ts";
import { MoneyState, runIn } from "./state.ts";
import { EVENT_TIE, FACT, WITHDRAWAL } from "./tables.ts";

/** How many positions one millisecond holds: more than are ever taken in one, so that no position runs ahead of the
 *  clock, which a copy put back starts from. */
const PER_MILLISECOND = 1000;

/** The first position that a millisecond gives. */
export const positionAt = (ms: number): number => ms * PER_MILLISECOND;

/** Past every number given to what was done before the feed, and before every position the clock gives: a reader past it
 *  has read all of the former. */
const FIRST_OF_CLOCK = 1e12;

/** The next position in the transaction: the present's, or the one after the last where that is no less. */
export function nextPosition(state: MoneyState, tx: Transaction): number {
  const [row] = runIn(
    tx,
    sql`SELECT max(coalesce((SELECT max(position) FROM ${FACT}), 0), coalesce((SELECT max(withdrawn_position) FROM ${FACT}), 0), coalesce((SELECT max(position) FROM ${EVENT_TIE}), 0)) AS last`,
  );
  return Math.max(Number(row?.last) + 1, positionAt(state.nowMs()));
}

/** What was done to facts after a position, in order. */
// canon:mhm35y — Withdrawing a money fact deletes nothing, and a withdrawn fact is never counted
export function factsChangedAfter(
  money: Money,
  after: FactPosition | null,
  limit: number,
): { readonly changes: readonly FactChanged[]; readonly next: FactPosition | null } {
  const from = after ?? 0;
  const changes = MoneyState.of(money)
    .serve()
    .rows(
      sql`SELECT position, fact, did, at FROM (SELECT row_number() OVER (ORDER BY at, did, fact) AS position, fact, did, at FROM (SELECT id AS fact, 'recorded' AS did, made_at AS at FROM ${FACT} WHERE ${from} < ${FIRST_OF_CLOCK} AND position IS NULL UNION ALL SELECT f.id, 'withdrawn', w.made_at FROM ${WITHDRAWAL} w JOIN ${FACT} f ON f.id = w.fact WHERE ${from} < ${FIRST_OF_CLOCK} AND f.withdrawn_position IS NULL) UNION ALL SELECT position, id, 'recorded', made_at FROM ${FACT} WHERE position > ${from} UNION ALL SELECT f.withdrawn_position, f.id, 'withdrawn', w.made_at FROM ${FACT} f JOIN ${WITHDRAWAL} w ON w.fact = f.id WHERE f.withdrawn_position > ${from} UNION ALL SELECT position, fact, 'tied', made_at FROM ${EVENT_TIE} WHERE position > ${from}) WHERE position > ${from} ORDER BY position LIMIT ${Math.max(0, Math.min(limit, LIST_MAX))}`,
    )
    .map((row) => ({
      position: Number(row.position) as FactPosition,
      fact: text(row.fact) as MoneyFactId,
      did: text(row.did) as FactChanged["did"],
      at: text(row.at) as Instant,
    }));
  return { changes, next: changes.at(-1)?.position ?? after };
}
