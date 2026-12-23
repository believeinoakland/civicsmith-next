// The names a document's reading gives, and those members state of it, kept so that a search of what documents name
// finds each by its key or by all the words of one name.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import type { Found } from "./recognise.ts";
import { runIn } from "./state.ts";
import { NAMED, TERM } from "./tables.ts";
import { bit, written } from "./values.ts";

/** A name as it is searched: its words, folded, each once. */
export const wordsIn = (label: string): readonly string[] => [
  ...new Set(
    label
      .normalize("NFKD")
      .replace(/\p{M}+/gu, "")
      .toLowerCase()
      .match(/[\p{L}\p{N}]+/gu) ?? [],
  ),
];

/** The most words of one name it is found by. */
const WORDS_MOST = 64;

/** Keeps the names of a reading, or of a member's stated one, in the place of any kept under it before. */
export function keepNames(
  tx: Transaction,
  document: string,
  source: string,
  stated: boolean,
  names: readonly Found[],
): void {
  forgetNames(tx, source);
  for (const [n, one] of names.entries()) {
    const words = one.label === null ? [] : wordsIn(one.label).slice(0, WORDS_MOST);
    const [row] = runIn(
      tx,
      sql`INSERT INTO ${NAMED} (source, n, document, stated, kind, key, label, words, facts, places, machine) VALUES (${source}, ${n}, ${document}, ${bit(stated)}, ${one.kind}, ${one.key}, ${one.label}, ${words.length === 0 ? null : ` ${words.join(" ")} `}, ${written(one.facts)}, ${written(one.places)}, ${bit(one.machineRead)}) RETURNING named_no`,
    );
    for (const word of words)
      runIn(
        tx,
        sql`INSERT INTO ${TERM} (term, named_no, document) VALUES (${word}, ${Number(row?.named_no)}, ${document})`,
      );
  }
}

/** Removes the names kept under a reading or a stated one. */
export function forgetNames(tx: Transaction, source: string): void {
  runIn(tx, sql`DELETE FROM ${TERM} WHERE named_no IN (SELECT named_no FROM ${NAMED} WHERE source = ${source})`);
  runIn(tx, sql`DELETE FROM ${NAMED} WHERE source = ${source}`);
}

/** Keeps the words of a name again, from its row. */
export function termsAgain(tx: Transaction, row: Row): void {
  for (const word of String(row.words ?? "").split(" "))
    if (word !== "")
      runIn(
        tx,
        sql`INSERT OR IGNORE INTO ${TERM} (term, named_no, document) VALUES (${word}, ${Number(row.named_no)}, ${row.document ?? null})`,
      );
}
