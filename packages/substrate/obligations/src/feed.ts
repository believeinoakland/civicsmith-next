// The feed of what was done to obligations, for the packages above: each revision, each withdrawal and each recorded
// change of an occurrence's state, in one table by position, so that a reader reads only what it has not read.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { LIST_MAX, text, textOrNull } from "./shapes.ts";
import { ObligationsState, runIn } from "./state.ts";
import { CHANGED, OBLIGATION, TRANSITION, VERSION } from "./tables.ts";

/** How many positions one millisecond holds: more than are ever taken in one, so that no position runs ahead of the
 *  clock, which a copy put back starts from. */
const PER_MILLISECOND = 1000;

/** Fills an empty feed with what was done before it was kept, as in a copy taken then, numbered from 1 in the order
 *  done and so before every position the clock gives; writes nothing once anything is in it. */
// canon:h6t7f0 — Every change to a package's tables ships with its migration
export function fillFeed(tx: Transaction): void {
  if (runIn(tx, sql`SELECT 1 AS kept FROM ${CHANGED} LIMIT 1`).length > 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, obligation, occurrence, did, at) SELECT row_number() OVER (ORDER BY at, did, place, obligation), obligation, occurrence, did, at FROM (SELECT obligation, NULL AS occurrence, 'revised' AS did, made_at AS at, version AS place FROM ${VERSION} WHERE version > 1 UNION ALL SELECT id, NULL, 'withdrawn', withdrawn_at, 0 FROM ${OBLIGATION} WHERE withdrawn_at IS NOT NULL UNION ALL SELECT obligation, occurrence, 'state_recorded', recorded_at, write_order FROM ${TRANSITION})`,
  );
}

/** Tells the feed of what the transaction is about to do, at the present's position or the one after the last where that
 *  is no less. It is told before it is done, or an empty feed would be filled with it too. */
export function tell(
  state: ObligationsState,
  tx: Transaction,
  { obligation, occurrence, did, at }: Omit<C.ObligationChanged, "position">,
): void {
  fillFeed(tx);
  runIn(
    tx,
    sql`INSERT INTO ${CHANGED} (position, obligation, occurrence, did, at) SELECT max(coalesce(max(position), 0) + 1, ${state.nowMs() * PER_MILLISECOND}), ${obligation}, ${occurrence}, ${did}, ${at} FROM ${CHANGED}`,
  );
}

/** Whether something was told of the occurrence since the instant. */
export const toldSince = (tx: Transaction, occurrence: C.OccurrenceKey, at: Instant): boolean =>
  runIn(
    tx,
    sql`SELECT position FROM ${CHANGED} WHERE occurrence = ${occurrence} AND position >= ${Date.parse(at) * PER_MILLISECOND} LIMIT 1`,
  ).length > 0;

/** Tells the feed once, as of one withdrawn, that nobody is answered the obligation any more, since something it rests on
 *  is held no more. */
// canon:tnxf4b — The removal of cited material is never silent
export function tellUnanswered(state: ObligationsState, tx: Transaction, obligation: C.ObligationId): void {
  if (runIn(tx, sql`SELECT id FROM ${OBLIGATION} WHERE id = ${obligation} AND gone = 0`).length === 0) return;
  tell(state, tx, { obligation, occurrence: null, did: "withdrawn", at: state.now() });
  runIn(tx, sql`UPDATE ${OBLIGATION} SET gone = 1 WHERE id = ${obligation}`);
}

/** What was done to obligations after a position, in order. */
export const obligationsChangedAfter: typeof C.obligationsChangedAfter = (obligations, after, limit) => {
  const changes = ObligationsState.of(obligations)
    .serve()
    .rows(
      sql`SELECT * FROM ${CHANGED} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${Math.max(0, Math.min(limit, LIST_MAX))}`,
    )
    .map((row) => ({
      position: Number(row.position) as C.ObligationPosition,
      obligation: text(row.obligation) as C.ObligationId,
      occurrence: textOrNull(row.occurrence) as C.OccurrenceKey | null,
      did: text(row.did) as C.ObligationChanged["did"],
      at: text(row.at) as Instant,
    }));
  return { changes, next: changes.at(-1)?.position ?? after };
};
