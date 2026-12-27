// The signs that may stand between the digits of one number, and what a comma beside a number parts: the one list of
// them, by which every package reads the numbers of a text.

/** The marks written for a hyphen or a dash, as they stand inside a character class: all that Unicode has in its first
 *  plane, a minus and a hyphen's bullet with them. */
export const DASHES =
  "-\u2010\u2011\u2012\u2013\u2014\u2212\u2015\u2043\u058a\u05be\u1400\u1806\u2e17\u2e1a\u2e3a\u2e3b\u2e40\u2e5d\u301c\u3030\u30a0\ufe31\ufe32\ufe58\ufe63\uff0d";
/** What is written for a point; for a dot at half height; and for a stroke. */
const POINTS = "\u2024\ufe52\uff0e";
const MIDDLE = "\u2022\u2219\u22c5\u2027\u0387\u30fb\uff65\u2e31";
const STROKES = "\u2044\u2215\uff0f";
/** What shows nothing where it stands: no blank to `\s`, though it parts the digits it stands between. */
const UNSEEN = "\u00ad\u200b-\u200f\u2060-\u2064\u180e";

const OTHERS = [
  [new RegExp(`[${DASHES.slice(1)}]`, "g"), "-"],
  [new RegExp(`[${POINTS}]`, "g"), "."],
  [new RegExp(`[${MIDDLE}]`, "g"), "\u00b7"],
  [new RegExp(`[${STROKES}]`, "g"), "/"],
  [new RegExp(`(?<=[\\d()+./\u00b7-]\\s?)[${UNSEEN}]|[${UNSEEN}](?=[\\d(+])`, "g"), " "],
] as const;
const HAS_OTHER = new RegExp(`[${DASHES.slice(1)}${POINTS}${MIDDLE}${STROKES}${UNSEEN}]`);

/** A text with the keyboard's sign, or a blank, in the place of each other one that means the same between digits. */
export const plainSigns = (text: string): string =>
  HAS_OTHER.test(text) ? OTHERS.reduce((left, [signs, one]) => left.replace(signs, one), text) : text;

/** What stands between two groups of one number, and a group. */
const BETWEEN = "(?:[^\\S\\r\\n\\t]{0,2}[./\u00b7-][^\\S\\r\\n\\t]{0,2}|[^\\S\\r\\n\\t]{1,3})";
/** A comma that ends a number: its digits up to there. */
const ENDED = new RegExp(
  `(?<![\\p{L}\\d$€£¥#]|\\d[.,:/-])\\(?\\d{1,15}\\)?(?:${BETWEEN}\\(?\\d{1,15}\\)?){0,7},(?=\\d)`,
  "gu",
);
/** A comma that a number follows, at the end of a line's first cell or of one between commas: before four digits or more,
 *  which are no thousands; or before groups enough for a number, the first of three digits. */
const BEGUN = new RegExp(
  `(?<=(?:^|[,;"\\r\\n])\\d{1,3}(?:,\\d{3}){0,3}),(?=\\d{4}|[1-9]\\d{2}(?:${BETWEEN}\\d{4}|(?:${BETWEEN}\\d{2,4}){2,5})(?!\\d))`,
  "gu",
);
/** The digits of a telephone number that nothing tells but its place or a word, at the fewest and at the most. */
const [FEWEST, MOST] = [7, 15];

export function numberSigns(text: string): string {
  const plain = plainSigns(text);
  if (!/\d,\(?\d/.test(plain)) return plain;
  return plain.replace(BEGUN, ";").replace(ENDED, (number) => {
    const groups = number.match(/\d+/g) ?? [];
    const digits = groups.reduce((sum, { length }) => sum + length, 0);
    // An amount has three digits at most before its first comma.
    const isNumber = digits >= FEWEST && digits <= MOST && (groups.length > 2 || (groups.at(-1)?.length ?? 0) > 3);
    return isNumber ? `${number.slice(0, -1)};` : number;
  });
}
