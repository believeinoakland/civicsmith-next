// Long texts as rows hold them, and what stands where words were.
import type { Instant } from "@civicsmith/kernel-grammar";
import type { Actor, Row } from "@civicsmith/kernel-store";
import type { WordsExpunged } from "@civicsmith/slice-import-keeping";
import { PIECE_UNITS } from "./limits.ts";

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
