// Which words of a line that isn't parted into cells can stand over a column of telephone numbers, as on a page of a
// PDF: a word for a telephone is as often a piece of a name or of a sentence.
import type { TelephoneHeadings, View } from "../contract.ts";
import { compile, isObj, type Raw } from "./checks.ts";
import { contactFinder, headingLabel } from "./contacts.ts";
import { languageWords } from "./languages/words.ts";
import { wordPiece } from "./localities.ts";

/** A figure as no shape tells a telephone's, so that the word beside it alone does. */
const PLAIN = "612 345 678";
/** Letters that are no word of any list. */
const NO_WORD = "qxq";
/** The most words of a piece of a line that heads several columns; more are a sentence. */
const WORDS_MOST = 12;
/** What parts a line's cells: a tab, a sign, or more blanks than one. */
const CELLS = /[\t,;|/]|[^\S\t]{2,}/;
/** What the columns beside a telephone's are, by their role in a list of a body's people. */
const BESIDE = new Set(["name", "title", "address", "postal_code", "employee_id"]);

/** Words of a piece that stand together, each naming a telephone. */
type Named = { readonly at: number; readonly end: number; readonly leads: readonly string[] };

export function telephoneHeadings(view: View): TelephoneHeadings {
  const finder = contactFinder(view);
  const known = new Map<string, boolean>();
  const isPhone = (text: string): boolean => {
    const is = known.get(text) ?? finder.in(text).some((one) => one.is === "phone");
    if (known.size < 10_000) known.set(text, is);
    return is;
  };
  const isLabel = (words: string): boolean => isPhone(headingLabel(words) + PLAIN);
  /** Whether words say so with neither a colon nor brackets, as "phone" does and "home" doesn't. */
  const isPlain = (words: string): boolean => isPhone(`${PLAIN} ${words}`);

  const small = new RegExp(`^${wordPiece(view, "connectors", "conjunctions")}$`, "iu");
  const words = languageWords(view);
  const listed = words.ok ? words.words.words : null;
  const vocabulary: Raw = view["vocabulary"];
  const headers: Raw = isObj(vocabulary) ? vocabulary["roster_headers"] : null;
  const roster = (Array.isArray(headers) ? headers : []).flatMap((one: Raw) =>
    isObj(one) && BESIDE.has(String(one["role"])) ? [compile(one["pattern"])] : [],
  );
  const others = [
    ...(listed?.other_address_heading_words ?? []),
    ...(listed?.address_heading_words ?? []).filter(({ value }) => value === "address"),
  ].map(({ pattern }) => new RegExp(`^(?:${pattern.re})$`, "iu"));
  const extension = new RegExp(`^${wordPiece(view, "extension_words")}$`, "iu");
  const isBeside = (word: string): boolean => [...roster, ...others, extension].some((one) => one?.test(word) === true);
  const totals = (listed?.counting_heading_words ?? []).map(({ pattern }) => new RegExp(`^(?:${pattern.re})$`, "iu"));

  function namedIn(all: readonly string[]): readonly Named[] {
    const named: { at: number; end: number; leads: string[] }[] = [];
    for (const [n, word] of all.entries()) {
      const before = all[n - 1];
      const isOne = isLabel(word);
      // "Contact number", but not "phone" with whatever word stands after it.
      const isPair = !isOne && before !== undefined && isLabel(`${before} ${word}`) && !isLabel(`${before} ${NO_WORD}`);
      if (!isOne && !isPair) continue;
      const at = isPair ? n - 1 : n;
      const leads = [headingLabel(isPair ? `${before} ${word}` : word)];
      const last = named.at(-1);
      if (last !== undefined && last.end >= at) {
        last.end = n + 1;
        last.leads.push(...leads);
      } else named.push({ at, end: n + 1, leads });
    }
    return named;
  }

  return {
    inLine: (line) => {
      if (/[.!?;]\s*$/.test(line) && !/\b\p{L}{1,4}\.\s*$/u.test(line)) return [];
      const pieces = line.split(CELLS).map((piece) => piece.match(/\p{L}[\p{L}\p{M}'’-]*/gu) ?? []);
      const all = pieces.flat();
      // A small word that joins others makes a name or a sentence of them.
      if (all.some((word) => small.test(word))) return [];
      const isOver = all.some(isBeside);
      return pieces.flatMap((piece) =>
        piece.length > WORDS_MOST
          ? []
          : namedIn(piece).flatMap(({ at, end, leads }) => {
              const after = piece.slice(end, end + 2).join(" ");
              if (after !== "" && others.some((one) => one.test(piece[end] ?? ""))) return [];
              // "Mobile" before "Home" is no telephone, by the finder's own word for it.
              const isAnother = piece
                .slice(at, end)
                .some((word, n) => isPlain(word) && !isPlain(piece.slice(at + n, end + 2).join(" ")));
              const isAlone = at === 0 && end === piece.length;
              const isSure = !isAnother && (isAlone || (at > 0 && piece.slice(at, end).some(isPlain)));
              return isOver || isSure ? leads : [];
            }),
      );
    },
    isTotal: (written) => {
      const all = written.match(/\p{L}[\p{L}\p{M}]*/gu) ?? [];
      return all.length <= WORDS_MOST && all.some((word) => totals.some((one) => one.test(word)));
    },
  };
}
