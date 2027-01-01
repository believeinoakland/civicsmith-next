// A text that a member writes, as an op is given it.
import type { Outcome } from "@civicsmith/kernel-grammar";
import type { OffendingItems } from "@civicsmith/kernel-ops";
import { type DraftMark, parseDraftMark } from "@civicsmith/kernel-work";
import type { TextMalformed, Wording } from "@civicsmith/slice-project-stances";
import { NORM_ANSWERS_MAX } from "./declare.ts";
import { accept, atField, overBound, refuse } from "./values.ts";

/** A text as it is kept: the space around it dropped, and otherwise as it was sent. */
export type Text = { readonly words: string; readonly drafted: DraftMark | null };
const shows = (words: string): boolean => /[^\s\p{Cc}\p{Cf}]/u.test(words);
/** Lines and tabs are a document's own; every other control character is not one it can carry. */
const carried = (words: string): boolean => !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]|\p{Cs}/u.test(words);

/** Takes a text with the field it stands in, and answers it as it is kept, or why not: whose field is blank or can't be
 *  carried, or by how much it is too long. */
export function textOf(
  given: Wording,
  field: string,
  most: number = NORM_ANSWERS_MAX.reason,
): Outcome<Text, TextMalformed | "arguments_malformed", OffendingItems> {
  const drafted = parseDraftMark(given.drafted);
  if (!drafted.ok) return refuse("arguments_malformed");
  const words = given.words.trim();
  if (!shows(words) || !carried(words)) return refuse("text_malformed", atField(field));
  const size = [...words].length;
  return size > most
    ? refuse("text_malformed", overBound(field, size, most))
    : accept({ words, drafted: drafted.value });
}
