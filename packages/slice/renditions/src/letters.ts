// What is covered in a document, by its letters, and where they stand in a text.
import type { Stretch } from "@civicsmith/found-redaction";

/** A text's letters and digits alone, by which an address is told however it is spaced and marked, with where in the text
 *  each stands. */
function lettersOf(text: string): { readonly letters: string; readonly at: readonly number[] } {
  let letters = "";
  const at: number[] = [];
  for (const { 0: one, index } of text.matchAll(/[\p{L}\p{N}]/gu)) {
    const small = one.toLowerCase();
    letters += small;
    for (let i = 0; i < small.length; i++) at.push(index);
  }
  return { letters, at };
}

export const bare = (text: string): string => lettersOf(text).letters;

/** Where the letters given stand in a text. Figures that run on into theirs make another number. */
export function placesOf(text: string, sought: readonly string[]): readonly Stretch[] {
  const { letters, at } = lettersOf(text);
  const isFigure = (one: string | undefined): boolean => one !== undefined && /\p{N}/u.test(one);
  return sought.flatMap((one) => {
    const found: Stretch[] = [];
    for (let i = letters.indexOf(one); one !== "" && i >= 0; i = letters.indexOf(one, i + 1)) {
      const end = i + one.length;
      const [from, last] = [at[i], at[end - 1]];
      if (from === undefined || last === undefined) continue;
      const runsOn =
        (isFigure(letters[i]) && isFigure(letters[i - 1]) && at[i - 1] === from - 1) ||
        (isFigure(letters[end - 1]) && isFigure(letters[end]) && at[end] === last + 1);
      if (!runsOn) found.push({ from, to: last + ((text.codePointAt(last) ?? 0) > 0xffff ? 2 : 1) });
    }
    return found;
  });
}
