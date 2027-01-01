// What stands in the name of a file, or in an address of the web, of somebody's home or telephone: such a name has no
// blanks as a rule, and its words are parted by other signs or by none.
import type { View } from "../contract.ts";
import { wordPiece, wordSources } from "./localities.ts";

const ESCAPED = /(?:%[\da-f]{2})+/giu;
/** A name without the signs by which an address of the web writes others, each run of them read as one text, and read
 *  again where it was written so twice. */
function plainOf(name: string): string {
  let plain = name;
  for (let times = 0; times < 3 && plain.includes("%"); times++)
    plain = plain.replace(ESCAPED, (run) => {
      try {
        return decodeURIComponent(run);
      } catch {
        return " ";
      }
    });
  return plain;
}

/** What a name's words may be parted by: any sign but those that say what stands beside them, and a name's apostrophe. */
const SIGN = "[^\\p{L}\\p{M}\\p{N}\\s/\\\\&#$%@'’]";
const SIGNS = new RegExp(`(?:_|${SIGN})+`, "gu");
/** The same in a name that has blanks, where a sign stands for one only beside letters, so that a date keeps its own; a
 *  letter alone before a sign and figures is a permit's. */
const SIGNS_AMONG_BLANKS = new RegExp(`_|(?<=\\p{L}\\p{L})${SIGN}|${SIGN}(?=\\p{L})`, "gu");
/** The day or the month that an address of the web files a page under. */
const DAY_FOLDERS = /\/(?:19|20)\d{2}\/(?:0[1-9]|1[0-2])\/(?:(?:0[1-9]|[12]\d|3[01])\/)?/g;

/** What parts a number from the street run together with it, and that from its street word, though no capital does:
 *  "412elmstreet", "SMITH412ELMST". A short street word counts only where the letters end, since many a word holds one. */
function runsParter(view: View): (text: string) => string {
  const streets = wordSources(view, "street_words");
  const last = new RegExp(`^(.{2,}?)(${wordPiece(view, "street_words")})$`, "iu");
  const long = streets.filter((one) => /\p{L}{4}/u.test(one)).join("|") || "(?!)";
  const within = new RegExp(`^(.{2,}?)(${long})`, "iu");
  const ordinal = new RegExp(`^${wordPiece(view, "ordinal_suffixes")}$`, "iu");
  return (text) =>
    text.replace(/(?<!\p{N})(\p{N}{1,6})(\p{L}[\p{L}\p{M}'’]{2,59})/gu, (whole, number: string, letters: string) => {
      const found = last.exec(letters) ?? within.exec(letters);
      if (found === null) return whole;
      const [both, name = "", street = ""] = found;
      const rest = letters.slice(both.length);
      // Of a numbered street four figures or more begin with a house's: "122114thAve".
      if (ordinal.test(name)) {
        const at = number.length > 3 ? number.length - 2 : 0;
        return ` ${number.slice(0, at)} ${number.slice(at)}${name} ${street} ${rest}`;
      }
      // The letter of a house number stands with it: "412aElmStreet".
      const own = /^\p{Ll}\p{Lu}/u.test(name) ? 1 : 0;
      return ` ${number}${name.slice(0, own)} ${name.slice(own)} ${street} ${rest}`;
    });
}

/** A name as words: its folders and its ending apart, with the signs that stand for blanks as such, and with what is run
 *  together set apart, as in "1221OakStreet" and "Complaint412ElmStreet". */
function wordsOf(view: View, plain: string): string {
  const parted = plain
    .replace(/\.([\p{L}\p{N}]{1,8})$/u, "\n$1")
    .replace(DAY_FOLDERS, "\n")
    // A street that an address asks for right after its number: "?num=412&street=Elm+Street".
    .replace(/(?<=\d)&[\p{L}\d_.-]{1,40}=/gu, " ")
    .replace(/[/\\&]/g, "\n")
    .replace(/\s/u.test(plain) ? SIGNS_AMONG_BLANKS : SIGNS, " ");
  return runsParter(view)(parted).replace(
    /(?<=\p{Ll})(?=\d{2,6} ?\p{Lu}\p{Ll})|(?<=\p{Ll}|\p{N})(?=\p{Lu}\p{Ll})|(?<=\p{N})(?=\p{L}{3})/gu,
    " ",
  );
}

export function contactsInName<T>(view: View, name: string, look: (text: string) => readonly T[]): readonly T[] {
  const written = look(name);
  return written.length > 0 ? written : look(wordsOf(view, plainOf(name)));
}
