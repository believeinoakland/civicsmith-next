// What the consumer keeps of its looks: when it first met a cause, and when it looked at a question. Neither says that a
// cause stands.
import type { Instant } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { HeldCause } from "./found.ts";
import { runIn, type State } from "./state.ts";
import { LOOKED, MET } from "./tables.ts";

/** Keeps when each of these causes was first met, and returns those that were not met before. */
export function meet(
  state: State,
  tx: Transaction,
  question: string,
  causes: readonly HeldCause[],
  at: Instant,
): readonly HeldCause[] {
  const before = new Set(
    state.rows(sql`SELECT cause FROM ${MET} WHERE question = ${question}`).map(({ cause }) => String(cause)),
  );
  const anew = causes.filter(({ cause }) => !before.has(cause));
  for (const { cause, code, thing, since } of anew)
    runIn(
      tx,
      sql`INSERT INTO ${MET} (question, cause, code, thing, since, at) VALUES (${question}, ${cause}, ${code}, ${thing}, ${since}, ${at}) ON CONFLICT DO NOTHING`,
    );
  return anew;
}
/** When the consumer first met each cause of a question. */
export const metAt = (state: State, question: string): ReadonlyMap<C.CauseId, Instant> =>
  new Map(
    state
      .rows(sql`SELECT cause, at FROM ${MET} WHERE question = ${question}`)
      .map((row) => [row.cause as C.CauseId, row.at as Instant]),
  );
/** When the latest cause of a code on a thing moved that the consumer has met, or `null`. */
export function metSince(state: State, question: string, code: C.CauseCode, thing: string): Instant | null {
  const [row] = state.rows(
    sql`SELECT max(coalesce(since, at)) AS latest FROM ${MET} WHERE question = ${question} AND code = ${code} AND thing = ${thing}`,
  );
  return (row?.latest ?? null) as Instant | null;
}

/** Keeps that a question was looked at whole, and whether what moved beneath it is its own to look at first. */
export const lookedAt = (tx: Transaction, question: string, at: Instant, heldBack: boolean): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LOOKED} (question, at, owed, held_back) VALUES (${question}, ${at}, NULL, ${heldBack ? 1 : 0}) ON CONFLICT (question) DO UPDATE SET at = excluded.at, owed = NULL, held_back = excluded.held_back`,
  );
/** Whether, as the consumer last looked at it, what moved beneath a question was its own to look at first. It is asked for
 *  a question that the call may not see, of which this package can read nothing for that call, so that what rests on it
 *  is told at the same time to all who may be told of it. */
export function heldBackAtLastLook(state: State, question: string): boolean {
  const [row] = state.rows(sql`SELECT held_back FROM ${LOOKED} WHERE question = ${question}`);
  return Number(row?.held_back ?? 0) === 1;
}
