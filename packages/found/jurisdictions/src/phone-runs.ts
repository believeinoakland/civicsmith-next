// The telephone numbers that no North American shape tells: digits that a word calls one, and digits grouped as another
// country's numbers are.
import type { ContactPlace, View } from "../contract.ts";
import { DASHES, wordPiece } from "./localities.ts";

/** A group of a run's digits: where it stands, `open` being its place or that of the parenthesis right before it, and
 *  what parts it from the group before. */
type Group = { readonly open: number; readonly from: number; readonly to: number; readonly gap: string };
type Run = readonly Group[];

/** What stands between two groups of one number, and the second. */
const NEXT = new RegExp(`(?=\\D)(\\)?\\s{0,3}[${DASHES}./]?\\s{0,3})(\\(?)(\\d+)`, "y");
/** A sign that joins digits, with no blank. */
const JOIN = `[${DASHES}./]`;
/** A blank that ends no line. */
export const BLANK = "[^\\S\\r\\n]";
/** The most digits a number has, its country code with it. */
const MOST = 15;
/** The fewest that a word makes a number of, and the fewest of the next in a list. */
const FEWEST = 5;
const FEWEST_NEXT = 7;
/** As many digits as end a number where its line ends. */
const LINE_FULL = 9;
/** The digits of a postal code, which may stand before a number. */
const POSTAL = 5;
/** More than a number's digits and signs take up before a word in parentheses. */
const BACK = 100;

const sizeOf = (group: Group): number => group.to - group.from;
const digitsOf = (run: Run): number => run.reduce((sum, group) => sum + sizeOf(group), 0);

const tests = (pattern: RegExp, text: string, at: number): boolean => {
  pattern.lastIndex = at;
  return pattern.test(text);
};

const YEAR_FIRST = new RegExp(`(?:19|20)\\d{2}([${DASHES}/.])(\\d{1,2})\\1(\\d{1,2})(?!\\d|${JOIN}\\d)`, "y");
const YEAR_LAST = new RegExp(
  `(\\d{1,2})([${DASHES}/.\\s])(\\d{1,2})\\2((?:19|20)\\d{2}|\\d{2})(?!\\d|${JOIN}\\d)`,
  "y",
);
const isDay = (month: number, day: number): boolean => month >= 1 && month <= 12 && day >= 1 && day <= 31;
/** Where a whole date that begins at a place ends, or -1: its parts parted by one sign, the year first or last. */
function dateEnd(text: string, at: number): number {
  YEAR_FIRST.lastIndex = at;
  const first = YEAR_FIRST.exec(text);
  if (first) return isDay(Number(first[2]), Number(first[3])) ? YEAR_FIRST.lastIndex : -1;
  YEAR_LAST.lastIndex = at;
  const last = YEAR_LAST.exec(text);
  if (last === null || (last[4]?.length === 2 && last[2] !== "/")) return -1;
  const [one, other] = [Number(last[1]), Number(last[3])];
  return isDay(one, other) || isDay(other, one) ? YEAR_LAST.lastIndex : -1;
}
/** Digits that go on as a time or an amount does: "10:30", "10,000". */
const TIME_OR_AMOUNT = /\d+(?::\d|,\d{3}(?!\d))/y;

/** How the numbers of other countries are grouped that begin with no zero, where nothing else is grouped so. Three
 *  threes, two fours and four twos aren't among them: a table's figures, the years of a term and amounts are. */
const GAP = "[\\s.]";
const MARK = `[${DASHES}.\\s]`;
const YEAR = "(?:19|20)\\d{2}";
const SHAPES = [
  `\\d{2}${GAP}\\d{3}${GAP}\\d{2}${GAP}\\d{2}`,
  `(?:[78]${GAP})?\\(?\\d{3}\\)?${GAP}\\d{3}${MARK}\\d{2}${MARK}\\d{2}`,
  `\\d{3}${GAP}\\d{2}${GAP}\\d{2}${GAP}\\d{2}`,
  `\\d{2}\\s(?!${YEAR})\\d{4}\\s(?!${YEAR})\\d{4}`,
  `1[3-9]\\d\\s\\d{4}\\s\\d{4}`,
  `\\(\\d{2}\\)\\s?(?:\\d{4,5}${MARK}?\\d{4}|\\d{3}${MARK}?\\d{2}${MARK}?\\d{2})`,
].join("|");
const NO_START = "[\\p{L}\\p{N}_$€£¥#§]";
const SHAPED = new RegExp(
  `(?<!${NO_START}|\\d(?:\\s{1,3}|[${DASHES}.,:/]))(?=[(1-9])(?:${SHAPES})(?!\\d|[${DASHES}.,:/\\s]\\d)`,
  "gu",
);

/** Where a number may begin with a zero, in parentheses or not: neither a time's minutes nor the end of an amount, nor
 *  what a dash joins to capitals. What a sign joins to digits is asked apart, since those may be a number too. */
const ZERO = new RegExp(
  `(?<!${NO_START}|\\d:(?=\\d{2}(?!\\d))|[A-Z][${DASHES}]|(?<!\\d)\\d{1,3}(?:,\\d{3}){0,3},(?=\\d{3}(?!\\d)))\\(?0(?=[\\d)]|\\s?\\(|\\s\\d{3}\\s)`,
  "gu",
);
/** The fewest digits of a number that begins with a zero, and the most, but for an extension that a sign joins. */
const LEAST_ZERO = 9;
const MOST_ZERO = 12;
/** The fewest and the most of one that begins with "00" and the code of a country. */
const LEAST_ABROAD = 11;
const MOST_ABROAD = 17;
const ANOTHER_ZERO = new RegExp(`\\(?0(?:\\)?\\s?${JOIN}?\\s?\\(?\\d){${LEAST_ZERO - 1}}`, "y");
const GOES_ON = new RegExp(`[${DASHES}.]\\d`, "y");
/** What goes on as a number in hexadecimal digits does, "0853110449d70418". */
const HEXADECIMAL = /(?:[\da-f]{2,}|[\dA-F]{2,})(?!\p{L})/uy;
/** Digits that begin with a zero and are something else by their shape: a postal code with its four digits more; those
 *  of a parcel's number, parted by one sign or by blanks; and two times or two days of a month, "09.30 10.15". */
const NAMED_BY_SHAPE = new RegExp(
  [
    `^\\d{5}[${DASHES}]\\d{4}$`,
    `^\\d{3}(\\s?[${DASHES}.]\\s?|\\s)\\d{4}\\1(?:\\d{2}|\\d{3}(?:\\1\\d{2})?)$`,
    `^\\d{2}([${DASHES}./])\\d{2}(?:\\s|\\s?[${DASHES}]\\s?)\\d{2}\\2\\d{2}(?!\\2)`,
  ].join("|"),
);

/** Whether the groups of a run are sized as those of a number that begins with a zero. */
function isSizedAsZero(run: Run): boolean {
  const [head = 0, ...rest] = run.map(sizeOf);
  const isJoined = !/\s/.test(run.at(-1)?.gap ?? "");
  const count = digitsOf(run);
  if (count < LEAST_ZERO || (count > MOST_ZERO && !isJoined)) return false;
  if (rest.length === 0) return true;
  // The zero stands alone: "0 532 123 45 67", or before a code in parentheses.
  if (head === 1 && run[0]?.open === run[0]?.from && run[1]?.open === run[1]?.from) return rest.join() === "3,3,2,2";
  // A postal code, and seven digits after it.
  if (head === 5 && rest.length > 1 && count === MOST_ZERO) return false;
  return (
    head <= 5 + (rest.length === 1 ? 1 : 0) && rest.every((size, n) => size > 1 || (isJoined && n === rest.length - 1))
  );
}

/** What finds a text's other telephone numbers, given those that the finder knows by a North American shape or a country
 *  code, and the streets. */
export function otherPhonesFinder(view: View): (text: string, known: readonly ContactPlace[]) => ContactPlace[] {
  const word = wordPiece(view, "phone_words");
  // What may stand in parentheses beside a word or a number: "phone (work)".
  const note = "(?:\\s?\\([^()\\d\\r\\n]{1,20}\\))?";
  const before = new RegExp(`(?<![\\p{L}\\p{N}])${word}(?!\\p{L})${note}[${DASHES}\\s:.#=*]{0,6}(?=\\(?\\d)`, "giu");
  const after = new RegExp(`\\(\\s?${word}\\s?(?=[),;])`, "giu");
  const and = `(?:&|${wordPiece(view, "conjunctions")})${BLANK}+`;
  const extension = `(?:,?\\s?${wordPiece(view, "extension_words")}\\s?\\d{1,6}(?!\\d))?`;
  const another = new RegExp(
    `${extension}${note}(?:${BLANK}*[,;/]${BLANK}*(?:${and})?|${BLANK}+${and})(?=\\(?\\d)`,
    "iuy",
  );
  const reference = new RegExp(
    `(?<![\\p{L}\\p{N}])${wordPiece(view, "reference_words")}(?!\\p{L})[${DASHES}\\s:.#]{0,6}$`,
    "iu",
  );
  const ordinal = new RegExp(`\\d{1,3}${wordPiece(view, "ordinal_suffixes")}(?!\\p{L})`, "iuy");

  return (text, known) => {
    const begins = new Map(known.map((place) => [place.from, place]));
    const isWhole = (place: ContactPlace): boolean =>
      place.is === "street_address" || text.slice(place.from, place.to).replace(/\D/g, "").length >= 10;

    /** The groups of digits from a place on, up to `most` digits, that nothing tells from one number: neither a date, a
     *  time, an amount or an ordinal, nor, once `least` digits stand or a postal code may, a street or another whole
     *  number that begins there. */
    const runAt = (open: number, least: number, most: number, isEnd: (run: Run, next: Group) => boolean): Run => {
      const run: Group[] = [];
      let from = text.charAt(open) === "(" ? open + 1 : open;
      let to = from;
      while (/\d/.test(text.charAt(to))) to++;
      let next: Group = { open, from, to, gap: "" };
      for (let count = 0; ; ) {
        const last = run.at(-1);
        const other = begins.get(next.open) ?? begins.get(next.from);
        // A point before a blank ends a sentence, but where it parts the groups before it too.
        const isSentence = /\.\s/.test(next.gap) && count >= FEWEST && !/\.\s/.test(last?.gap ?? "");
        const isApart = last === undefined || /\s/.test(next.gap);
        const isOther = other && isWhole(other) && (count >= least || (other.is === "phone" && count === POSTAL));
        count += sizeOf(next);
        if (count > most || isSentence || (last && isOther)) break;
        if (isApart && (tests(TIME_OR_AMOUNT, text, next.from) || dateEnd(text, next.from) >= 0)) break;
        if (tests(ordinal, text, next.from) || (last && isEnd(run, next))) break;
        run.push(next);
        NEXT.lastIndex = next.to;
        const m = NEXT.exec(text);
        if (m === null) break;
        to = NEXT.lastIndex;
        from = to - (m[3]?.length ?? 0);
        next = { open: from - (m[2]?.length ?? 0), from, to, gap: m[1] ?? "" };
      }
      return run;
    };
    const placeOf = (run: Run): ContactPlace => ({ is: "phone", from: run[0]?.open ?? 0, to: run.at(-1)?.to ?? 0 });

    /** The number that a word makes of the digits at a place, or null. */
    const wordedAt = (open: number, fewest: number): ContactPlace | null => {
      const there = begins.get(open) ?? begins.get(open + 1);
      if (there && isWhole(there)) return there.is === "phone" ? there : null;
      const run = runAt(open, FEWEST, MOST, (so, { gap }) => /[\r\n]/.test(gap) && digitsOf(so) >= LINE_FULL);
      return digitsOf(run) >= fewest ? placeOf(run) : null;
    };
    /** The longest that ends where a word in parentheses follows, or null. */
    const wordedBefore = (end: number): ContactPlace | null => {
      const from = Math.max(0, end - BACK);
      for (const m of text.slice(from, end).matchAll(/\(?\d+/g)) {
        const open = from + m.index;
        if (/[\d$]/.test(text.charAt(open - 1))) continue;
        const run = runAt(open, FEWEST, MOST, () => false);
        if (digitsOf(run) >= FEWEST && /^\)?\s*$/.test(text.slice(placeOf(run).to, end))) return placeOf(run);
      }
      return null;
    };

    /** Whether a word right before a place says that a number of another kind stands there. */
    const isReference = (open: number): boolean => reference.test(text.slice(Math.max(0, open - BACK), open));
    /** The number that begins with a zero at a place, or null. */
    const zeroAt = (open: number): ContactPlace | null => {
      const isAbroad = text.startsWith("00", text.charAt(open) === "(" ? open + 1 : open);
      const least = isAbroad ? LEAST_ABROAD : LEAST_ZERO;
      const run = runAt(open, least, MOST_ABROAD, (so, next) => {
        const count = digitsOf(so);
        if (count < least) return false;
        if (tests(ANOTHER_ZERO, text, next.open) || next.gap.includes("/")) return true;
        if (!/\s/.test(next.gap)) return false;
        if (/[\r\n]/.test(next.gap)) return true;
        if (isAbroad) return false;
        // Nine digits may lack their last ones; ten go on only as they are grouped so far.
        const [first = next, last = next] = [so[0], so.at(-1)];
        const isGrouped = count < 10 ? sizeOf(next) > 1 : sizeOf(first) > 2 && sizeOf(next) === sizeOf(last);
        return so.length === 1 || !isGrouped || count + sizeOf(next) > MOST_ZERO;
      });
      if (run.length === 0) return null;
      const place = placeOf(run);
      const written = text.slice(place.from, place.to);
      const isSized = isAbroad ? /^\(?00\)?\s?[1-9]/.test(written) && digitsOf(run) >= least : isSizedAsZero(run);
      const goesOn = tests(GOES_ON, text, place.to) && !tests(ANOTHER_ZERO, text, place.to + 1);
      if (!isSized || goesOn || NAMED_BY_SHAPE.test(written)) return null;
      return tests(HEXADECIMAL, text, place.to) || isReference(open) ? null : place;
    };

    const found: ContactPlace[] = [];
    let past = 0;
    for (const m of text.matchAll(before)) {
      let open = m.index + m[0].length;
      if (open < past) continue;
      // The numbers of a list that the word begins.
      for (let fewest = FEWEST; ; fewest = FEWEST_NEXT) {
        const place = wordedAt(open, fewest);
        if (place === null) break;
        found.push(place);
        past = place.to;
        another.lastIndex = past;
        if (!another.test(text)) break;
        open = another.lastIndex;
      }
    }
    for (const m of text.matchAll(after)) {
      const place = wordedBefore(m.index);
      if (place) found.push(place);
    }
    past = 0;
    const joined = new RegExp(`\\d${JOIN}$`);
    for (const { index } of text.matchAll(ZERO)) {
      if (index < past || (index - 1 !== past && joined.test(text.slice(Math.max(0, index - 2), index)))) continue;
      past = Math.max(past, dateEnd(text, index));
      const place = zeroAt(index);
      if (place === null) continue;
      found.push(place);
      past = place.to;
    }
    for (const { 0: written, index } of text.matchAll(SHAPED))
      if (!isReference(index)) found.push({ is: "phone", from: index, to: index + written.length });
    return found;
  };
}
