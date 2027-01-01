// Where a text holds a telephone number or a street address, by their shapes and the words of the view's language, so
// that whoever takes words from a source can leave both behind; and the marks that stand in their place.
import type { ContactCutter, ContactFinder, ContactPlace, View } from "../contract.ts";
import { languageWords } from "./languages/words.ts";
import { addressesHeld, wordPiece, wordSources } from "./localities.ts";
import { BLANK, DASHES, otherPhonesFinder } from "./phone-runs.ts";
import { plainSigns } from "./signs.ts";

/** What stands between two groups of a telephone number, and what may after its area code. */
const GAP = `(?:\\s?[${DASHES}./]\\s?|\\s)`;
/** Where ten digits part after an area code in parentheses, or before three more. */
const CLOSED = `\\)\\s?[${DASHES}./]?\\s?`;
/** The first digits of an area code and of an exchange, of which no North American number has a 0 or a 1 in front. */
const FIRST = "[2-9]\\d{2}";
/** What joins digits into one run. */
const JOIN = `[${DASHES}.]`;
/** What stands before seven digits that are the end of ten which no telephone number can be, but where a dash or a point
 *  alone joins them, which `runAt` tells. Where only the three before them can't be an area code, a blank there may part
 *  two things, as in "Suite 100 555-0100". */
const NO_NUMBER = [
  `(?<![\\d$])(?:\\(\\d{3}${CLOSED}|\\d{3}(?:\\s(?:[${DASHES}./]\\s?)?|[${DASHES}./]\\s|/))(?=[01])`,
  `\\([01]\\d{2}${CLOSED}`,
].join("|");
/** What stands before digits that a blank parts from the end of a parcel's number: "024-0481-212 555-0100". */
const PARCEL_BEFORE = `(?<!\\d${JOIN}?)[01]\\d{2}${JOIN}\\d{4}${JOIN}`;
/** Ten digits, or eleven beginning with 1, run together. */
const TOGETHER = `1?${FIRST}${FIRST}\\d{4}`;
const PHONE = [
  // One with its country code.
  `\\+\\d{1,3}(?:\\s?[${DASHES}./]?\\s?\\(?\\d{1,5}\\)?){1,6}(?!\\d)`,
  // One with its area code, in parentheses or with a mark after it.
  `(?<![\\d$])(?<!${PARCEL_BEFORE})(?:1${GAP})?(?:\\(${FIRST}${CLOSED}|${FIRST}${GAP})${FIRST}${GAP}?\\d{4}(?!\\d)`,
  // One with no area code. A blank between its digits may part two things, so what is joined before it then keeps it only
  // where it can begin a number.
  `(?<![\\d$])(?<!${PARCEL_BEFORE})(?!(?<=${NO_NUMBER})\\d{3}[${DASHES}.\\s]\\d{4}(?!${JOIN}\\d))(?!(?<=\\d${JOIN})[01]\\d{2}\\s)(?![01]\\d{2}\\s\\d{4}\\s\\d{3}(?!${JOIN}?\\d))\\d{3}[${DASHES}.\\s]\\d{4}(?!\\d)`,
  // One run together; ten digits that are a decimal's fraction, with nothing joined after them, are none.
  `(?<!\\d)(?!(?<=(?<!\\d${JOIN}?)\\d{1,9}\\.)\\d{10}(?!${JOIN}?\\d))${TOGETHER}(?![\\d@])`,
].join("|");

/** A whole number that a dash or a point may join to another. */
const WHOLE = `(?:(?:(?:1${GAP})?(?:\\(${FIRST}${CLOSED}|${FIRST}${GAP}))?${FIRST}[${DASHES}.\\s]\\d{4}|${TOGETHER})`;
const WHOLES = new RegExp(`^${WHOLE}(?:${JOIN}${WHOLE})*(?!\\d)`);
/** More than what can stand between the end of a run and that of a number that begins in it and goes on after a blank. */
const PAST_RUN = 24;
/** What follows the first three digits of a parcel's number, parted by one sign throughout. */
const PARCEL_AFTER = `(?:${[DASHES, "\\."]
  .map((sign) => `${sign}\\d{4}${sign}(?:\\d{2}|\\d{3}(?:${sign}\\d{2})?)`)
  .join("|")})`;
/** Digits of a parcel's shape whose first can begin no telephone number. */
const PARCEL = `[01]\\d{2}${PARCEL_AFTER}`;
/** A run that is no telephone number though nothing names it: digits of a parcel's shape whose first can begin no
 *  number, or ten digits, a 1 before them or not, parted as a North American number is, whose last seven can't be a
 *  number either. */
const NOT_ONE = new RegExp(`^(?:${PARCEL}|(?:1${JOIN})?\\d{3}${JOIN}[01]\\d{2}[${DASHES}.\\s]\\d{4})$`);
const JOINED_AFTER = new RegExp(`(?:${JOIN}\\d+)*`, "y");
const JOINS = new RegExp(JOIN);
const isDigit = (one: string): boolean => one >= "0" && one <= "9";

/** The digits that a dash or a point joins to a stretch that reads as a telephone number, with it, and what they are:
 *  telephone numbers all of them; another thing's; or neither, and then the whole is taken for one, since a range's end or
 *  a footnote's figure can't be told from the number. */
type Run = { readonly from: number; readonly to: number; readonly is: "numbers" | "another" | "one" };
function runAt(text: string, from: number, to: number): Run {
  let start = from;
  while (start > 1 && JOINS.test(text.charAt(start - 1)) && isDigit(text.charAt(start - 2))) {
    start -= 2;
    while (start > 0 && isDigit(text.charAt(start - 1))) start--;
  }
  JOINED_AFTER.lastIndex = to;
  const end = to + (JOINED_AFTER.exec(text)?.[0].length ?? 0);
  const run = text.slice(start, end);
  // What the pattern found with nothing joined to it needs no other look.
  if (start === from && end === to) return { from, to, is: "numbers" };
  // The run's last digits may be the first of a number that a blank parts: "555-0100-510 555-0101".
  const wholes = WHOLES.exec(text.slice(start, end + PAST_RUN))?.[0].length ?? 0;
  const is = wholes >= end - start ? "numbers" : NOT_ONE.test(run) ? "another" : "one";
  return { from: start, to: end, is };
}

/** Another line of the same number, its last digits alone: "555-0107/0108". */
const ANOTHER = `(?:/\\d{2,4}(?![\\d${DASHES}]|[.\\s]\\d))*`;

/** A text's digits made blank, each character in its place. */
const hidden = (one: string): string => one.replace(/\d/g, "_");
/** The parcels' numbers that no word names. */
const UNNAMED_PARCEL = new RegExp(`(?<!\\d${JOIN}?)${PARCEL}(?!${JOIN}?\\d)`, "g");

/** What makes blank the digits of the parcels' numbers that a text names, each character in its place: those of a parcel's
 *  shape that one of the language's words for one stands right before, and those that follow them in one list. */
function parcelsHider(view: View): (text: string) => string {
  const parcel = `\\d{3}${PARCEL_AFTER}(?!${JOIN}?\\d)`;
  const and = `(?:&|${wordPiece(view, "conjunctions")})${BLANK}+`;
  const next = `(?:${BLANK}*[,;]${BLANK}*(?:${and})?|${BLANK}+${and})`;
  // The word is a whole one, or the end of a longer name.
  const named = new RegExp(
    `(?<![\\p{L}\\p{N}])${wordPiece(view, "parcel_words")}(?:${BLANK}|[:#])*${parcel}(?:${next}${parcel})*`,
    "giu",
  );
  return (text) => text.replace(named, hidden);
}

/** The whole part of an amount. */
const WHOLE_AMOUNT = "\\d{1,12}(?:,\\d{3}){0,4}";
/** What a sign joins to digits before it and is no house number, though a street may follow: what a 0 begins, as in
 *  "10:05" and "9.04"; the minutes of a time that says which half of the day; the year of a whole date; and what is
 *  of an amount, or of the second that a dash joins to it. Any other may be one: "Unit 4:12 Quay Street". */
const NO_HOUSE = [
  "\\d[.,/:](?=0)",
  "(?<!\\d)\\d{1,2}:(?=[0-5]\\d\\s?(?:[ap]\\.?m|[AP]\\.?M)(?!\\p{L}))",
  "(?<!\\d)\\d{1,2}/\\d{1,2}/(?=(?:19|20)\\d{2}(?!\\d))",
  `\\$(?:${WHOLE_AMOUNT}(?:\\.\\d{1,12})?[${DASHES}])?(?:${WHOLE_AMOUNT}(?:,(?=\\d{3}(?!\\d))|\\.))?`,
].join("|");

/** One house number. */
const NUMBER = "(?:\\d{1,3},\\d{3}|\\d{1,6})";
/** A house number, with the second of a range, its letter or its fraction, where a word follows it. One that a dash
 *  joins to digits before it counts, each of thousands may have its comma, and what is a parcel's is made blank before this
 *  is asked. */
const HOUSE = new RegExp(
  `(?<![\\p{L}\\p{N}$])(?<!${NO_HOUSE})${NUMBER}(?:\\s?[${DASHES}]\\s?${NUMBER})?(?:[${DASHES}]?[A-Za-z])?(?:\\s+\\d/\\d|\\s?[\u00bc-\u00be])?(?=\\s+[\\p{L}\\p{N}])`,
  "gu",
);
const WORD = /\s+([\p{L}\p{N}][\p{L}\p{M}\p{N}'’.&-]*)?/uy;
/** A word of a name, with a capital. */
const NAME_WORD = /\s+[A-Z0-9][\w&.'’-]*/y;
/** The most words of a street's name before its street word. */
const NAME_WORDS = 4;
/** How much before a house number is read for what it numbers. */
const BEFORE = 40;

/** What finds street addresses: a house number, one to four words and a street word, with the unit after it; and, in a
 *  name, one that the list of a town's addresses holds, whatever its street is called. */
function streetsFinder(view: View, isOfName: boolean): (text: string) => ContactPlace[] {
  const isHeld = isOfName ? addressesHeld(view) : () => false;
  // A street word may be of several words, or hold a sign that none of a name's does, so it is read in the text itself.
  const streetOf = (word: string) => new RegExp(`${word}\\.?(?![\\p{L}\\p{M}\\p{N}'’.&-])`, "iuy");
  const street = streetOf(wordPiece(view, "street_words"));
  const streets = wordSources(view, "street_words").map(streetOf);
  const endOf = (pattern: RegExp, text: string, at: number): number => {
    pattern.lastIndex = at;
    return pattern.test(text) ? pattern.lastIndex : -1;
  };
  /** Where the longest street word that begins at a place ends, or -1. */
  const streetEnd = (text: string, at: number): number =>
    endOf(street, text, at) < 0 ? -1 : Math.max(...streets.map((each) => endOf(each, text, at)));
  const unitWord = `${wordPiece(view, "address_unit_words")}(?![A-Za-z])`;
  const ordinal = wordPiece(view, "ordinal_suffixes");
  const unit = new RegExp(`(?:,?\\s*(?:${unitWord}\\s*[\\w-]+|\\d{1,3}${ordinal}?\\s+${unitWord}))*`, "iy");
  // Words that no street's name in small letters holds: "the 5 members of the court".
  const small = new RegExp(
    `^${wordPiece(view, "connectors", "not_name_words", "time_units", "magnitudes", "street_words")}\\.?$`,
    "i",
  );
  const organization = wordPiece(view, "organization_words");
  // What the number numbers is an office or a court, or the address is part of an organization's name.
  const isNumbered = new RegExp(`(?<!\\p{L})${wordPiece(view, "unit_words")}\\.?\\s+$`, "iu");
  const isNamedBy = new RegExp(`\\s${organization}$`, "i");
  const nameEnd = new RegExp(`,?\\s+${organization}(?!\\w)`, "iy");
  /** Whether a name goes on from an address to an organization's word, up to three words with a capital between. */
  const isNameOf = (text: string, to: number): boolean => {
    let at = to;
    for (let between = 0; ; between++) {
      nameEnd.lastIndex = at;
      if (nameEnd.test(text)) return true;
      NAME_WORD.lastIndex = at;
      if (between === 3 || !NAME_WORD.test(text)) return false;
      at = NAME_WORD.lastIndex;
    }
  };

  return (text) => {
    const found: ContactPlace[] = [];
    let past = 0;
    for (const m of text.matchAll(HOUSE)) {
      const from = m.index;
      if (from < past || (/^\d{1,2}$/.test(m[0]) && isNumbered.test(text.slice(Math.max(0, from - BEFORE), from))))
        continue;
      const words: { readonly word: string; readonly from: number }[] = [];
      for (let at = from + m[0].length; words.length <= NAME_WORDS; ) {
        WORD.lastIndex = at;
        const next = WORD.exec(text);
        if (next === null) break;
        at = WORD.lastIndex;
        words.push({ word: next[1] ?? "", from: at - (next[1]?.length ?? 0) });
        if (next[1] === undefined) break;
        // A sentence ends here: a point after a longer word is no abbreviation's.
        if (/[^.]{5,}\.$/.test(next[1])) break;
      }
      const ends = words
        .map(({ word, from: at }, n) => {
          const to = n > 0 ? streetEnd(text, at) : -1;
          if (to >= 0 || word === "") return { n, to };
          const past = at + word.length;
          return { n, to: isHeld(m[0], text.slice(from + m[0].length, past)) ? past : -1 };
        })
        .filter(({ to }) => to >= 0)
        .sort((a, b) => b.to - a.to || b.n - a.n);
      for (const { n, to } of ends) {
        const named = words.slice(0, n);
        const isTitled = words.slice(0, n + 1).every(({ word }) => /^[\p{Lu}\p{N}]/u.test(word));
        const isAlone =
          /(?:^|[,;:\n])\s*$/.test(text.slice(Math.max(0, from - BEFORE), from)) &&
          /^\s*(?:$|[,;\n])/.test(text.slice(to, to + BEFORE));
        const isSmall = n <= 3 && !named.some(({ word }) => small.test(word));
        if (!isTitled && !isAlone && !isSmall) continue;
        if (isNamedBy.test(text.slice(from, to)) || isNameOf(text, to)) break;
        unit.lastIndex = to;
        unit.exec(text);
        past = Math.max(to, unit.lastIndex);
        found.push({ is: "street_address", from, to: past });
        break;
      }
    }
    return found;
  };
}

export function contactFinder(view: View, of?: "name"): ContactFinder {
  const phone = new RegExp(PHONE, "g");
  // An extension after a number is part of it.
  const more = new RegExp(`${ANOTHER}(?:,?\\s*${wordPiece(view, "extension_words")}\\s*\\d{1,6}\\b)?`, "iy");
  const hideParcels = parcelsHider(view);
  const extendedEnd = (text: string, to: number): number => {
    more.lastIndex = to;
    return to + (more.exec(text)?.[0].length ?? 0);
  };
  const phonesIn = (text: string): ContactPlace[] => {
    let run: Run | null = null;
    return [...text.matchAll(phone)].flatMap((m) => {
      const [from, to] = [m.index, m.index + m[0].length];
      // Many numbers may stand in one run, which is looked at once.
      if (run === null || to > run.to) run = runAt(text, from, to);
      if (run.is === "another") return [];
      const place = run.is === "one" ? run : { from, to };
      return [{ is: "phone", from: place.from, to: place.to }];
    });
  };
  const othersIn = otherPhonesFinder(view);
  const readsStreets = languageWords(view).ok;
  const streetsIn = readsStreets ? streetsFinder(view, of === "name") : () => [];
  return {
    readsStreets,
    in: (whole) => {
      if (!/\d/.test(whole)) return [];
      const text = hideParcels(plainSigns(whole));
      const known = [...phonesIn(text), ...streetsIn(text.replace(UNNAMED_PARCEL, hidden))];
      const found = [...known, ...othersIn(text, known)].sort((a, b) => a.from - b.from || b.to - a.to);
      const apart: ContactPlace[] = [];
      // How far the numbers so far reach, so that no digits are read again for each that stands among them.
      let reach = 0;
      for (const place of found) {
        if (place.is === "phone" && place.to <= reach) continue;
        const one = place.is === "phone" ? { ...place, to: extendedEnd(text, place.to) } : place;
        if (one.is === "phone") reach = one.to;
        const last = apart.at(-1);
        if (last === undefined || one.from >= last.to) apart.push(one);
        else if (one.to > last.to) apart[apart.length - 1] = { ...last, to: one.to };
      }
      return apart;
    },
  };
}

export const PHONE_LEFT_OUT = "[telephone number left out]";
export const ADDRESS_LEFT_OUT = "[street address left out]";

export function contactCutter(view: View): ContactCutter {
  const find = contactFinder(view);
  return {
    readsStreets: find.readsStreets,
    cut: (text) => {
      if (!/\d/.test(text)) return text;
      let written = text;
      // What is left after one is taken out could read as another.
      for (let places = find.in(written); places.length > 0; places = find.in(written)) {
        let left = "";
        let at = 0;
        for (const { is, from, to } of places) {
          left += `${written.slice(at, from)}${is === "phone" ? PHONE_LEFT_OUT : ADDRESS_LEFT_OUT}`;
          at = to;
        }
        written = left + written.slice(at);
      }
      return written;
    },
  };
}

export const hasLeftOut = (text: string): boolean => text.includes(PHONE_LEFT_OUT) || text.includes(ADDRESS_LEFT_OUT);

export function headingLabel(heading: string): string {
  const words = heading
    .replace(/[\p{Nd}_]+/gu, " ")
    .replace(/(\p{Ll}\p{M}*)(\p{Lu})/gu, "$1 $2")
    .replace(/\s+/g, " ")
    .replace(/[\s:]+$/, "");
  return /\p{L}/u.test(words) ? `– ${words.trimStart()}: ` : "";
}
