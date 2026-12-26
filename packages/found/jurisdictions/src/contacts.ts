// Where a text holds a telephone number or a street address, by their shapes and the words of the view's language, so
// that whoever takes words from a source can leave both behind; and the marks that stand in their place.
import type { ContactCutter, ContactFinder, ContactPlace, View } from "../contract.ts";
import { languageWords } from "./languages/words.ts";
import { DASHES, wordPiece } from "./localities.ts";

/** What stands between two groups of a telephone number, and what may after its area code. */
const GAP = `(?:\\s?[${DASHES}./]\\s?|\\s)`;
/** Where ten digits part after an area code in parentheses, or before three more. */
const CLOSED = `\\)\\s?[${DASHES}./]?\\s?`;
/** The first digits of an area code and of an exchange, of which no North American number has a 0 or a 1 in front. */
const FIRST = "[2-9]\\d{2}";
/** What stands before seven digits that are the end of ten which no telephone number can be. Where only the three before
 *  them can't be an area code, a blank there may part two things, as in "Suite 100 555-0100", unless one parts the seven
 *  digits too. */
const NO_NUMBER = [
  `(?<![\\d$])(?:\\(\\d{3}${CLOSED}|\\d{3}${GAP})(?=[01])`,
  `\\([01]\\d{2}${CLOSED}`,
  `(?<![\\d$])[01]\\d{2}\\s(?=\\d{3}\\s)`,
].join("|");
/** A whole number that a dash or a point may join to another. */
const WHOLE = `(?:(?:1${GAP})?(?:\\(${FIRST}${CLOSED}|${FIRST}${GAP}))?${FIRST}[${DASHES}.\\s]\\d{4}`;
/** Where a number may begin: joined to no digit before it, but where whole numbers alone stand before it. */
const BEGINS = `(?<=(?<![\\d$])(?<!\\d[${DASHES}.])(?:${WHOLE}[${DASHES}.])*)`;
const PHONE = [
  // One with its country code.
  `\\+\\d{1,3}(?:\\s?[${DASHES}./]?\\s?\\(?\\d{1,5}\\)?){1,6}(?!\\d)`,
  // One with its area code, in parentheses or with a mark after it.
  `${BEGINS}(?:1${GAP})?(?:\\(${FIRST}${CLOSED}|${FIRST}${GAP})${FIRST}${GAP}?\\d{4}(?!\\d)`,
  // One with no area code. More digits that a dash or a point joins to it, before or after, make a run that is parted as
  // no telephone number is, such as a parcel's, unless they are whole numbers themselves. Where a blank parts them they
  // may be another thing's, unless the first three of ten can't begin a telephone number.
  `${BEGINS}(?<!${NO_NUMBER})(?<!\\d[${DASHES}.](?=[01]))(?![01]\\d{2}(?:\\s\\d{4}\\s\\d{3}(?!\\d)|[${DASHES}.\\s]\\d{4}[${DASHES}.]\\d))\\d{3}[${DASHES}.\\s]\\d{4}(?=(?:[${DASHES}.]${WHOLE})*(?!\\d|[${DASHES}.]\\d))`,
  // Ten digits, or eleven beginning with 1, run together.
  `(?<!\\d)(?<!\\d[${DASHES}.])1?${FIRST}${FIRST}\\d{4}(?![\\d@${DASHES}])`,
].join("|");
/** Another line of the same number, its last digits alone: "555-0107/0108". */
const ANOTHER = `(?:/\\d{2,4}(?![\\d${DASHES}]|[.\\s]\\d))*`;

/** A house number, with the second of a range, its letter or its fraction, where a word follows it. */
const HOUSE = new RegExp(
  `(?<![\\p{L}\\p{N}$])(?<!\\d[./${DASHES}])(?<!\\d,(?=\\d{3}(?!\\d)))\\d{1,6}(?:\\s?[${DASHES}]\\s?\\d{1,6})?(?:[${DASHES}]?[A-Za-z])?(?:\\s+\\d/\\d|\\s?[\u00bc-\u00be])?(?=\\s+[\\p{L}\\p{N}])`,
  "gu",
);
const WORD = /\s+([\p{L}\p{N}][\p{L}\p{M}\p{N}'’.&-]*)/uy;
/** The most words of a street's name before its street word. */
const NAME_WORDS = 4;
/** How much before a house number is read for what it numbers. */
const BEFORE = 40;

const placesOf = (re: RegExp, text: string, is: ContactPlace["is"]): ContactPlace[] =>
  [...text.matchAll(re)].map((m) => ({ is, from: m.index, to: m.index + m[0].length }));

/** What finds street addresses: a house number, one to four words and a street word, with the unit after it. */
function streetsFinder(view: View): (text: string) => ContactPlace[] {
  const street = new RegExp(`^${wordPiece(view, "street_words")}\\.?$`, "i");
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
  const numbered = new RegExp(`(?:^|[^\\p{L}])${wordPiece(view, "unit_words")}\\.?\\s+$`, "iu");
  const isNamedBy = new RegExp(`\\s${organization}$`, "i");
  const isNameOf = new RegExp(`(?:\\s+[A-Z0-9][\\w&.'’-]*){0,3},?\\s+(?:${anyCase(organization)})(?!\\w)`, "y");

  return (text) => {
    const found: ContactPlace[] = [];
    let past = 0;
    for (const m of text.matchAll(HOUSE)) {
      const from = m.index;
      if (from < past || (/^\d{1,2}$/.test(m[0]) && numbered.test(text.slice(Math.max(0, from - BEFORE), from))))
        continue;
      const words: { readonly word: string; readonly to: number }[] = [];
      for (let at = from + m[0].length; words.length <= NAME_WORDS; ) {
        WORD.lastIndex = at;
        const next = WORD.exec(text);
        if (next?.[1] === undefined) break;
        at = WORD.lastIndex;
        words.push({ word: next[1], to: at });
        // A sentence ends here: a point after a longer word is no abbreviation's.
        if (/[^.]{5,}\.$/.test(next[1])) break;
      }
      for (let n = words.length - 1; n > 0; n--) {
        const last = words[n];
        if (last === undefined || !street.test(last.word)) continue;
        const named = words.slice(0, n);
        const isTitled = [...named, last].every(({ word }) => /^[\p{Lu}\p{N}]/u.test(word));
        const isAlone =
          /(?:^|[,;:\n])\s*$/.test(text.slice(Math.max(0, from - BEFORE), from)) &&
          /^\s*(?:$|[,;\n])/.test(text.slice(last.to, last.to + BEFORE));
        const isSmall = n <= 3 && !named.some(({ word }) => small.test(word));
        if (!isTitled && !isAlone && !isSmall) continue;
        isNameOf.lastIndex = last.to;
        if (isNamedBy.test(text.slice(from, last.to)) || isNameOf.test(text)) break;
        unit.lastIndex = last.to;
        unit.exec(text);
        past = Math.max(last.to, unit.lastIndex);
        found.push({ is: "street_address", from, to: past });
        break;
      }
    }
    return found;
  };
}

/** A pattern's letters in either case, its escapes and its classes as they are. */
const anyCase = (source: string): string =>
  source.replace(/\\.|\[[^\]]*\]|[A-Za-z]/g, (one) =>
    one.length > 1 ? one : `[${one.toUpperCase()}${one.toLowerCase()}]`,
  );

export function contactFinder(view: View): ContactFinder {
  // An extension after a number is part of it.
  const phone = new RegExp(
    `(?:${PHONE})${ANOTHER}(?:,?\\s*${wordPiece(view, "extension_words")}\\s*\\d{1,6}\\b)?`,
    "gi",
  );
  const readsStreets = languageWords(view).ok;
  const streetsIn = readsStreets ? streetsFinder(view) : () => [];
  return {
    readsStreets,
    in: (text) => {
      const found = [...placesOf(phone, text, "phone"), ...streetsIn(text)].sort(
        (a, b) => a.from - b.from || b.to - a.to,
      );
      const apart: ContactPlace[] = [];
      for (const one of found) {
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
