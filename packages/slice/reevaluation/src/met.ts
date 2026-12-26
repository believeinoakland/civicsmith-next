// What the consumer keeps of its looks: when it first met a cause, and when it looked at a question. Neither says that a
// cause stands.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type * as C from "../contract.ts";
import type { HeldCause } from "./found.ts";
import { runIn, type State } from "./state.ts";
import { LOOKED, MET } from "./tables.ts";

type Met = Pick<HeldCause, "cause" | "code" | "thing" | "since">;
/** Keeps when each of these causes was first met, and returns those that were not met before. */
export function meet(
  state: State,
  tx: Transaction,
  question: string,
  causes: readonly Met[],
  at: Instant,
): readonly Met[] {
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

/** Has questions looked at again. One that waits already goes on waiting since when it did. */
export function owe(tx: Transaction, questions: Iterable<string>, at: Instant): void {
  for (const question of questions)
    runIn(
      tx,
      sql`INSERT INTO ${LOOKED} (question, owed, asked) VALUES (${question}, ${at}, 1) ON CONFLICT (question) DO UPDATE SET owed = coalesce(owed, excluded.owed), asked = asked + 1`,
    );
}
/** How often a question was asked to be looked at again, for `lookedAt` to see whether it was meanwhile. */
export function timesAsked(state: State, question: string): number {
  const [row] = state.rows(sql`SELECT asked FROM ${LOOKED} WHERE question = ${question}`);
  return Number(row?.asked ?? 0);
}
/** Keeps that a question was looked at whole; whether anything stood on it; and whether what moved beneath it is its own
 *  to look at first. It still waits where something moved while it was looked at. */
export const lookedAt = (
  tx: Transaction,
  question: string,
  look: { readonly at: Instant; readonly asked: number; readonly stands: boolean; readonly heldBack: boolean },
): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LOOKED} (question, at, owed, asked, stands, held_back) VALUES (${question}, ${look.at}, NULL, ${look.asked}, ${look.stands ? 1 : 0}, ${look.heldBack ? 1 : 0}) ON CONFLICT (question) DO UPDATE SET at = excluded.at, owed = CASE WHEN asked = excluded.asked THEN NULL ELSE owed END, stands = excluded.stands, held_back = excluded.held_back`,
  );
/** Leaves out a question that is none any more, as one divided or purged. */
export const forgetLooked = (tx: Transaction, question: string): void =>
  void runIn(tx, sql`DELETE FROM ${LOOKED} WHERE question = ${question}`);

export type Waiting = { readonly question: string; readonly since: Instant };
/** The questions to be looked at whole: those something moved under, and those last looked at before an instant, each
 *  with since when it waits, the longest first. */
export const waiting = (state: State, before: Instant, whole: number, limit: number): readonly Waiting[] =>
  state
    .rows(
      sql`SELECT question, at, owed FROM ${LOOKED} WHERE owed IS NOT NULL OR at IS NULL OR at <= ${before} ORDER BY coalesce(owed, at) LIMIT ${limit}`,
    )
    .map(({ question, at, owed }) => ({
      question: String(question),
      since: (owed ?? instantAt(Date.parse(String(at)) + whole, "millisecond")) as Instant,
    }))
    .sort((a, b) => Date.parse(a.since) - Date.parse(b.since));
/** The questions on which anything may stand, for the lists of what is to be looked at again, in the order of their ids:
 *  one on which nothing stood as it was last looked at, and under which nothing moved since, is left out. */
export const mayStand = (state: State): readonly string[] =>
  state
    .rows(sql`SELECT question FROM ${LOOKED} WHERE stands = 1 OR owed IS NOT NULL OR at IS NULL ORDER BY question`)
    .map(({ question }) => String(question));
/** Every question the consumer knows, with when it was last looked at whole, the longest ago first. */
export const looks = (state: State): readonly { readonly question: string; readonly at: Instant | null }[] =>
  state
    .rows(sql`SELECT question, at FROM ${LOOKED} ORDER BY at IS NOT NULL, at`)
    .map(({ question, at }) => ({ question: String(question), at: (at ?? null) as Instant | null }));
/** When the consumer is next wanted for a look: at once where something waits. */
export function nextLook(state: State, now: Instant, whole: number): Instant | null {
  const [row] = state.rows(
    sql`SELECT count(*) AS held, count(CASE WHEN owed IS NOT NULL OR at IS NULL THEN 1 END) AS waits, min(at) AS first FROM ${LOOKED}`,
  );
  if (row === undefined || Number(row.held) === 0) return null;
  return Number(row.waits) > 0 ? now : instantAt(Date.parse(String(row.first)) + whole, "millisecond");
}
/** Whether, as the consumer last looked at it, what moved beneath a question was its own to look at first. It is asked for
 *  a question that the call may not see, of which this package can read nothing for that call, so that what rests on it
 *  is told at the same time to all who may be told of it. */
export function heldBackAtLastLook(state: State, question: string): boolean {
  const [row] = state.rows(sql`SELECT held_back FROM ${LOOKED} WHERE question = ${question}`);
  return Number(row?.held_back ?? 0) === 1;
}
