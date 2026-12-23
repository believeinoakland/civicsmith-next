// Where a text holds a telephone number or a street address, by their shapes and the words of the view's language, so
// that whoever takes words from a source can leave both behind.
import type { ContactFinder, ContactPlace, View } from "../contract.ts";
import { languageWords } from "./languages/words.ts";
import { wordPiece } from "./localities.ts";

/** What stands between two groups of a telephone number. */
const MARK = "\\s?[-./\\s]\\s?";

/** Every match of a pattern in a text that begins at `from` in the whole. */
const places = (re: RegExp, text: string, is: ContactPlace["is"], from = 0): ContactPlace[] =>
  [...text.matchAll(re)].map((m) => ({ is, from: from + m.index, to: from + m.index + m[0].length }));

export function contactFinder(view: View): ContactFinder {
  const extension = wordPiece(view, "extension_words");
  // One with its country code; one with its area code, and one without, with marks between their groups; or ten digits,
  // or eleven beginning with 1, run together. An extension after it is part of it.
  const phone = new RegExp(
    `(?:${[
      "\\+\\d{1,3}(?:[\\s./-]?\\(?\\d{1,5}\\)?){1,6}(?!\\d)",
      `(?<![\\d.$-])(?:1${MARK})?(?:\\(\\d{3}\\)\\s?|\\d{3}${MARK})\\d{3}[-.\\s]?\\d{4}(?!\\d)`,
      "(?<![\\d.$-])\\d{3}[-.\\s]\\d{4}(?!\\d)",
      "(?<![\\d.-])1?\\d{10}(?![\\d@-])",
    ].join("|")})(?:,?\\s*${extension}\\s*\\d{1,6}\\b)?`,
    "gi",
  );
  const street = wordPiece(view, "street_words");
  const unit = `(?:,?\\s*${wordPiece(view, "address_unit_words")}\\s*[\\w-]+)?`;
  const number = "\\b\\d{1,6}[A-Za-z]?(?:-\\d{1,6})?";
  // A number, one to four words and a street word: capitalized in running text; in any case where a stretch has no
  // small letter, as forms are filled in; and in any case where it is all that stands between two marks.
  const address = `${number}\\s+(?:[A-Z0-9][\\w'’.-]*\\s+){1,4}${street}\\b\\.?${unit}`;
  const titled = new RegExp(address, "g");
  const capitals = new RegExp(address, "gi");
  const alone = new RegExp(`(?<=^|[,;:\\n]\\s?)${address}(?=\\s*(?:$|[,;\\n]))`, "gi");
  return {
    readsStreets: languageWords(view).ok,
    in: (text) => {
      const found = [
        ...places(phone, text, "phone"),
        ...places(titled, text, "street_address"),
        ...places(alone, text, "street_address"),
        ...[...text.matchAll(/[^\p{Ll}]{6,}/gu)].flatMap((m) => places(capitals, m[0], "street_address", m.index)),
      ].sort((a, b) => a.from - b.from || b.to - a.to);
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
