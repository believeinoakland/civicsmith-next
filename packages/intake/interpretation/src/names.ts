// The words by which names are found: how a name's words and a source's key are written there, and their rows. Both what
// was read and what members stated are found by them, and both are written here alone.
import { type Row, sql, type Transaction } from "@civicsmith/kernel-store";
import { runIn } from "./state.ts";
import { NAME_WORDS } from "./tables.ts";

/** What of a thing named its rows are made from. */
export type Findable = { readonly key: string | null; readonly label: string | null };

/** A name's words, each once, whatever their case. */
export const wordsOf = (name: string): readonly string[] => [
  ...new Set(
    name
      .normalize("NFKC")
      .toLowerCase()
      .match(/[\p{L}\p{N}][\p{L}\p{N}\p{M}]*/gu) ?? [],
  ),
];
/** How a word, and how a key, stands in `find`: told apart, so that no key is found as a word of a name. */
export const findsWord = (word: string): string => `w:${word}`;
export const findsKey = (key: string): string => `k:${key}`;

/** The numbers of things, rising, as one text: each the step from the one before, so that a long list stays short. */
export function numbersText(numbers: readonly number[]): string {
  let last = 0;
  return numbers
    .map((n) => {
      const step = (n - last).toString(36);
      last = n;
      return step;
    })
    .join(" ");
}
export function numbersIn(row: Row): readonly number[] {
  let last = 0;
  return String(row.things)
    .split(" ")
    .map((step) => {
      last += Number.parseInt(step, 36);
      return last;
    });
}

/** Writes the rows of what one reading names, in place of any it had: the document's own, or, by its id, a stated one. */
export function writeWords(
  tx: Transaction,
  of: { readonly document: string; readonly entered: number; readonly stated: string },
  named: readonly Findable[],
): void {
  dropWords(tx, of.document, of.stated);
  const things = new Map<string, number[]>();
  for (const [n, { key, label }] of named.entries()) {
    const finds = label === null ? [] : wordsOf(label).map(findsWord);
    if (key !== null) finds.push(findsKey(key));
    for (const find of finds) {
      const held = things.get(find);
      if (held === undefined) things.set(find, [n]);
      else held.push(n);
    }
  }
  for (const [find, numbers] of things)
    runIn(
      tx,
      sql`INSERT INTO ${NAME_WORDS} (find, entered, document, stated, things) VALUES (${find}, ${of.entered}, ${of.document}, ${of.stated}, ${numbersText(numbers)})`,
    );
}
export const dropWords = (tx: Transaction, document: string, stated: string): void =>
  void runIn(tx, sql`DELETE FROM ${NAME_WORDS} WHERE document = ${document} AND stated = ${stated}`);
