// Texts as an AI is shown them.

/** Signs that nobody sees are dropped first (`DI`: a soft hyphen, a joining sign, one that turns the line round), so that a word
 *  that has one stays one word, as it is seen. */
export const inLine = (text: string): string =>
  text
    .replace(/\p{DI}+/gu, "")
    .replace(/[\s\p{Cc}\p{Cf}]+/gu, " ")
    .trim();

const isInWord = (sign: string): boolean => /[\p{L}\p{N}]/u.test(sign);
/** Numbers of more than one run of digits: "1,300", "30.5". A day as "26.2.2041" is none. */
const NUMBER = /(?<!\d|\d[.,])(?:\d{1,3}(?:,\d{3})+(?:\.\d+)?|\d+\.\d+)(?![.,]?\d)/g;
export function standsIn(sentence: string, words: string): boolean {
  const [text, sought] = [inLine(sentence), inLine(words)];
  if (sought === "") return false;
  const numbers = [...text.matchAll(NUMBER)].map(({ index, 0: all }) => [index, index + all.length] as const);
  const isInNumber = (at: number): boolean => numbers.some(([from, to]) => from < at && at < to);
  for (let at = text.indexOf(sought); at >= 0; at = text.indexOf(sought, at + 1))
    if (
      !isInWord(text[at - 1] ?? " ") &&
      !isInWord(text[at + sought.length] ?? " ") &&
      !isInNumber(at) &&
      !isInNumber(at + sought.length)
    )
      return true;
  return false;
}
