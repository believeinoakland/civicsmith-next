// The long texts kept here, cut to what a row holds; and what stands where words were that were expunged.
import type { Instant } from "@civicsmith/kernel-grammar";
import { type Actor, type Row, sql, type TableDeclaration, type Transaction } from "@civicsmith/kernel-store";
import type { WordsExpunged } from "../contract.ts";
import { PIECE_UNITS } from "./limits.ts";
import { type HeldState, runIn } from "./state.ts";
import { PIECE, PROGRESS } from "./tables.ts";

/** What stands where words were, from the row that keeps who removed them. */
// canon:d5kpaf — An expunging leaves a tombstone, never the content
export const goneAs = (row: Row): WordsExpunged => ({
  expungedBy: String(row.by_actor) as Actor,
  at: String(row.at) as Instant,
  ground: String(row.ground) as WordsExpunged["ground"],
});

/** A text cut to what a row holds, never within a character. */
export function cut(text: string): readonly string[] {
  const parts: string[] = [];
  for (let at = 0; at < text.length; ) {
    let end = Math.min(text.length, at + PIECE_UNITS);
    const code = text.charCodeAt(end - 1);
    if (end < text.length && code >= 0xd800 && code <= 0xdbff) end -= 1;
    parts.push(text.slice(at, end));
    at = end;
  }
  return parts;
}
export function keepPieces(tx: Transaction, edition: string, ofWhat: string, text: string): void {
  runIn(tx, sql`DELETE FROM ${PIECE} WHERE edition = ${edition} AND of_what = ${ofWhat}`);
  for (const [place, words] of cut(text).entries())
    runIn(
      tx,
      sql`INSERT INTO ${PIECE} (edition, of_what, place, words) VALUES (${edition}, ${ofWhat}, ${place}, ${words})`,
    );
}
const whole = (rows: readonly Row[]): string | null =>
  rows.length === 0 ? null : rows.map((row) => String(row.words)).join("");
export const piecesOf = (state: HeldState, edition: string, ofWhat: string): string | null =>
  whole(state.rows(sql`SELECT words FROM ${PIECE} WHERE edition = ${edition} AND of_what = ${ofWhat} ORDER BY place`));

export function keepProgress(tx: Transaction, edition: string, text: string | null): void {
  runIn(tx, sql`DELETE FROM ${PROGRESS} WHERE edition = ${edition}`);
  for (const [place, words] of cut(text ?? "").entries())
    runIn(tx, sql`INSERT INTO ${PROGRESS} (edition, place, words) VALUES (${edition}, ${place}, ${words})`);
}
export const progressOf = (state: HeldState, edition: string): string | null =>
  whole(state.rows(sql`SELECT words FROM ${PROGRESS} WHERE edition = ${edition} ORDER BY place`));

/** Clears a table's rows of one edition. */
export const clearOf = (tx: Transaction, table: TableDeclaration, edition: string): void => {
  runIn(tx, sql`DELETE FROM ${table} WHERE edition = ${edition}`);
};
