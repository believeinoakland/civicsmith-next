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

/** How many times a strength fell, and at what letter it was last seen; `null` of one that never fell. */
type Kept = { readonly falls: number; readonly seen: Letter } | null;
/** What is kept of each strength of a question. */
export type KeptFalls = (strength: string) => Kept;
/** Reads it. A reading does so before it waits for any letter, so that a fall it reads is never counted from what
 *  somebody met of that same fall meanwhile. */
export function fallsKept(state: State, question: string): KeptFalls {
  const rows = state.rows(sql`SELECT strength, falls, seen FROM ${FALL} WHERE question = ${question}`);
  const all = new Map(
    rows.map((row) => [String(row.strength), { falls: Number(row.falls), seen: readBack<Letter>(row.seen) }]),
  );
  return (strength) => all.get(strength) ?? null;
}

/** A strength as it reads now, beside the letter it is held against and what was kept of it as the reading began. */
export type StrengthRead = {
  readonly strength: string;
  readonly now: Letter;
  readonly then: Letter;
  readonly kept: Kept;
};
/** Which fall this is, of a strength that reads weaker now: the last one met, or one more where it reads weaker than when
 *  it was last seen. So the consumer, as it meets it, gives it the number each reading gave it before. The letters are
 *  those everybody is given, never what the call that reads may see: so one fall has one number, whoever asks. */
// canon:8a5cd8 — A member closes a cause by recording a re-evaluation, and it stays closed until the target moves
export function fallNow({ now, then, kept }: Omit<StrengthRead, "strength">): number {
  if (kept === null) return isWeaker(now, then) ? 1 : 0;
  return kept.falls + (isWeaker(now, kept.seen) ? 1 : 0);
}

/** Keeps how a strength reads now, met by the consumer or answered by a member: of one that never fell nothing is kept.
 *  Where somebody else met it since the reading began, theirs stands, since this letter may be the older: whoever wrote
 *  that has the question looked at again, or looked at it whole. */
export function meetStrength(state: State, tx: Transaction, question: string, read: StrengthRead): void {
  const { strength, now, kept } = read;
  const falls = fallNow(read);
  if (falls === 0 || written(fallsKept(state, question)(strength)) !== written(kept)) return;
  runIn(
    tx,
    sql`INSERT INTO ${FALL} (question, strength, falls, seen) VALUES (${question}, ${strength}, ${falls}, ${written(now)}) ON CONFLICT (question, strength) DO UPDATE SET falls = excluded.falls, seen = excluded.seen`,
  );
}
