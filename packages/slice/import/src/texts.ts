// The texts kept here: what members wrote, by the act that wrote it, or that it was expunged.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Words, WordsExpunged } from "../contract.ts";
import { type ImportState, runIn } from "./state.ts";
import { GONE_WORDS, WORDS } from "./tables.ts";

/** What stands where words were, from the row that keeps who removed them. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const goneAs = (row: Row): WordsExpunged => ({
  expungedBy: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  ground: String(row.ground) as WordsExpunged["ground"],
});

export const keepWords = (tx: Transaction, home: string, act: string, kind: string, words: string): void => {
  runIn(tx, sql`INSERT INTO ${WORDS} (home, act, kind, words) VALUES (${home}, ${act}, ${kind}, ${words})`);
};
/** What an act wrote, or that it was expunged. */
export function wordsOfAct(state: ImportState, home: string, act: string, kind: string): Words {
  const row = state.row(sql`SELECT words FROM ${WORDS} WHERE home = ${home} AND act = ${act} AND kind = ${kind}`);
  if (row !== null) return String(row.words);
  const gone = state.row(sql`SELECT * FROM ${GONE_WORDS} WHERE home = ${home} AND act = ${act}`);
  if (gone === null) throw new TypeError("import: words an act wrote are neither held nor expunged");
  return goneAs(gone);
}
