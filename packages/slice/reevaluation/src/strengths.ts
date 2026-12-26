// Whether a strength reads weaker than it did, and how many times it fell.
import { sql, type Transaction } from "@civicsmith/kernel-store";
import type { Axis, FrozenStrength } from "@civicsmith/slice-basis";
import { runIn, type State } from "./state.ts";
import { FALL } from "./tables.ts";
import { readBack, written } from "./values.ts";

export type Letter = FrozenStrength[Axis];
export const AXES: readonly Axis[] = ["capture", "connection", "testimony"];
const RANK = "ABCD";

/** Whether an axis reads weaker now than then: at a lower letter, or at none where it had one. Of two that have no letter
 *  neither is the weaker. */
export const isWeaker = (now: Letter, then: Letter): boolean =>
  then.state === "graded" && (now.state !== "graded" || RANK.indexOf(now.letter) > RANK.indexOf(then.letter));

/** The strongest of several letters. */
export const strongestOf = (letters: readonly [Letter, ...Letter[]]): Letter =>
  letters.reduce((best, one) =>
    isWeaker(best, one) || (best.state !== "graded" && one.state === "graded") ? one : best,
  );

const rowOf = (state: State, question: string, strength: string) => {
  const [row] = state.rows(
    sql`SELECT falls, seen FROM ${FALL} WHERE question = ${question} AND strength = ${strength}`,
  );
  return row === undefined ? null : { falls: Number(row.falls), seen: readBack<Letter>(row.seen) };
};

/** Which fall this is, of a strength that reads weaker now: the last one met, or one more where it reads weaker than when
 *  it was last seen. So the consumer, as it meets it, gives it the number each reading gave it before. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export function fallNow(state: State, question: string, strength: string, now: Letter, then: Letter): number {
  const kept = rowOf(state, question, strength);
  if (kept === null) return isWeaker(now, then) ? 1 : 0;
  return kept.falls + (isWeaker(now, kept.seen) ? 1 : 0);
}

/** Keeps how a strength reads now, met by the consumer or answered by a member: of one that never fell nothing is kept. */
export function meetStrength(
  state: State,
  tx: Transaction,
  question: string,
  strength: string,
  now: Letter,
  then: Letter,
): void {
  const falls = fallNow(state, question, strength, now, then);
  if (falls === 0) return;
  runIn(
    tx,
    sql`INSERT INTO ${FALL} (question, strength, falls, seen) VALUES (${question}, ${strength}, ${falls}, ${written(now)}) ON CONFLICT (question, strength) DO UPDATE SET falls = excluded.falls, seen = excluded.seen`,
  );
}
