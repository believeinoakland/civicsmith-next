// Which words of a line that isn't parted into cells stand over a column of telephone numbers, as on a page of a PDF, and
// what the words right before a figure say of it: a word for a telephone is as often a piece of a name or of a sentence.
import type { LanguageWordKind, TelephoneHeadings, View } from "../contract.ts";
import { compile, isObj, type Raw } from "./checks.ts";
import { contactFinder, headingLabel } from "./contacts.ts";
import { languageWords } from "./languages/words.ts";
import { wordPiece } from "./localities.ts";

/** A figure as no shape tells a telephone's, so that the word beside it alone does. */
const PLAIN = "612 345 678";
/** Letters that are no word of any list. */
const NO_WORD = "qxq";
/** The most words before a figure that may say it is a sum. */
const WORDS_MOST = 12;
/** The most words of one heading in the lists: "social security number". */
const TOGETHER = 3;
/** What the columns beside a telephone's are, by their role in a list of a body's people. */
const BESIDE = new Set(["name", "title", "address", "postal_code", "employee_id"]);

/** What a word of a line of headings is: a telephone's by itself (`plain`) or by a colon (`side`); what heads another
 *  column, `beside` and `extension` where a telephone's as a rule stands beside it; and what joins or goes on from them. */
type Is = "plain" | "side" | "beside" | "extension" | "who" | "fact" | "number" | "joining" | "within";
type Word = { readonly is: Is; readonly leads: readonly string[]; readonly isClose: boolean };

const wordsOf = (text: string) => [...text.matchAll(/\p{L}[\p{L}\p{M}'’-]*/gu)];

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

  const words = languageWords(view);
  const patterns = (kind: LanguageWordKind, value?: string): readonly RegExp[] =>
    (words.ok ? words.words.words[kind] : [])
      .filter((one) => value === undefined || one.value === value)
      .map(({ pattern }) => new RegExp(`^(?:${pattern.re})$`, "iu"));
  const vocabulary: Raw = view["vocabulary"];
  const headers: Raw = isObj(vocabulary) ? vocabulary["roster_headers"] : null;
  const roster = (of: (role: string) => boolean) =>
    (Array.isArray(headers) ? headers : []).flatMap((one: Raw) =>
      isObj(one) && of(String(one["role"])) ? (compile(one["pattern"]) ?? []) : [],
    );
  const list = (value: Is | "name") => patterns("list_heading_words", value);
  const references = patterns("reference_words");
  const others: readonly (readonly [Is, readonly RegExp[]])[] = [
    [
      "beside",
      [
        ...list("name"),
        ...roster((role) => BESIDE.has(role)),
        ...patterns("other_address_heading_words"),
        ...patterns("address_heading_words", "address"),
      ],
    ],
    ["extension", patterns("extension_words")],
    ["who", list("who")],
    ["fact", [...list("fact"), ...roster((role) => !BESIDE.has(role)), ...patterns("parcel_words")]],
    ["number", list("number")],
    ["joining", list("joining")],
    ["within", list("within")],
  ];
  const fits = (all: readonly RegExp[], text: string): boolean => all.some((one) => one.test(text));
  /** What words that no telephone has are together, `null` where they are no heading. */
  const headed = (text: string, count: number): Is | null =>
    others.find(([, all]) => fits(all, text))?.[0] ?? (count > 1 && fits(references, text) ? "fact" : null);

  /** The words of a line of headings, `null` where one of its words is none. */
  function headingsOf(line: string): readonly Word[] | null {
    const all = wordsOf(line);
    const read: Word[] = [];
    for (let at = 0; at < all.length; ) {
      const textOf = (count: number) => all.slice(at, at + count).map(([word]) => word.replace(/['’]s?$/, ""));
      const before = all[at - 1];
      const gap = before === undefined ? "" : line.slice(before.index + before[0].length, all[at]?.index);
      const isClose = /^[^\S\t]$/.test(gap);
      let count = Math.min(TOGETHER, all.length - at);
      // "Phone Address" is two headings, and no address of one kind.
      for (; count > 1; count--)
        if (!textOf(count).some(isPlain) && headed(textOf(count).join(" "), count) !== null) break;
      const [word = "", next = ""] = textOf(2);
      const isNumbered = fits(list("number"), next);
      const isTold = isLabel(isNumbered ? `${word} ${next}` : word);
      if (count === 1 && isTold) {
        const leads = [word, ...(isNumbered ? [`${word} ${next}`] : [])].filter(isLabel).map(headingLabel);
        read.push({ is: isNumbered || (isPlain(word) && !isAnother(word, next)) ? "plain" : "side", leads, isClose });
      } else {
        const is = headed(textOf(count).join(" "), count);
        if (is === null) return null;
        read.push({ is, leads: [], isClose });
      }
      at += count;
    }
    return read;
  }
  /** "Mobile" before "home" is no telephone, by the finder's own word for it. */
  const isAnother = (word: string, next: string): boolean =>
    next !== "" && isPlain(`${word} ${NO_WORD}`) && !isPlain(`${word} ${next}`);

  const reference = new RegExp(
    `(?<![\\p{L}\\p{N}])${wordPiece(view, "reference_words", "parcel_words")}(?!\\p{L})[-\\s:.#]*$`,
    "iu",
  );
  // The language's own "no.", written out.
  const numbered = (words.ok ? words.words.words.list_heading_words : []).flatMap(({ value, pattern }) =>
    value === "number" && /^\p{L}+$/u.test(pattern.re) ? [pattern.re] : [],
  );
  const isThing = (word: string): boolean =>
    fits(references, word) || numbered.some((number) => fits(references, `${word} ${number}`));
  const [before, after] = [patterns("counting_heading_words", "before"), patterns("counting_heading_words", "after")];
  const totals = patterns("totals");

  return {
    inLine: (line) => {
      if (/[.!?;]\s*$/.test(line) && !/\b\p{L}{1,4}\.\s*$/u.test(line)) return [];
      const all = headingsOf(line);
      const ends = [all?.[0]?.is, all?.at(-1)?.is];
      if (all === null || ends.includes("joining") || ends.includes("within")) return [];
      const isBeside = all.some(({ is }) => is === "beside" || is === "extension");
      const isOfPeople = isBeside || all.some(({ is }) => is === "who");
      const isAlone = all.filter(({ is }) => is !== "number").length === 1;
      return all.flatMap(({ is, leads }, n) => {
        const next = all[n + 1];
        if (leads.length === 0 || all[n - 1]?.is === "within") return [];
        const goesOn = next !== undefined && !["plain", "side", "number", "joining"].includes(next.is);
        if (is === "plain") return isOfPeople || !goesOn ? leads : [];
        // "Home Address", "Work Type" and "Work Order No." are of another thing.
        const isOfNext = goesOn && next.isClose && next.is !== "extension";
        return isAlone || (isBeside && !isOfNext) ? leads : [];
      });
    },
    isTotal: (written) => {
      const all = wordsOf(written).map(([word]) => word);
      const [first = "", last = ""] = [all[0], all.at(-1)];
      if (all.length === 0 || all.length > WORDS_MOST) return false;
      return all.some((word) => fits(totals, word)) || fits(before, first) || fits(after, last);
    },
    isAnothers: (written) => {
      if (reference.test(written)) return true;
      const all = wordsOf(written).map(([word]) => word);
      const last = all.at(-1);
      return last !== undefined && isThing(last) && (all.every(isThing) || /^\p{Ll}/u.test(last));
    },
  };
}
