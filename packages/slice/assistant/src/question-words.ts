// What a question is searched by: its quoted words, days, numbers and names, and its other words by their beginnings, each as
// a part of a query in the language of `slice/find`. It is read off the question's letters alone.
import { numbersOfMatters } from "@civicsmith/found-ai-jobs";

/** What a question holds that papers can be searched by. `says` is as the member wrote it; `query` finds it, by itself or beside
 *  others; `partOf` is the name that a word is a part of, since a later page may have the surname alone. */
export type Sought = {
  readonly kind: "quoted" | "day" | "number" | "name" | "word";
  readonly says: string;
  readonly query: string;
  readonly partOf?: string;
};

/** Words that stand in any question or paper, and so find nothing. */
const LITTLE = new Set(
  (
    "a about above after again against ago all also am among an and another any anybody anyone anything are around as ask at away " +
    "be because been before being below besides between both but by can could did do does doing done down during each either else " +
    "ever every everything few find for from get gets getting give given go goes got had has have having he her here hers him his " +
    "how however i if in into is it its just know let like made make many may me might more most much must my myself near neither " +
    "no nobody none nor not nothing now of off on once one only or other others our ours out over own per please said same say says " +
    "see shall she should show since so some somebody someone something somewhere still such tell than that the their theirs them " +
    "then there these they thing things this those though through to too under until up upon us very was we were what whatever when " +
    "where whether which while who whom whose why will with within without would yes yet you your yours mr mrs ms dr"
  ).split(" "),
);

/** So many words of a quotation are searched, which find it as surely as all would: a query has a longest. */
const QUOTED = 40;
const phrase = (text: string): string => `"${text.replaceAll('"', " ").replace(/\s+/g, " ").trim()}"`;
const anyOf = (queries: readonly string[]): string => {
  const each = [...new Set(queries)];
  return each.length === 1 ? (each[0] ?? "") : `(${each.join(" OR ")})`;
};
const hasWord = (text: string): boolean => /[\p{L}\p{N}]/u.test(text);

// ---- days ----

const MONTHS = "january february march april may june july august september october november december".split(" ");
/** A month whole or shortened, and no other word that begins so: "decision 2051" is no December. */
const MONTH =
  "(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?";
const DAY = "(\\d{1,2})(?:st|nd|rd|th)?";
/** The ways in which a question writes a day, or a month of a year, each with the places of its year, month and day. */
const WRITTEN: readonly { readonly as: RegExp; readonly at: readonly [year: number, month: number, day: number] }[] = [
  { as: new RegExp(`\\b${DAY}(?: of)? ${MONTH},? (\\d{4})\\b`, "gi"), at: [3, 2, 1] },
  { as: new RegExp(`\\b${MONTH} ${DAY},? (\\d{4})\\b`, "gi"), at: [3, 1, 2] },
  { as: /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g, at: [1, 2, 3] },
  // In the order of the United States, month before day.
  { as: /\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\b/g, at: [3, 1, 2] },
  { as: new RegExp(`\\b${MONTH},? (\\d{4})\\b`, "gi"), at: [2, 1, 0] },
  { as: new RegExp(`\\b${MONTH} ${DAY}\\b(?!,? \\d)`, "gi"), at: [0, 1, 2] },
];
/** Every way in which a paper may write a day, as phrases; a month of a year by the two with one word between them at most, so that
 *  "June 2051" finds "June 14, 2051" too. */
function dayQuery(year: string, month: number, day: string): string | null {
  const long = MONTHS[month - 1];
  if (long === undefined || Number(day || 1) < 1 || Number(day || 1) > 31) return null;
  const names = [long, long.slice(0, 3)];
  const end = year === "" ? "" : ` ${year}`;
  if (day === "") return anyOf(names.map((name) => `NEAR(${phrase(name)} ${phrase(year)}, 1)`));
  const d = String(Number(day));
  const th = `${d}${/^1[123]$/.test(d) ? "th" : (["th", "st", "nd", "rd"][Number(d) % 10] ?? "th")}`;
  const two = (number: string): string => number.padStart(2, "0");
  const words = names.flatMap((name) => [`${name} ${d}${end}`, `${d} ${name}${end}`]);
  const ordinal = [`${long} ${th}${end}`, `${th} ${long}${end}`, `${th} day of ${long}${end}`];
  if (year === "") return anyOf([...words, ...ordinal].map(phrase));
  const figures = [year, year.slice(2)].flatMap((y) => [`${month} ${d} ${y}`, `${two(String(month))} ${two(d)} ${y}`]);
  return anyOf([...words, ...ordinal, `${year} ${two(String(month))} ${two(d)}`, ...figures].map(phrase));
}

// ---- other words ----

const ENDINGS = "ations ation ments ment ings ing ions ion ies ied ers ors er or ed es ly al e s y".split(" ");
/** A word by its beginning, so that "approve" finds "approved" and "approval"; one too short for that as it stands, and without
 *  its "s". */
function beginning(word: string): string {
  if (/^.{2,3}s$/.test(word)) return anyOf([word, word.slice(0, -1)].map(phrase));
  const ending = ENDINGS.find((one) => word.endsWith(one) && word.length - one.length >= 4);
  const stem = ending === undefined ? word : word.slice(0, -ending.length).replace(/([b-df-hj-km-np-rtv-z])\1$/, "$1");
  return stem.length >= 4 ? `${stem}*` : word;
}

/** A word with a large letter, or one with an "&" in it however it is written: "AT&T", "at&t". */
const LARGE = "(?:\\p{Lu}|\\p{L}+&(?=\\p{L}))(?:[\\p{L}\\p{N}'’.-]|&(?=\\p{L}))*";
/** Words with large letters beside each other, with what joins them and a figure at the end: "Marrow & Finch", "Department of
 *  Finance", "Phase 2". */
const NAME = new RegExp(`${LARGE}(?:(?: & | of | of the | )${LARGE})*(?: \\d+)?`, "gu");
/** An "&" between one or two capitals on each side, as in "AT & T", makes one word of them, since each alone stands anywhere; one
 *  beside a word of three letters or more stands between two words. */
const ampersands = (text: string): string =>
  text
    .replace(/(?<=\p{L}{3})&(?=\p{L})|(?<=\p{L})&(?=\p{L}{3})/gu, " & ")
    .replace(/(?<![\p{L}\p{N}])(\p{Lu}{1,2}) & (?=\p{Lu}{1,2}(?![\p{L}\p{N}]))/gu, "$1&");
/** Words as they stand, and with "and" for an "&" in them, which a search reads over. */
const spelled = (query: (as: (word: string) => string) => string): string =>
  anyOf([query(phrase), query((word) => phrase(word.replaceAll("&", " and ")))]);
const bare = (word: string): string => word.replace(/['’]s?$/, "").replace(/[.]+$/, "");

/** What a question is searched by, each once, in the order: quoted words, days, numbers, names, other words. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function soughtIn(question: string): readonly Sought[] {
  const found = new Map<string, Sought>();
  const add = (one: Sought): void => {
    if (!found.has(one.query)) found.set(one.query, one);
  };
  let left = question;
  /** Takes what is read out of what is left, so that it isn't read twice. */
  const take = (as: RegExp, read: (match: RegExpExecArray) => boolean): void => {
    left = left.replace(as, (...match) => {
      const groups = match.filter((one) => typeof one === "string" || one === undefined) as unknown as RegExpExecArray;
      return read(groups) ? " | " : String(match[0]);
    });
  };
  take(/["“]([^"“”]+)["”]/g, ([, words = ""]) => {
    const one = quotation(words);
    if (one !== null) add(one);
    return true;
  });
  for (const { as, at } of WRITTEN)
    take(as, (match) => {
      const [year = "", month = "", day = ""] = at.map((place) => (place === 0 ? "" : match[place]));
      const named = MONTHS.findIndex((one) => one.startsWith(month.toLowerCase().slice(0, 3))) + 1;
      const query = dayQuery(year, /^\d+$/.test(month) ? Number(month) : named, day);
      if (query !== null) add({ kind: "day", says: match[0], query });
      return query !== null;
    });
  // A number is a word with a figure in it, but for one of one or two figures alone, which stands on any page.
  take(/[^\s|]*\d[^\s|]*/g, ([word = ""]) => {
    const number = word.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");
    if (/^\d{1,2}$/.test(number)) return false;
    const joined = /\p{L}/u.test(number) ? [number.replace(/[^\p{L}\p{N}]/gu, "")] : [];
    add({ kind: "number", says: number, query: anyOf([number, ...joined].map(phrase)) });
    return true;
  });
  const names: Sought[] = [];
  left = ampersands(left);
  take(NAME, ([match = ""]) => {
    const parts = match.split(" ").map(bare);
    // A little word beside an "&" is part of the name, as in "Over & Under".
    const isLittle = (part: string, n: number): boolean =>
      LITTLE.has(part.toLowerCase()) && parts[n - 1] !== "&" && parts[n + 1] !== "&";
    while (parts[0] !== undefined && isLittle(parts[0], 0)) parts.shift();
    const said = parts.join(" ");
    const own = parts.filter((part, n) => hasWord(part) && !isLittle(part, n));
    if (own.length === 0) return true;
    // The first word of a sentence has a large letter whatever it is.
    const isFirst = new RegExp(`(?:^|[.?!]\\s+)${match.split(" ")[0]?.replace(/[.*+?^$()|[\]\\]/g, "\\$&")}`).test(
      question,
    );
    if (own.length === 1 && isFirst && !said.includes("&") && parts.length === match.split(" ").length) return false;
    if (own.length === 1) names.push({ kind: "name", says: own.join(), query: spelled((as) => own.map(as).join()) });
    else {
      // Its words near each other: a middle name, an "and" or an "Inc." may stand between them, or the surname first.
      names.push({ kind: "name", says: said, query: spelled((as) => `NEAR(${own.map(as).join(" ")}, 3)`) });
      for (const part of own)
        if (part.length > 2 && !/^\d/.test(part) && !LITTLE.has(part.toLowerCase()))
          names.push({ kind: "word", says: part, query: spelled((as) => as(part)), partOf: said });
    }
    return true;
  });
  for (const name of [...names.filter(({ kind }) => kind === "name"), ...names.filter(({ kind }) => kind === "word")])
    add(name);
  for (const [word] of left.toLowerCase().matchAll(/\p{L}[\p{L}\p{M}]+/gu))
    if (!LITTLE.has(word)) add({ kind: "word", says: word, query: beginning(word) });
  return [...found.values()];
}

/** What a question is searched by together with the one before it, each thing once and the question's own first. */
export function soughtInBoth(question: string, former: string | null): readonly Sought[] {
  const own = soughtIn(question);
  const more = former === null ? [] : soughtIn(former);
  return [...own, ...more.filter(({ query }) => !own.some((one) => one.query === query))];
}
/** Words that stood in a paper, by their first ones; `null` where there is none in them. */
export const quotation = (words: string): Sought | null =>
  hasWord(words)
    ? { kind: "quoted", says: words, query: phrase(words.trim().split(/\s+/).slice(0, QUOTED).join(" ")) }
    : null;

/** A word or a short phrase that an AI thought of: all its words, by their beginnings, on one page; `null` where none of them
 *  finds anything by itself. */
export function soughtAs(says: string): Sought | null {
  const queries = soughtIn(says).flatMap(({ query, partOf }) => (partOf === undefined ? [query] : []));
  if (queries.length === 0) return null;
  return { kind: "word", says, query: queries.length === 1 ? (queries[0] ?? "") : `(${queries.join(" ")})` };
}

// ---- a number that stands with a name ----

/** Where one sentence of a page ends and the next begins. "No." before a number ends none: the number would stand apart from
 *  the word that says what it is. */
const BETWEEN = /(?<=[.!?])(?<!\b[Nn]os?\.)\s+(?=\p{Lu})|\n\s*\n/u;
/** The numbers of contracts and cases that stand in one sentence of a text with a name, each once, as they stand there. */
export function numbersBeside(text: string, names: readonly Sought[]): readonly string[] {
  const wanted = names.map(({ says }) =>
    says
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word !== ""),
  );
  const numbers = text
    .split(BETWEEN)
    .filter((sentence) => {
      const words = new Set(sentence.toLowerCase().split(/[^\p{L}\p{N}]+/u));
      return wanted.some((name) => name.length > 0 && name.every((word) => words.has(word)));
    })
    .flatMap(numbersOfMatters);
  return [...new Set(numbers)];
}
