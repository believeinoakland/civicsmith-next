// How words are found in a text, and told apart from nearly the same ones: for whoever draws a set and whoever judges by it.

/** Whether a text has a run of words, in small letters or capitals, and not within a longer word or number. */
export const has = (text: string, run: string): boolean => {
  const [all, one] = [text.toLowerCase().replace(/\s+/g, " "), run.toLowerCase()];
  const isSign = (sign = " "): boolean => /[\p{L}\p{N}]/u.test(sign);
  for (let at = all.indexOf(one); at >= 0; at = all.indexOf(one, at + 1))
    if (!isSign(all[at - 1]) && !isSign(all[at + one.length])) return true;
  return false;
};

/** Whether two words differ by one sign: another, one more or one fewer. */
export const isOneOff = (one: string, two: string): boolean => {
  if (one.length > two.length) return isOneOff(two, one);
  const at = [...one].findIndex((sign, n) => sign !== two[n]);
  if (at < 0) return two.length === one.length + 1;
  return one.slice(at + (one.length === two.length ? 1 : 0)) === two.slice(at + 1);
};

/** How lines of papers stand for one line that a key gives. Where a table's rows were one line once and are one each now, or the other
 *  way round, the words are the same and the lines aren't.
 *  - `same`: one of them is that line, or some of them together are all of it;
 *  - `within`: it is a part of a longer one;
 *  - `piece`: some of them are a part of it, and the rest of it is in none. */
export type Standing = "same" | "within" | "piece";
const bareOf = (text: string): string => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
/** Those of some lines that are pieces of one line. */
export const piecesIn = (lines: Iterable<string>, one: string): readonly string[] =>
  // A single word is a piece of too many.
  [...lines].filter((line) => /[\p{L}\p{N}]\S*\s.*[\p{L}\p{N}]/u.test(line) && line.length < one.length && has(one, line));
export function standsFor(lines: ReadonlySet<string>, one: string): Standing | null {
  if (lines.has(one)) return "same";
  if ([...lines].some((line) => line.length > one.length && has(line, one))) return "within";
  const pieces = piecesIn(lines, one);
  if (pieces.length === 0) return null;
  // Taken out of it, the longest first, they leave nothing but marks.
  const left = [...pieces]
    .sort((a, b) => b.length - a.length)
    .reduce((rest, piece) => rest.replaceAll(piece.toLowerCase(), " "), one.toLowerCase().replace(/\s+/g, " "));
  return bareOf(left) === "" ? "same" : "piece";
}
