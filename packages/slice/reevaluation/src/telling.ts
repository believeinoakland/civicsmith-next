// The feed of what happened here on a question, and that of what was expunged under a hold. Each row is written in the
// commit it tells of.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type ExpungeGround, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import { runIn, State } from "./state.ts";
import { TOLD, UNDER_HOLD } from "./tables.ts";
import { limitOf } from "./values.ts";

/** The next position of a feed. It follows the clock, so that one of a copy put back goes on past every one given. */
function nextOf(state: State, table: TableDeclaration): number {
  const [row] = state.rows(sql`SELECT max(position) AS last FROM ${table}`);
  return Math.max(Number(row?.last ?? 0) + 1, state.given.clock.now());
}
export function tell(
  state: State,
  tx: Transaction,
  did: C.ReevaluationChanged["did"],
  question: string,
  by: Actor | null,
): void {
  runIn(
    tx,
    sql`INSERT INTO ${TOLD} (position, did, question, by_actor, at) VALUES (${nextOf(state, TOLD)}, ${did}, ${question}, ${by}, ${state.instant()})`,
  );
}
export function tellUnderHold(
  state: State,
  tx: Transaction,
  ground: ExpungeGround["ground"],
  by: Actor,
  hold: "in_place" | "unknown",
): void {
  runIn(
    tx,
    sql`INSERT INTO ${UNDER_HOLD} (position, ground, by_actor, at, hold) VALUES (${nextOf(state, UNDER_HOLD)}, ${ground}, ${by}, ${state.instant()}, ${hold})`,
  );
}

const PAGE = 200;
const pageOf = (state: State, table: TableDeclaration, after: number | null, limit: number) =>
  state.rows(
    sql`SELECT * FROM ${table} WHERE position > ${after ?? 0} ORDER BY position LIMIT ${limitOf(limit, PAGE)}`,
  );

export const reevaluationChangedAfter: typeof C.reevaluationChangedAfter = (handle, after, limit) => {
  const changes = pageOf(State.of(handle), TOLD, after, limit).map(
    (row): C.ReevaluationChanged => ({
      position: Number(row.position) as C.ReevaluationPosition,
      did: row.did as C.ReevaluationChanged["did"],
      question: row.question as C.ReevaluationChanged["question"],
      by: (row.by_actor ?? null) as Actor | null,
      at: row.at as Instant,
    }),
  );
  return { changes, next: changes.at(-1)?.position ?? after };
};
export const reevaluationExpungedUnderHold: typeof C.reevaluationExpungedUnderHold = (handle, after, limit) => {
  const expunged = pageOf(State.of(handle), UNDER_HOLD, after, limit).map((row) => ({
    position: Number(row.position) as C.ReevaluationPosition,
    over: null,
    ground: row.ground as ExpungeGround["ground"],
    by: row.by_actor as Actor,
    at: row.at as Instant,
    hold: row.hold as "in_place" | "unknown",
  }));
  return { expunged, next: expunged.at(-1)?.position ?? after };
};
