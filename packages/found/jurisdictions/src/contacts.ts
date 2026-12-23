// Where a text holds a telephone number or a street address, by their shapes and the words of the view's language, so
// that whoever takes words from a source can leave both behind.
import type { ContactFinder, ContactPlace, View } from "../contract.ts";
import { languageWords } from "./languages/words.ts";
import { DASHES, wordPiece } from "./localities.ts";

/** What stands between two groups of a telephone number, and what may after its area code. */
const GAP = `(?:\\s?[${DASHES}./]\\s?|\\s)`;
const PHONE = [
  // One with its country code.
  `\\+\\d{1,3}(?:\\s?[${DASHES}./]?\\s?\\(?\\d{1,5}\\)?){1,6}(?!\\d)`,
  // One with its area code, in parentheses or with a mark after it.
  `(?<![\\d$])(?<!\\d[${DASHES}.])(?:1${GAP})?(?:\\(\\d{3}\\)\\s?[${DASHES}./]?\\s?|\\d{3}${GAP})\\d{3}${GAP}?\\d{4}(?!\\d)`,
  // One with no area code.
  `(?<![\\d$])(?<!\\d[${DASHES}.])\\d{3}[${DASHES}.\\s]\\d{4}(?!\\d)`,
  // Ten digits, or eleven beginning with 1, run together.
  `(?<!\\d)(?<!\\d[${DASHES}.])1?\\d{10}(?![\\d@${DASHES}])`,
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
