// The telephone numbers that no North American shape tells: digits that a word calls one, and digits grouped as another
// country's numbers are.
import type { ContactPlace, View } from "../contract.ts";
import { DASHES, wordPiece } from "./localities.ts";

/** A group of a run's digits: where it stands, `open` being its place or that of the parenthesis right before it, and
 *  what parts it from the group before. */
type Group = { readonly open: number; readonly from: number; readonly to: number; readonly gap: string };
type Run = readonly Group[];
/** The number that a word makes of digits; where another begins right after it; and whether that one stopped its reading. */
type Worded = { readonly place: ContactPlace; readonly next: number | null; readonly isCut: boolean };

/** The dots at half height that may join digits, with no blank: "06\u00b712\u00b734\u00b756\u00b778". Between blanks they part a line's items. */
const DOTS = "\u00b7\u2022\u2219\u22c5";
/** What stands between two groups of one number, and the second. */
const NEXT = new RegExp(`(?=\\D)(\\)?\\s{0,3}[${DASHES}./]?\\s{0,3}|[${DOTS}])(\\(?)(\\d+)`, "y");
/** A sign that joins digits, with no blank. */
const JOIN = `[${DASHES}./${DOTS}]`;
/** A blank that ends no line. */
export const BLANK = "[^\\S\\r\\n]";
/** The most digits a number has, its country code with it, but for what is dialled before that. */
const MOST = 15;
/** The fewest that a word makes a number of, and the fewest of the next in a list. */
const FEWEST = 5;
const FEWEST_NEXT = 7;
/** As many digits, run together, as end a number where its line ends. */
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

const YEAR = "(?:19|20)\\d{2}";
const MONTH = "(?:0?[1-9]|1[0-2])";
const DAY = "(?:0?[1-9]|[12]\\d|3[01])";
/** What parts the two ends of a range. */
const TO = `\\s{0,3}[${DASHES}/]\\s{0,3}`;
/** Whole dates, each one's parts parted by one sign, alone or up to four in a range; and the ranges whose first end lacks
 *  its year, or its days. A year of two digits tells a date with "/", or beside a like one that another sign parts. */
const DATES = [`[${DASHES}]`, "/", "\\.", "\\s"].flatMap((sign) => {
  const day = `(?:${MONTH}${sign}${DAY}|${DAY}${sign}${MONTH})`;
  const date = `(?:${day}${sign}${YEAR}|${YEAR}${sign}${MONTH}${sign}${DAY})`;
  const short = `${day}${sign}\\d{2}`;
  const whole = `${date}(?:${TO}${date}){0,3}`;
  if (sign === "\\s") return [whole];
  const to = `(?:\\s{1,3}|\\s{0,3}(?!${sign})[${DASHES}/]\\s{0,3})`;
  return [
    whole,
    `${short}${to}${short}`,
    ...(sign === "/" ? [short] : []),
    `${day}${to}(?:${day}|${DAY})${sign}${YEAR}`,
    `${MONTH}${sign}${YEAR}${TO}${MONTH}${sign}${YEAR}`,
  ];
});
const DATED = new RegExp(`(?:${DATES.join("|")})(?!\\d|${JOIN}\\d)`, "y");
/** Where a date or a range of dates that begins at a place ends, or -1. */
const dateEnd = (text: string, at: number): number => (tests(DATED, text, at) ? DATED.lastIndex : -1);
/** Digits that go on as a time or an amount does: "10:30", "10,000". */
const TIME_OR_AMOUNT = /\d+(?::\d|,\d{3}(?!\d))/y;

/** A postal code with its four digits more, at the end of digits. */
const POSTAL_END = new RegExp(`(?<!\\d)\\d{5}[${DASHES}]\\d{4}$`);
/** Digits that end so and are a number of Brazil's: an area's code, with no zero in it, before a mobile's nine digits. */
const BRAZILIAN = new RegExp(`^(?:55\\s)?[1-9][1-9]\\s9\\d{4}[${DASHES}]\\d{4}$`);
const HOUR = "(?:[01]\\d|2[0-3])[0-5]\\d";
/** What digits beside a slight sign are, by their shape, where they are no number: a postal code with four more; years or
 *  spans of them; clock hours; a docket's number; single digits in pairs; a figure with decimals; and a section of a code. */
const NO_SLIGHT = new RegExp(
  [
    `(?<!\\d)\\d{5}[${DASHES}]\\d{4}(?!\\d)`,
    `^${YEAR}(?:[${DASHES}/]\\d{2}(?!\\d))?(?:[\\s${DASHES}/]{1,3}${YEAR}(?:[${DASHES}/]\\d{2}(?!\\d))?)+`,
    `^${HOUR}\\s?[${DASHES}]\\s?${HOUR}(?!\\d)`,
    `^\\d{2}[${DASHES}]\\d{4,5}$`,
    `^\\d[${DASHES}]\\d{1,2}\\s`,
    `(?<![\\d.])\\d+\\.\\d+(?!\\.?\\d)`,
    `(?<![\\d.])(?:\\d{1,2}(?:\\.\\d{1,3}){2}|\\d{1,2}\\.\\d{2,3}\\.\\d{3}\\.\\d{1,3}|\\d{4,5}(?:\\.\\d{1,2}){2,3})(?!\\.?\\d)`,
  ].join("|"),
);
/** A range of pages, or of two fives. */
const RANGE = new RegExp(`^([12]\\d{3}|\\d{5})\\s?[${DASHES}]\\s?([12]\\d{3}|\\d{5})$`);
/** How far apart the ends of a range are at most beside an abbreviation, of four digits and of five. */
const RANGE_SHORT = [100, 2000] as const;
/** Whether digits are written as a range is, the lower end first. */
function isRange(written: string, isShort: boolean): boolean {
  const [, low = "", high = ""] = RANGE.exec(written) ?? [];
  const apart = Number(high) - Number(low);
  return (
    low.length > 0 &&
    low.length === high.length &&
    apart > 0 &&
    (!isShort || apart < RANGE_SHORT[low.length === 4 ? 0 : 1])
  );
}

/** A row of figures on one line, from its first. */
const ROW = new RegExp(`\\(?\\d+(?:(?:\\)?${BLANK}{1,3}|\\)?${BLANK}?[${DASHES}./]${BLANK}?)\\(?\\d+)*`, "y");
/** Whether digits are written as sums, counts or a day are, so that a word which means other things beside a telephone
 *  says nothing of them: a round sum or a day run together, "1 250 000", a count and round sums, round sums side by
 *  side, figures that rise by even steps, and three sums or more of about one size. The more figures stand in a row, the
 *  less round each need be. */
function isFigures(written: string): boolean {
  const groups = written.match(/\d+/g) ?? [];
  const [first = "", ...rest] = groups;
  if (rest.length === 0)
    return /^\d{4,5}000$/.test(first) || /^(?:19|20)\d\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\d|3[01])$/.test(first);
  if (/^\d\s\d{3}\s\d{3}$/.test(written)) return true;
  const areRound = (some: readonly string[], by: number): boolean => some.every((group) => Number(group) % by === 0);
  if (first.length <= 2 && rest.every((group) => group.length >= 4) && areRound(rest, 100)) return true;
  const end = groups.findIndex((group) => group.length < 4);
  const sums = end < 0 ? groups : groups.slice(0, end);
  if (sums.length >= 2 && areRound(sums, 50)) return true;
  if (groups.length < 3) return false;
  if (areRound(groups, groups.length === 3 ? 10 : 5)) return true;
  // Whole numbers side by side are alike in size too: of eight digits or more, or of seven that "/" parts.
  if (groups.some((group) => group.length >= (written.includes("/") ? 7 : 8))) return false;
  const sizes = sums.map(Number);
  if (sums.length >= 3 && Math.min(...sizes) >= 0.75 * Math.max(...sizes)) return true;
  const step = Number(rest[0]) - Number(first);
  const isEven = groups.every((group, n) => Number(group) === Number(first) + n * step);
  return isEven && (Math.abs(step) <= 10 || step % 5 === 0);
}
/** A letter right after digits that is no extension's. */
const LETTERED = /(?!x\d)\p{L}/iuy;

/** How the numbers of other countries are grouped that begin with no zero, where nothing else is grouped so. Three
 *  threes, two fours and four twos aren't among them: a table's figures, the years of a term and amounts are. */
const GAP = "[\\s.]";
const MARK = `[${DASHES}.\\s]`;
const SHAPES = [
  `\\d{2}${GAP}\\d{3}${GAP}\\d{2}${GAP}\\d{2}`,
  `(?:[78]${GAP})?\\(?\\d{3}\\)?${GAP}\\d{3}${MARK}\\d{2}${MARK}\\d{2}`,
  `\\d{3}${GAP}\\d{2}${GAP}\\d{2}${GAP}\\d{2}`,
  `\\d{2}\\s(?!${YEAR})\\d{4}\\s(?!${YEAR})\\d{4}`,
  `1[3-9]\\d\\s\\d{4}\\s\\d{4}`,
  // Figures may stand after a loss in parentheses, "(20) 172 172 122", so blanks alone part no threes or twos here.
  `\\(\\d{2}\\)\\s?(?!${YEAR}\\s${YEAR})(?:(?:\\d\\s)?\\d{4,5}${MARK}?\\d{4}|\\d{5}\\s?\\d{5}|\\d{3}(?:${JOIN}?\\d{3}){2}|\\d{3}${MARK}?\\d{2}${MARK}?\\d{2})`,
].join("|");
const NO_START = "[\\p{L}\\p{N}_]|[$€£¥#§]\\s?";
const SHAPED = new RegExp(
  `(?<!${NO_START}|\\d(?:\\s{1,3}|[${DASHES}.,:/]))(?=[(1-9])(?:${SHAPES})(?:,(?:${SHAPES}))*(?!\\d|[${DASHES}.,:/\\s]\\d)`,
  "gu",
);

/** Where a number may begin with a zero, in parentheses or not: neither a time's minutes nor the end of an amount, nor
 *  what a dash joins to capitals. What a sign joins to digits is asked apart, since those may be a number too. */
const ZERO = new RegExp(
  `(?<!${NO_START}|\\d:(?=\\d{2}(?!\\d))|[A-Z][${DASHES}]|(?<!\\d)\\d{1,3}(?:,\\d{3}){0,3},(?=\\d{3}(?!\\d|\\s\\d{4}\\s\\d{4}(?!\\d))))\\(?0(?=[\\d)${DOTS}]|\\s?\\(|\\s\\d{3}\\s|\\s\\d{2,4}(?:\\s?/|\\)))`,
  "gu",
);
/** The fewest digits of a number that begins with a zero, and the most, but for an extension that a sign joins: run
 *  together, and in groups, where a carrier's code or a mobile's may stand before it, "044 55 1234 5678". */
const LEAST_ZERO = 9;
const MOST_TOGETHER = 12;
const MOST_ZERO = 14;
/** What is dialled before the code of a country, from most of them and from North America, where an area may have it. */
const ABROAD = /\(?(00|011)\)?[\s./\p{Pd}]{0,3}\(?[1-9]/uy;
/** The fewest digits of a number that begins so. */
const LEAST_ABROAD = 11;
const ANOTHER_ZERO = new RegExp(`\\(?0(?:\\)?\\s?${JOIN}?\\s?\\(?\\d){${LEAST_ZERO - 1}}`, "y");
const GOES_ON = new RegExp(`[${DASHES}.]\\d`, "y");
/** What goes on as a number in hexadecimal digits does, "0853110449d70418". */
const HEXADECIMAL = /(?:[\da-f]{2,}|[\dA-F]{2,})(?!\p{L})/uy;
/** Digits that begin with a zero and are something else by their shape: a postal code with its four digits more; those
 *  of a parcel's number, parted by one sign; and two times or two days of a month, "09.30 10.15". */
const NAMED_BY_SHAPE = new RegExp(
  [
    `^\\d{5}[${DASHES}]\\d{4}$`,
    `^\\d{3}(\\s?[${DASHES}.]\\s?)\\d{4}\\1(?:\\d{2}|\\d{3}(?:\\1\\d{2})?)$`,
    `^\\d{2}([${DASHES}./])\\d{2}(?:\\s|\\s?[${DASHES}]\\s?)\\d{2}\\2\\d{2}(?!\\2)`,
  ].join("|"),
);

/** Whether the groups of a run are sized as those of a number that begins with a zero. */
function isSizedAsZero(run: Run): boolean {
  const [head = 0, ...rest] = run.map(sizeOf);
  const isJoined = !/\s/.test(run.at(-1)?.gap ?? "");
  const count = digitsOf(run);
  if (count < LEAST_ZERO || (count > MOST_ZERO && !isJoined)) return false;
  if (rest.length === 0) return count <= MOST_TOGETHER;
  // The zero stands alone: "0 532 123 45 67", or before a code in parentheses or before a slash, "0 30 / 12 34 56 78".
  const isCode = run[0]?.open !== run[0]?.from || run[1]?.open !== run[1]?.from || run[2]?.gap.includes("/");
  if (head === 1 && !isCode) return rest.join() === "3,3,2,2";
  // A postal code, and seven digits after it.
  if (head === POSTAL && rest.join() === "3,4") return false;
  return (
    head <= 5 + (rest.length === 1 ? 1 : 0) &&
    // "(0)6 12 34 56 78" has one digit alone.
    rest.every((size, n) => size > 1 || (isJoined && n === rest.length - 1) || (n === 0 && run[1]?.gap === ")"))
  );
}

/** What finds a text's other telephone numbers, given those that the finder knows by a North American shape or a country
 *  code, and the streets. */
export function otherPhonesFinder(view: View): (text: string, known: readonly ContactPlace[]) => ContactPlace[] {
  const word = wordPiece(view, "phone_words");
  // What may stand in parentheses beside a word or a number: "phone (work)".
  const note = "(?:\\s?\\([^()\\d\\r\\n]{1,20}\\))?";
  // An abbreviation that means other things too: a slighter sign, and none beside figures.
  const short = wordPiece(view, "phone_short_words");
  const either = `(?:${word}|(?<short>${short}))`;
  const before = new RegExp(`(?<![\\p{L}\\p{N}])${either}(?!\\p{L})${note}[${DASHES}\\s:.#=*]{0,6}(?=\\(?\\d)`, "giu");
  // The word may have two before it and one after: "(his cell)", "(WhatsApp only)".
  const other = "[^\\s()/\\d]{1,20}";
  const after = new RegExp(
    `\\(\\s?(?:${other}[\\s/]){0,2}${either}(?!\\p{L})\\.?(?=\\s?[),;/&]|\\s${other}\\s?\\))`,
    "giu",
  );
  // What stands right before digits is of those, "94612-1234 phone 555-0100", "Phone/Fax (510) 555-0100".
  const last = wordPiece(view, "phone_after_words");
  const others = `(?!${word}(?:\\s?[/&]\\s?${word})?${note}[${DASHES}\\s:.#=*|+]{0,6}\\(?\\d)`;
  const bareOf = (said: string): RegExp =>
    new RegExp(
      `(?<=\\d\\)?)(?:${BLANK}{1,3}|${BLANK}{0,3}[${DASHES},;:/|]${BLANK}{0,3})(?=${said})${others}${said}(?!\\p{L})(?!\\.?[${DASHES}\\s:.#=*]{0,6}\\(?\\d)`,
      "giu",
    );
  const bare = bareOf(last);
  const shortBare = bareOf(short);
  // A letter or a word that is a sign by its colon or its brackets: "home: 612 345 678", "(m) 612 345 678".
  const side = wordPiece(view, "phone_side_words");
  const inBrackets = `[(\\[]\\s?(?:${side}|${last}|${word})\\.?\\s?[)\\]]`;
  const sideBefore = new RegExp(
    `(?:(?=\\p{L})(?<![\\p{L}\\p{N}])${side}\\.?\\s?:|${inBrackets}:?)\\s{0,3}(?=\\(?\\d)`,
    "giu",
  );
  const sideAfter = new RegExp(`(?<=\\d\\)?)${BLANK}{0,3}${inBrackets}`, "giu");
  const shortInBrackets = `[(\\[]\\s?${short}\\.?\\s?[)\\]]`;
  const shortBefore = new RegExp(`${shortInBrackets}:?\\s{0,3}(?=\\(?\\d)`, "giu");
  const shortAfter = new RegExp(`(?<=\\d\\)?)${BLANK}{0,3}${shortInBrackets}`, "giu");
  const and = `(?:&|${wordPiece(view, "conjunctions")})${BLANK}+`;
  const extension = `(?:,?\\s?${wordPiece(view, "extension_words")}\\s?\\d{1,6}(?!\\d))?`;
  const another = new RegExp(
    `${extension}${note}(?:${BLANK}*[,;/]${BLANK}*(?:${and})?|${BLANK}+${and})(?=\\(?\\d)`,
    "iuy",
  );
  const reference = new RegExp(
    `(?<![\\p{L}\\p{N}])${wordPiece(view, "reference_words", "parcel_words")}(?!\\p{L})[${DASHES}\\s:.#]{0,6}$`,
    "iu",
  );
  const parcel = new RegExp(`(?<![\\p{L}\\p{N}])${wordPiece(view, "parcel_words")}(?!\\p{L})[\\s:#]{0,6}$`, "iu");
  const nextNamed = new RegExp(`^(?:${BLANK}*[,;]${BLANK}*(?:${and})?|${BLANK}+${and})$`, "iu");
  const ordinal = new RegExp(`\\d{1,3}${wordPiece(view, "ordinal_suffixes")}(?!\\p{L})`, "iuy");

  return (text, known) => {
    const begins = new Map(known.map((place) => [place.from, place]));
    const isWhole = (place: ContactPlace): boolean =>
      place.is === "street_address" || text.slice(place.from, place.to).replace(/\D/g, "").length >= 10;
    const wholeEnds = new Set(known.filter((place) => place.is === "phone" && isWhole(place)).map(({ to }) => to));
    // Where digits stand within a number already known, so that none is read from its middle on.
    const within = new Set(
      known.flatMap(({ is, from, to }) =>
        is === "phone" ? Array.from({ length: to - from - 1 }, (_, n) => from + 1 + n) : [],
      ),
    );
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
        const isNext = other?.is === "phone" && last !== undefined && begins.get(open)?.to === last.to;
        const isOther = other && isWhole(other) && (count >= least || (other.is === "phone" && count === POSTAL));
        count += sizeOf(next);
        if (count > most || isSentence || isNext || (last && isOther)) break;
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
    /** The first groups of a run, up to so many digits. */
    const upTo = (run: Run, most: number): Run => run.filter((_, n) => digitsOf(run.slice(0, n + 1)) <= most);
    /** What is dialled before a country's code at a place, or "". */
    const abroadAt = (open: number): string => {
      ABROAD.lastIndex = open;
      return ABROAD.exec(text)?.[1] ?? "";
    };
    const mostAt = (open: number): number => MOST + abroadAt(open).length;
    const placeOf = (run: Run): ContactPlace => ({ is: "phone", from: run[0]?.open ?? 0, to: run.at(-1)?.to ?? 0 });

    /** How many groups of a run are its first number, where a word says that numbers stand here: all, or those before a
     *  second one, which is grouped as they are, or stands after "/", or whose digits are more than one number has. */
    const firstOf = (run: Run, most: number): number => {
      const left = (n: number): number => digitsOf(run.slice(n));
      const whole = run.flatMap((_, n) => {
        return n > 0 && digitsOf(run.slice(0, n)) >= FEWEST_NEXT && left(n) >= FEWEST_NEXT ? [n] : [];
      });
      const isAlike = (n: number): boolean =>
        run.length >= 2 * n && run.slice(0, n).every((group, k) => sizeOf(group) === sizeOf(run[n + k] ?? group));
      const parts = whole.find((n) => isAlike(n) || run[n]?.gap.includes("/"));
      return parts ?? (digitsOf(run) > most ? whole[0] : undefined) ?? run.length;
    };
    /** Where a whole North American number begins that blanks alone part, within and from the digits before it: of
     *  numbers in a row, "7123 4567 612 345 679 7123 4568", it may be the middle of several. */
    const blankAt = (to: number): number | null => {
      const from = to + (/^\s{1,3}/.exec(text.slice(to, to + 3))?.[0].length ?? 0);
      const known = from > to ? begins.get(from) : undefined;
      return known?.is === "phone" && isWhole(known) && /^[\d\s]+$/.test(text.slice(from, known.to)) ? from : null;
    };
    /** The number that a word makes of the digits at a place, and where another begins right after it; or null. */
    const wordedAt = (open: number, fewest: number, isCut: boolean): Worded | null => {
      const there = begins.get(open) ?? begins.get(open + 1);
      if (there && isWhole(there)) {
        if (there.is !== "phone") return null;
        // Read on, for its last digits may be the first of one more.
        const place = isCut ? placeOf(runAt(open, FEWEST_NEXT, MOST, () => false)) : there;
        return { place: place.to > there.to ? place : there, next: null, isCut: false };
      }
      const most = mostAt(open);
      // Read as far as a second number may go, so that none is cut.
      const read = runAt(open, FEWEST_NEXT, 2 * MOST, (so, { gap }) => {
        return so.length === 1 && /[\r\n]/.test(gap) && digitsOf(so) >= LINE_FULL;
      });
      const first = firstOf(read, most);
      const run = first < read.length ? read.slice(0, first) : upTo(read, most);
      if (digitsOf(run) < fewest) return null;
      const place = placeOf(run);
      const next = read[run.length]?.open ?? null;
      const cut = next === null ? blankAt(place.to) : null;
      return { place, next: next ?? cut, isCut: cut !== null };
    };
    /** Whether a slight sign makes no number of a stretch by its shape, which is another thing's; an abbreviation makes
     *  none of figures either, nor of the first ones of a row of them. */
    const isNoSlight = ({ from, to }: ContactPlace, isShort: boolean): boolean => {
      const written = text.slice(from, to);
      if ((NO_SLIGHT.test(written) && !BRAZILIAN.test(written)) || isRange(written, isShort)) return true;
      ROW.lastIndex = from;
      return isShort && (isFigures(written) || isFigures(ROW.exec(text)?.[0] ?? ""));
    };
    /** The longest that ends where a word follows, in parentheses or as a slighter sign, or null. A slight one makes a
     *  number only of as many digits as one has, that nothing right before names and whose shape is no other thing's. */
    const wordedBefore = (end: number, isSlight: boolean, isShort = false): ContactPlace | null => {
      const from = Math.max(0, end - BACK);
      const ends = from + text.slice(from, end).trimEnd().length;
      if (wholeEnds.has(ends) || (isSlight && within.has(ends - 1))) return null;
      const fewest = isSlight ? FEWEST_NEXT : FEWEST;
      let past = 0;
      for (const m of text.slice(from, end).matchAll(/\(?\d+/g)) {
        const open = from + m.index;
        if (open < past || within.has(open) || /[\d$]/.test(text.charAt(open - 1))) continue;
        past = dateEnd(text, open);
        const run = runAt(open, FEWEST, mostAt(open), () => false);
        if (digitsOf(run) < fewest || !/^\)?\s*$/.test(text.slice(placeOf(run).to, end))) continue;
        const names = isSlight ? reference : parcel;
        const place = placeOf(run);
        const isPostal = POSTAL_END.test(written(run)) && !BRAZILIAN.test(written(run));
        const isNone = isPostal || (isSlight && isNoSlight(place, isShort));
        return isNone || names.test(text.slice(Math.max(0, open - BACK), open)) ? null : place;
      }
      return null;
    };

    /** The last stretch that a word names as another kind's, and how it is written. */
    let named = { to: -1, written: "" };
    /** Whether a word right before a stretch says that a number of another kind stands there, or before the first of a
     *  list whose every number is written alike. */
    const isReference = (open: number, to: number): boolean => {
      const written = text.slice(open, to).replace(/\d/g, "0");
      const isNext =
        named.to >= 0 &&
        open - named.to < BACK &&
        written === named.written &&
        nextNamed.test(text.slice(named.to, open));
      if (!isNext && !reference.test(text.slice(Math.max(0, open - BACK), open))) return false;
      named = { to, written };
      return true;
    };
    const written = (run: Run): string => text.slice(run[0]?.open, run.at(-1)?.to);
    /** The number that begins with a zero at a place, or null. */
    const zeroAt = (open: number): ContactPlace | null => {
      const dialled = abroadAt(open);
      const isAbroad = dialled !== "" || text.startsWith("00", text.charAt(open) === "(" ? open + 1 : open);
      // An area of a country may have the code 011 as well.
      const isHome = !isAbroad || dialled === "011";
      const least = isHome ? LEAST_ZERO : LEAST_ABROAD;
      const run = runAt(open, least, mostAt(open), (so, next) => {
        const count = digitsOf(so);
        if (count < least) return false;
        if (tests(ANOTHER_ZERO, text, next.open) || next.gap.includes("/")) return true;
        if (!/\s/.test(next.gap)) return false;
        if (NAMED_BY_SHAPE.test(written(so))) return true;
        // Digits run together lack none, nor do five twos; others may lack their last ones.
        if (so.length === 1) return true;
        if (isAbroad) return false;
        const isFull = so.length === 5 && so.every((group) => sizeOf(group) === 2);
        return isFull || sizeOf(next) === 1 || count + sizeOf(next) > MOST_ZERO;
      });
      if (run.length === 0) return null;
      const place = placeOf(run);
      const isSized = (dialled !== "" && digitsOf(run) >= LEAST_ABROAD) || (isHome && isSizedAsZero(run));
      const goesOn = tests(GOES_ON, text, place.to) && !tests(ANOTHER_ZERO, text, place.to + 1);
      if (!isSized || goesOn || NAMED_BY_SHAPE.test(written(run))) return null;
      return tests(HEXADECIMAL, text, place.to) || isReference(open, place.to) ? null : place;
    };

    const found: ContactPlace[] = [];
    /** Finds the numbers of a list that a word begins, and answers where the last ends, or -1. `short` is where that word
     *  stands if it is an abbreviation that means other things too. */
    const listFrom = (begin: number, isSlight: boolean, short = -1): number => {
      const isShort = short >= 0;
      let past = -1;
      let open = begin;
      let isCut = false;
      for (let fewest = isSlight ? FEWEST_NEXT : FEWEST; ; fewest = FEWEST_NEXT) {
        const one = wordedAt(open, fewest, isCut);
        if (one === null) break;
        if (isSlight && (isNoSlight(one.place, isShort) || tests(LETTERED, text, one.place.to))) break;
        // Under a column's heading each figure has a line of its own.
        if (isShort && past < 0 && (text.slice(short, one.place.to).match(/\r\n?|\n/g)?.length ?? 0) > 1) break;
        isCut = one.isCut;
        found.push(one.place);
        past = one.place.to;
        if (one.next !== null) {
          open = one.next;
          continue;
        }
        another.lastIndex = past;
        if (!another.test(text)) break;
        open = another.lastIndex;
      }
      return past;
    };
    let past = 0;
    for (const m of text.matchAll(before)) {
      const open = m.index + m[0].length;
      // One letter with no colon is a slight sign, and a capital.
      const isLetter = /^\p{L}[\s.]+$/u.test(m[0]);
      if (open < past || (isLetter && !/^\p{Lu}/u.test(m[0]))) continue;
      const isShort = m.groups?.short !== undefined;
      past = Math.max(past, listFrom(open, isLetter || isShort, isShort ? m.index : -1));
    }
    for (const m of text.matchAll(sideBefore)) listFrom(m.index + m[0].length, true);
    for (const m of text.matchAll(shortBefore)) listFrom(m.index + m[0].length, true, m.index);
    for (const m of text.matchAll(after)) {
      const isShort = m.groups?.short !== undefined;
      const place = wordedBefore(m.index, isShort, isShort);
      if (place) found.push(place);
    }
    for (const m of [...text.matchAll(shortBare), ...text.matchAll(shortAfter)]) {
      const place = wordedBefore(m.index, true, true);
      if (place) found.push(place);
    }
    for (const m of [...text.matchAll(bare), ...text.matchAll(sideAfter)]) {
      const place = wordedBefore(m.index, true);
      if (place) found.push(place);
    }
    past = 0;
    const joined = new RegExp(`\\d${JOIN}$`);
    for (const { index } of text.matchAll(ZERO)) {
      if (within.has(index)) continue;
      if (index < past || (index - 1 !== past && joined.test(text.slice(Math.max(0, index - 2), index)))) continue;
      past = Math.max(past, dateEnd(text, index));
      const place = zeroAt(index);
      if (place === null) continue;
      found.push(place);
      past = place.to;
    }
    for (const { 0: list, index } of text.matchAll(SHAPED)) {
      let from = index;
      for (const written of list.split(",")) {
        const to = from + written.length;
        const isDate = written.startsWith("(") && dateEnd(text, from + written.search(/\d(?!\d?\))/)) >= 0;
        if (!isDate && !isReference(from, to)) found.push({ is: "phone", from, to });
        from = to + 1;
      }
    }
    return found;
  };
}
