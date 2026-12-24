// What every act on a project does: it judges, writes and tells in one transaction, with nothing awaited between the
// reading of what it changes and the write.
import type { Outcome } from "@civicsmith/kernel-grammar";
import { arm } from "@civicsmith/kernel-scheduler";
import type { Transaction } from "@civicsmith/kernel-store";
import type { Wording } from "../contract.ts";
import type { Text } from "./acts.ts";
import type { Judged } from "./outcome.ts";
import type { Reading } from "./sight.ts";
import { wordsOf } from "./values.ts";

export function writing<T, K extends string = never>(
  { shelf, ctx }: Reading,
  work: (tx: Transaction) => Judged<T, K>,
): Judged<T, K> {
  return shelf.transact(ctx.caller, (tx) => work(tx) as Outcome<T, K, { readonly items?: readonly never[] }>) as Judged<
    T,
    K
  >;
}

/** Leaves the alarm set for what an act has given the consumers to do. */
export async function stirred<T>({ state }: Reading, value: T): Promise<T> {
  await arm(state.given.scheduler);
  return value;
}

/** A text with its mark as it is kept, or `null` for one that cannot be. */
export function textOf(given: Wording, most: number): Text | null {
  const words = wordsOf(given.words, most);
  return words === null ? null : { words, drafted: given.drafted };
}
/** A member's own reason, which no machine drafts. */
// canon:4kb8pd — No draft is ever placed in a field that states a member's reason for an act
export const reasonOf = (given: string, most: number): Text | null => textOf({ words: given, drafted: null }, most);
