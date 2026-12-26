// What members wrote. A text is held once, in `words`, under the act that wrote it and its place in that act; that there
// was one, with the mark of the draft it began as, stays in `written` when the words are expunged.

import { sql, type Transaction } from "@civicsmith/kernel-store";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import { DETERMINATIONS_TEXT_MAX, type Wording } from "@civicsmith/slice-determinations";
import type * as C from "../contract.ts";
import { runIn, type State } from "./state.ts";
import { WORDS, WRITTEN } from "./tables.ts";
import { accept, fieldRefused, lineOf, must, type Refusal } from "./values.ts";

/** The place of a text in the act that wrote it, by which a refusal names the field too. */
export type Slot = "says" | "sequence" | "cause" | "why" | `label_${number}`;
export const labelOf = (n: number): Slot => `label_${n}`;
/** A text judged fit to be kept, with where it goes. */
export type Kept = { readonly slot: Slot; readonly words: string; readonly drafted: DraftMark | null };

/** Judges a member's text by the bounds of its kind; a label is a note, every other a statement. */
export function wordsJudged(
  slot: Slot,
  { words, drafted }: Wording,
): ReturnType<typeof accept<Kept>> | Refusal<"text_malformed"> {
  const label = slot.startsWith("label_");
  const line = lineOf(words, label ? DETERMINATIONS_TEXT_MAX.note : DETERMINATIONS_TEXT_MAX.statement);
  return line === null
    ? fieldRefused("text_malformed", label ? "label" : slot)
    : accept({ slot, words: line, drafted });
}

/** Keeps what an act wrote, with the bundle it goes with. */
export function keepWords(tx: Transaction, act: string, bundle: string, texts: readonly Kept[]): void {
  for (const { slot, words, drafted } of texts) {
    const draft = drafted === null ? null : JSON.stringify(drafted);
    runIn(tx, sql`INSERT INTO ${WRITTEN} (act, slot, bundle, draft) VALUES (${act}, ${slot}, ${bundle}, ${draft})`);
    runIn(tx, sql`INSERT INTO ${WORDS} (act, slot, bundle, words) VALUES (${act}, ${slot}, ${bundle}, ${words})`);
  }
}

/** Every text an act wrote, by its place, as whoever sees the record reads it; where the act's words would tell a call
 *  of a source (`tells`), they are kept from it. */
// canon:98qhc1 — Opened to the team, a hidden project's thinking is not public, and a source the case withholds stays withheld whichever option is chosen
export function writtenIn(state: State, act: string, tells = false): (slot: Slot) => C.Written | null {
  const rows = state.rows(
    sql`SELECT a.slot, a.draft, w.words FROM ${WRITTEN} a LEFT JOIN ${WORDS} w ON w.act = a.act AND w.slot = a.slot WHERE a.act = ${act}`,
  );
  return (slot) => {
    const row = rows.find((one) => one.slot === slot);
    if (row === undefined) return null;
    const drafted = row.draft === null ? null : must(parseDraftMark(JSON.parse(String(row.draft))), "a draft's mark");
    const held = row.words === null ? null : String(row.words);
    const gone = held === null ? "expunged" : tells ? "source" : null;
    return { act: act as C.SuccessActId, words: gone === null ? held : null, gone, drafted };
  };
}

/** Whether words that a member wrote in a bundle, whichever, were expunged. */
// canon:2tmbhk — Expunging reaches history and its manifest, leaving a tombstone
export const wordsGone = (state: State, bundle: string): boolean =>
  state.rows(
    sql`SELECT 1 AS one FROM ${WRITTEN} a LEFT JOIN ${WORDS} w ON w.act = a.act AND w.slot = a.slot WHERE a.bundle = ${bundle} AND w.act IS NULL LIMIT 1`,
  ).length > 0;
