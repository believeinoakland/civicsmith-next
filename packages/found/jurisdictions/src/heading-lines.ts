// Which words of a line that isn't parted into cells stand over a column of telephone numbers, as on a page of a PDF, and
// what the words right before a figure say of it: a word for a telephone is as often a piece of a name or of a sentence.
import type { LanguageWordKind, TelephoneHeadings, View } from "../contract.ts";
import { compile, isObj, type Raw } from "./checks.ts";
import { contactFinder, headingLabel } from "./contacts.ts";
import { languageWords } from "./languages/words.ts";
import { wordPiece } from "./localities.ts";
import { DASHES, isOfAnother } from "./phone-runs.ts";
import { plainSigns } from "./signs.ts";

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

/** The most columns between a cell that names the kind of a value and that value, as many as a row's words are told
 *  across, and the longest such cell. */
const REACH = 20;
const KIND_CHARS = 60;
/** The fewest digits of a figure that such a cell alone makes a telephone's. */
const FEWEST = /(?:\d\D*){7}/;
/** A cell that holds digits and what parts a number's, and nothing else. */
const DIGITS_ALONE = new RegExp(`^\\+?[\\d\\s()./\u00b7${DASHES}]+$`);
/** Such a cell that is a figure of another kind: with a sign before or after it, or in an account's brackets; in thousands after one or two
 *  digits; with decimals; a day run together, with its time or not; a docket's or a parcel's number; two long figures
 *  that a dash joins. */
const FIGURE = new RegExp(
  [
    `[${DASHES}(]\\s?\\d+(?:[. ]\\d+)*\\s?\\)?`,
    `\\d+(?:[. ]\\d+)*\\s?[${DASHES}]`,
    "\\d{1,2}(?:([. ])\\d{3})(?:\\1\\d{3})*",
    "\\d+(?: \\d{3})*\\.\\d{1,2}",
    "(?:19|20)\\d\\d(?:0[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])(?:\\s?\\d{4}|\\s?\\d{6})?",
    "(?:0?[1-9]|1[0-2])(?:0[1-9]|[12]\\d|3[01])(?:19|20)\\d\\d",
    `(?:\\d\\d|(?:19|20)\\d\\d)[${DASHES}]\\d{3,}`,
    `\\d{3}([${DASHES}.])\\d{4}\\2\\d{2,3}(?:\\2\\d\\d)?`,
    `\\d{7,}\\s?[${DASHES}]\\s?\\d{7,}`,
  ]
    .map((one) => `^(?:${one})$`)
    .join("|"),
);
/** One in round thousands, as a budget's are, run together or parted as thousands are. */
const ROUND = /^\d+000$|[ .]000$/;
/** Whether seven digits or more run together and all are neither ten nor eleven, as a telephone's are with its area's
 *  code: a sum, as far as a word that a budget has too can tell. */
const isRunTogether = (digits: string): boolean => /\d{7}/.test(digits) && !/^(?:\D*\d){10,11}\D*$/.test(digits);

/** What the heading of one of two columns is, the kind of a thing and the thing: whether it names a telephone too, and
 *  whether it says that or "contact". */
type PairHeading = {
  readonly is: "kind" | "value" | "number";
  readonly isOfPhones: boolean;
  readonly isOfContacts: boolean;
};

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
  const list = (value: Is | "name" | "which" | "own" | "kind" | "value" | "contact") =>
    patterns("list_heading_words", value);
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
    ["fact", [...list("fact"), ...list("which"), ...roster((role) => !BESIDE.has(role)), ...patterns("parcel_words")]],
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
  const isTotal = (written: string): boolean => {
    const all = wordsOf(written).map(([word]) => word);
    const [first = "", last = ""] = [all[0], all.at(-1)];
    if (all.length === 0 || all.length > WORDS_MOST) return false;
    return all.some((word) => fits(totals, word)) || fits(before, first) || fits(after, last);
  };

  const [numbers, contact] = [list("number"), list("contact")];
  const isContact = (word: string): boolean => fits(contact, word);
  const persons = [...list("who"), ...list("own")];
  const whose = [...persons, ...list("which")];
  const pairWords = (["kind", "value", "number"] as const).map((is) => [is, list(is)] as const);
  /** A heading of two such columns, `null` where it names a thing of its own, a year or a currency among them. */
  function pairHeading(heading: string): PairHeading | null {
    const plain = heading
      .replace(/(\p{Ll}\p{M}*)(\p{Lu})/gu, "$1 $2")
      .replace(/[_:.\p{Pd}]+/gu, " ")
      .replace(/(?<![\p{Nd}])\p{Nd}(?![\p{Nd}])/u, " ");
    const all = plain.split(/\s+/).filter((word) => word !== "");
    // Each such heading has a word that is one by itself, so no other of a sheet's cells costs a look by the finder.
    if (all.length > WORDS_MOST || !all.some((word) => pairWords.some(([, words]) => fits(words, word)))) return null;
    const left = all.filter((word) => !/\p{L}/u.test(word) || !isPlain(word));
    const is = pairWords.find(([, words]) => fits(words, left.join(" ")))?.[0];
    const isOfPhones = left.length < all.length;
    return is === undefined ? null : { is, isOfPhones, isOfContacts: isOfPhones || all.some(isContact) };
  }
  /** The word by which a cell that names a value's kind says that it is a telephone's, and whether it says that it is a
   *  person's too, as "Home phone" does and "Cell phone" and "Public telephone" don't, which a budget or a bill has as
   *  well; `null` where any of its words says another thing. */
  function phoneKind(written: string, isOfPhones: boolean): { readonly word: string; readonly isOnes: boolean } | null {
    if (written.length > KIND_CHARS || isTotal(written)) return null;
    // Whatever the words leave, but for one figure that tells several apart, says more than they do.
    if (!/^[\s():.,/\p{Pd}]*\d?[\s():.,/\p{Pd}]*$/u.test(written.replace(/\p{L}[\p{L}\p{M}'’-]*/gu, ""))) return null;
    const all = wordsOf(written).filter(([word]) => !fits(numbers, word));
    let told: string | null = null;
    let isOnes = false;
    for (const [n, { 0: whole, index }] of all.entries()) {
      const word = whole.replace(/['’]s?$/, "");
      isOnes ||= fits(persons, word);
      const next = all[n + 1];
      const isJoined = next !== undefined && /^\s+$/.test(written.slice(index + whole.length, next.index));
      if (isPlain(word) && !(isJoined && isAnother(word, next[0]))) told = word;
      else if (isLabel(word)) told ??= isOfPhones ? word : null;
      // Who or which stands before the word: "Phone owner" is no telephone.
      else if (told !== null || !fits(whose, word)) return null;
    }
    return told === null ? null : { word: told, isOnes };
  }
  const extension = new RegExp(`,?\\s*${wordPiece(view, "extension_words")}\\s*\\d{1,6}$`, "iu");
  /** Whether a cell holds a telephone's digits alone, in no other thing's shape; where nothing but a telephone's word says
   *  so (`isBare`), not in a sum's either. */
  function isNumberAlone(cell: string, isBare: boolean): boolean {
    const whole = cell.trim();
    if (whole.length > KIND_CHARS) return false;
    const written = plainSigns(whole);
    const digits = written.replace(extension, "");
    if (!DIGITS_ALONE.test(digits) || !FEWEST.test(digits)) return false;
    return (
      !FIGURE.test(digits) &&
      !isOfAnother(digits) &&
      !ROUND.test(digits) &&
      !(isBare && digits === written && isRunTogether(digits))
    );
  }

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
    isTotal,
    isAnothers: (written) => {
      if (reference.test(written)) return true;
      const all = wordsOf(written).map(([word]) => word);
      const last = all.at(-1);
      return last !== undefined && isThing(last) && (all.every(isThing) || /^\p{Ll}/u.test(last));
    },
    inRows: (headings) => {
      const kindOf = new Map<
        number,
        { readonly at: number; readonly kind: PairHeading; readonly value: PairHeading }
      >();
      let last: { readonly at: number; readonly kind: PairHeading } | null = null;
      for (const [at, heading] of headings) {
        const read = pairHeading(heading);
        if (read === null) continue;
        const kind = last !== null && at - last.at <= REACH ? last : null;
        // "Contact" is over the kinds where no other heading is, "Contact" and "Details", else over the values.
        if (read.is === "kind" || (kind === null && isContact(heading.trim()))) last = { at, kind: read };
        else if (kind !== null) kindOf.set(at, { ...kind, value: read });
      }
      if (kindOf.size === 0) return null;
      return (cells, at) => {
        const pair = kindOf.get(at);
        if (pair === undefined) return "";
        const [cell, said] = [cells.get(at) ?? "", cells.get(pair.at) ?? ""];
        if (!FEWEST.test(cell)) return "";
        for (let between = pair.at + 1; between < at; between++) if (/\S/.test(cells.get(between) ?? "")) return "";
        const phone = phoneKind(said, pair.kind.isOfPhones);
        if (phone === null) return "";
        const isBare = !phone.isOnes && !pair.kind.isOfContacts && !pair.value.isOfContacts;
        // "Number" may be over any numbers: a bill's accounts, or those of requests that came in by "Phone".
        if ((isBare && pair.value.is === "number") || !isNumberAlone(cell, isBare)) return "";
        return headingLabel(phone.word);
      };
    },
  };
}
