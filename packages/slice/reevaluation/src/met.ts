// What the consumer keeps of its looks: when it first met a cause, and when it looked at a question. Neither says that a
// cause stands. Where a question lies in the lists is kept too, so that a page of one looks at little more than it shows.
import { type Instant, instantAt } from "@civicsmith/kernel-grammar";
import { type Statement, sql, type Transaction } from "@civicsmith/kernel-store";
import { type QuestionId, servesNow } from "@civicsmith/slice-inquiry";
import type * as C from "../contract.ts";
import type { HeldCause } from "./found.ts";
import { runIn, type State } from "./state.ts";
import { LISTED, LOOKED, MET, NOBODYS } from "./tables.ts";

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

// ---- what waits to be looked at, and in which order ----

const SERVES = { objective_gap: 0, aspiration: 1 } as const;
/** What work on a question serves now, as a rank: the lower goes first. */
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
function rankOf(state: State, question: string): number {
  const serves = servesNow(state.given.inquiries, question as QuestionId);
  return serves === null ? 2 : SERVES[serves];
}
/** Has questions looked at again. One that waits already goes on waiting since when it did. */
export function owe(state: State, tx: Transaction, questions: Iterable<string>, at: Instant): void {
  for (const question of questions)
    runIn(
      tx,
      sql`INSERT INTO ${LOOKED} (question, owed, asked, serves) VALUES (${question}, ${at}, 1, ${rankOf(state, question)}) ON CONFLICT (question) DO UPDATE SET owed = coalesce(owed, excluded.owed), asked = asked + 1, serves = excluded.serves`,
    );
}
/** Keeps when a member last changed a question's basis or its conclusion. */
export const acted = (tx: Transaction, question: string, at: Instant): void =>
  void runIn(
    tx,
    sql`INSERT INTO ${LOOKED} (question, owed, acted) VALUES (${question}, ${at}, ${at}) ON CONFLICT (question) DO UPDATE SET acted = excluded.acted`,
  );
export function actedAt(state: State, question: string): Instant | null {
  const [row] = state.rows(sql`SELECT acted FROM ${LOOKED} WHERE question = ${question}`);
  return (row?.acted ?? null) as Instant | null;
}
/** How often a question was asked to be looked at again, for `lookedAt` to see whether it was meanwhile. */
export function timesAsked(state: State, question: string): number {
  const [row] = state.rows(sql`SELECT asked FROM ${LOOKED} WHERE question = ${question}`);
  return Number(row?.asked ?? 0);
}
/** Keeps that a question was looked at whole; where it lies in the lists by what the look met; and whether what moved
 *  beneath it is its own to look at first. It still waits where something moved while it was looked at. */
export function lookedAt(
  state: State,
  tx: Transaction,
  question: string,
  look: {
    readonly at: Instant;
    /** One last looked at in its turn by then was due again, whatever this look is for. */
    readonly due: Instant;
    readonly asked: number;
    readonly newest: readonly (Instant | null)[];
    readonly heldBack: boolean;
    /** Whether the record's flag stands on it. */
    readonly isFlagged: boolean;
    /** The events under its flag that nobody may be told of any more. */
    readonly nobodys: readonly string[];
  },
): void {
  const { at, due, asked, newest, heldBack, isFlagged, nobodys } = look;
  const [held, flagged] = [heldBack ? 1 : 0, isFlagged ? 1 : 0];
  const serves = rankOf(state, question);
  runIn(
    tx,
    sql`INSERT INTO ${LOOKED} (question, at, turn, owed, asked, held_back, flagged, serves) VALUES (${question}, ${at}, ${at}, NULL, ${asked}, ${held}, ${flagged}, ${serves}) ON CONFLICT (question) DO UPDATE SET at = excluded.at, turn = CASE WHEN turn > ${due} THEN turn ELSE excluded.turn END, owed = CASE WHEN asked = excluded.asked THEN NULL ELSE owed END, held_back = excluded.held_back, flagged = excluded.flagged, serves = excluded.serves`,
  );
  runIn(tx, sql`DELETE FROM ${LISTED} WHERE question = ${question}`);
  for (const place of newest.length === 0 ? [] : new Set([...newest.map(placeOf), LAST]))
    runIn(tx, sql`INSERT INTO ${LISTED} (question, newest) VALUES (${question}, ${place})`);
  runIn(tx, sql`DELETE FROM ${NOBODYS} WHERE question = ${question}`);
  for (const event of nobodys)
    runIn(tx, sql`INSERT INTO ${NOBODYS} (question, event) VALUES (${question}, ${event}) ON CONFLICT DO NOTHING`);
}
/** Leaves out a question that is none any more, as one divided or purged. */
export function forgetLooked(tx: Transaction, question: string): void {
  runIn(tx, sql`DELETE FROM ${LOOKED} WHERE question = ${question}`);
  runIn(tx, sql`DELETE FROM ${LISTED} WHERE question = ${question}`);
  runIn(tx, sql`DELETE FROM ${NOBODYS} WHERE question = ${question}`);
}

/** The events under a question's flag that the consumer, which sees everything, was told of no more as it last looked:
 *  everything they happened to was purged. No call can tell that by itself from what is only withheld from it. */
export const seenByNobody = (state: State, question: string): readonly string[] =>
  state.rows(sql`SELECT event FROM ${NOBODYS} WHERE question = ${question}`).map(({ event }) => String(event));

/** When a question was last looked at whole. */
export function lastLook(state: State, question: string): Instant | null {
  const [row] = state.rows(sql`SELECT at FROM ${LOOKED} WHERE question = ${question}`);
  return (row?.at ?? null) as Instant | null;
}

/** The questions on which the record's flag stood as they were last looked at. */
export const flaggedAtLastLook = (state: State): readonly string[] =>
  state.rows(sql`SELECT question FROM ${LOOKED} WHERE flagged = 1`).map(({ question }) => String(question));

/** Weighs anew, a part of them at a time, what work on each question that waits serves, since a goal may have been set
 *  since it began to wait. Answers the question it came to, or `null` at the end. */
export function weigh(state: State, tx: Transaction, due: Instant, after: string, limit: number): string | null {
  const some = state.rows(
    sql`SELECT question, serves FROM ${LOOKED} WHERE question > ${after} AND (owed IS NOT NULL OR turn <= ${due}) ORDER BY question LIMIT ${limit}`,
  );
  for (const row of some) {
    const question = String(row.question);
    const rank = rankOf(state, question);
    if (rank !== Number(row.serves)) runIn(tx, sql`UPDATE ${LOOKED} SET serves = ${rank} WHERE question = ${question}`);
  }
  return some.length < limit ? null : String(some.at(-1)?.question);
}
/** The questions to be looked at whole next: of those something moved under, and those whose last turn was a whole cadence
 *  ago, first what has waited longer than another, the longest first, and then by what work on them serves. */
// canon:n8zqgv — Work that has waited longer than one whole cadence of its own goes first
// canon:pnt2q9 — Work beyond a consumer's batch is ordered by what it serves
export function nextUp(state: State, now: Instant, whole: number, limit: number): readonly string[] {
  const before = (times: number) => instantAt(Date.parse(now) - times * whole, "millisecond");
  type Next = { readonly question: string; readonly rank: number; readonly since: number };
  const read = (statement: Statement): readonly Next[] =>
    state
      .rows(statement)
      .map((row) => ({ question: String(row.question), rank: Number(row.rank), since: Date.parse(String(row.since)) }));
  const moved = read(
    sql`SELECT question, CASE WHEN owed < ${before(1)} THEN -1 ELSE serves END AS rank, owed AS since FROM ${LOOKED} WHERE owed IS NOT NULL ORDER BY rank, since, question LIMIT ${limit}`,
  );
  const inTurn = read(
    sql`SELECT question, CASE WHEN turn < ${before(2)} THEN -1 ELSE serves END AS rank, turn AS since FROM ${LOOKED} WHERE owed IS NULL AND turn <= ${before(1)} ORDER BY rank, since, question LIMIT ${limit}`,
  );
  return [...moved, ...inTurn.map((one) => ({ ...one, since: one.since + whole }))]
    .sort((one, other) => one.rank - other.rank || one.since - other.since)
    .slice(0, limit)
    .map(({ question }) => question);
}
// ---- where a question lies in the lists ----

/** Where a move lies in a list told newest first: by its instant, and one with no date before all that have one. */
export const placeOf = (since: Instant | null): number => (since === null ? 8_640_000_000_000_000 : Date.parse(since));
/** The end of a list, after every instant. */
const LAST = -1;
export type Place = { readonly question: string; readonly newest: number };
/** The places of the questions on which anything may stand, after one of them, in the order of the list. */
export const placesAfter = (state: State, { newest, question }: Place, limit: number): readonly Place[] =>
  state
    .rows(
      sql`SELECT question, newest FROM ${LISTED} WHERE newest <= ${newest} AND (newest < ${newest} OR question > ${question}) ORDER BY newest DESC, question LIMIT ${limit}`,
    )
    .map((row) => ({ question: String(row.question), newest: Number(row.newest) }));
/** Of a question's places the one at which it is told to a call that is told of these moves: that of the newest of them
 *  that was met there, and where none was yet, the end of the list. So each question is found at one place alone, and never
 *  at that of a move the call isn't told of. */
// canon:8vc2p7 — Hidden and absent answer identically, and a total does not move for a row the viewer may not see
export function placeFor(state: State, question: string, moves: readonly (Instant | null)[]): number {
  const met = new Set(
    state.rows(sql`SELECT newest FROM ${LISTED} WHERE question = ${question}`).map(({ newest }) => Number(newest)),
  );
  return moves.map(placeOf).reduce((newest, one) => (met.has(one) ? Math.max(newest, one) : newest), LAST);
}
/** The questions under which something moved that no look has met yet, the latest first. */
export const movedSince = (state: State): readonly string[] =>
  state
    .rows(sql`SELECT question FROM ${LOOKED} WHERE owed IS NOT NULL ORDER BY owed DESC, question`)
    .map(({ question }) => String(question));
/** The questions on which anything may stand, from one on, itself but for `past`, in the order of their ids. */
export const listedFrom = (state: State, from: string, past: string | null, limit: number): readonly string[] =>
  state
    .rows(
      sql`SELECT DISTINCT question FROM ${LISTED} WHERE question >= ${from} AND question <> ${past ?? ""} ORDER BY question LIMIT ${limit}`,
    )
    .map(({ question }) => String(question));

/** Every question the consumer knows, with when it was last looked at whole in its turn, the longest ago first. A
 *  look between two turns was for something that moved, whoever may be told of it, so it isn't told of. */
// canon:m3nb22 — A count is a disclosure
export const looks = (state: State): readonly { readonly question: string; readonly at: Instant | null }[] =>
  state
    .rows(sql`SELECT question, turn FROM ${LOOKED} ORDER BY turn IS NOT NULL, turn`)
    .map(({ question, turn }) => ({ question: String(question), at: (turn ?? null) as Instant | null }));
/** When the consumer is next wanted for a look: at once where something waits. */
export function nextLook(state: State, now: Instant, whole: number): Instant | null {
  const [row] = state.rows(
    sql`SELECT count(*) AS held, count(CASE WHEN owed IS NOT NULL OR turn IS NULL THEN 1 END) AS waits, min(turn) AS first FROM ${LOOKED}`,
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
