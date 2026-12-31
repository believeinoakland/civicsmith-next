// What code can say of papers from their own words alone, to be put beside them for an AI: the days that stand in them, what
// the cells of a table hold, which sentences two editions share, which numbers and names a paper has. Nothing here judges;
// where a paper doesn't settle a thing, nothing is said of it.
import { inLine } from "./sentences.ts";

// ---- Days

const MONTHS = "January February March April May June July August September October November December".split(" ");
const MONTH = MONTHS.join("|");
const DAY = new RegExp(
  `\\b(?:(?<d1>\\d{1,2}) (?<m1>${MONTH}) (?<y1>\\d{4})|(?<m2>${MONTH}) (?<d2>\\d{1,2}), (?<y2>\\d{4})|(?<m3>\\d{1,2})/(?<d3>\\d{1,2})/(?<y3>\\d{4})|(?<y4>\\d{4})-(?<m4>\\d{2})-(?<d4>\\d{2}))\\b`,
  "g",
);
const written = (year: number, month: number, day: number): string | null => {
  const at = new Date(Date.UTC(year, month - 1, day));
  return at.getUTCMonth() === month - 1 && at.getUTCDate() === day ? at.toISOString().slice(0, 10) : null;
};
/** The days written in a text, each as YYYY-MM-DD, with where it stands. A day with slashes is read month first. */
export function daysIn(text: string): readonly { readonly day: string; readonly from: number; readonly to: number }[] {
  return [...text.matchAll(DAY)].flatMap(({ index, 0: found, groups: g = {} }) => {
    const month = MONTHS.indexOf(g.m1 ?? g.m2 ?? "") + 1 || Number(g.m3 ?? g.m4);
    const day = written(Number(g.y1 ?? g.y2 ?? g.y3 ?? g.y4), month, Number(g.d1 ?? g.d2 ?? g.d3 ?? g.d4));
    return day === null ? [] : [{ day, from: index, to: index + found.length }];
  });
}

const SPELLED =
  "one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
function numberOf(words: string): number | null {
  if (/^\d+$/.test(words)) return Number(words);
  const [first = "", second] = words.toLowerCase().split(/[- ]/);
  const tens = TENS.indexOf(first);
  if (second !== undefined) return tens < 0 ? null : (tens + 2) * 10 + SPELLED.indexOf(second) + 1;
  return tens >= 0 ? (tens + 2) * 10 : SPELLED.includes(first) ? SPELLED.indexOf(first) + 1 : null;
}
const WORD = `(?:(?:${TENS.join("|")})(?:[- ](?:${SPELLED.slice(0, 9).join("|")}))?|${SPELLED.join("|")}|\\d+)`;
const LIMIT = new RegExp(
  `\\b(${WORD})(?: \\((\\d+)\\))?[- ](?:(business|working|calendar|consecutive) )?days?\\b`,
  "gi",
);
export type DayLimit = { readonly days: number; readonly kind: "calendar" | "business"; readonly isMost: boolean };
/** The one number of days that a rule's sentence sets, or `null` where it sets none or several, or where it can't be told
 *  whether it is the most or the least. Days with no word of their kind are calendar days. */
export function dayLimitIn(sentence: string): DayLimit | null {
  const text = inLine(sentence);
  const found = [...text.matchAll(LIMIT)].flatMap(({ index, 0: all, 1: words = "", 2: figure, 3: kind = "" }) => {
    const days = figure === undefined ? numberOf(words) : Number(figure);
    return days === null
      ? []
      : [
          {
            days,
            kind: /business|working/i.test(kind) ? ("business" as const) : ("calendar" as const),
            before: text.slice(Math.max(0, index - 40), index),
            after: text.slice(index + all.length, index + all.length + 20),
          },
        ];
  });
  const [one] = found;
  if (one === undefined || found.length > 1) return null;
  const isLeast = /\b(?:at least|not less than|no less than|no fewer than|minimum of|more than)\s*$/i.test(one.before);
  const isMost =
    /\b(?:within|no later than|not later than|not more than|no more than|up to|exceed(?:s|ing)?)(?: \w+){0,2}\s*$/i.test(
      one.before,
    );
  return isLeast === isMost ? null : { days: one.days, kind: one.kind, isMost };
}
/** Whether a sentence sets a time in days at all. */
export const setsDays = (sentence: string): boolean => inLine(sentence).search(LIMIT) >= 0;

// ---- Tables

/** What all the filled cells of a column are, by their form alone. */
export type CellKind = "days" | "numbers" | "words" | "codes" | "mixed" | "empty";
export type Column = {
  readonly letter: string;
  readonly heading: string;
  readonly kind: CellKind;
  readonly filled: number;
  readonly different: number;
  readonly hasThousands: boolean;
};
export type Table = {
  readonly columns: readonly Column[];
  readonly rows: readonly { readonly id: string; readonly cells: readonly string[] }[];
};
const EMPTY = "(empty)";
const isDay = (cell: string): boolean => daysIn(cell).some(({ from, to }) => from === 0 && to === cell.length);
const NUMBER = /^-?\$?\d{1,3}(?:,\d{3})*(?:\.\d+)?$|^-?\$?\d+(?:\.\d+)?$/;
export const amountOf = (cell: string): number | null => (NUMBER.test(cell) ? Number(cell.replace(/[$,]/g, "")) : null);
const kindOf = (cell: string): CellKind =>
  isDay(cell) ? "days" : NUMBER.test(cell) ? "numbers" : /^\S*\d\S*$/.test(cell) ? "codes" : "words";

/** A table of rows with bars between their cells, its first line the headings as "A: Name". */
export function tableOf(text: string): Table {
  const [head = "", ...lines] = text.split("\n").filter((line) => line.trim() !== "");
  const rows = lines.map((line) => {
    const [id = "", ...cells] = line.split(" | ").map((cell) => cell.trim());
    return { id, cells: cells.map((cell) => (cell === EMPTY ? "" : cell)) };
  });
  const headings = head
    .split(" | ")
    .slice(1)
    .map((one) => /^(\w+): (.*)$/.exec(one.trim()) ?? [one, one, one]);
  if (rows.some(({ cells }) => cells.length !== headings.length))
    throw new Error("a row of the table has other columns than its head");
  const columns = headings.map(([, letter = "", heading = ""], n): Column => {
    const cells = rows.flatMap((row) => row.cells[n] || []);
    const kinds = new Set(cells.map(kindOf));
    const [kind = "empty"] = kinds;
    return {
      letter,
      heading,
      kind: kinds.size > 1 ? "mixed" : kind,
      filled: cells.length,
      different: new Set(cells).size,
      hasThousands: cells.some((cell) => /\d,\d{3}/.test(cell)),
    };
  });
  return { columns, rows };
}
export const cellOf = ({ columns, rows }: Table, row: string, letter: string): string =>
  rows.find(({ id }) => id === row)?.cells[columns.findIndex((one) => one.letter === letter)] ?? "";

export type Total = { readonly row: string; readonly letter: string; readonly of: readonly string[] };
/** The cells that are the sum of two or more cells which stand one after another right above them, or of such sums. That is
 *  arithmetic, and says nothing of what a row is for. */
export function totalsIn(table: Table): readonly Total[] {
  return table.columns.flatMap(({ letter }, n) => {
    const found: Total[] = [];
    const above: { readonly id: string; readonly amount: number }[] = [];
    /** The least run of the last of these that comes to a sum. */
    const run = (from: typeof above, sum: number): readonly string[] | null => {
      let all = 0;
      for (let at = from.length - 1; at >= 0; at--) {
        all += from[at]?.amount ?? 0;
        if (from.length - at > 1 && Math.abs(all - sum) < 0.005) return from.slice(at).map(({ id }) => id);
      }
      return null;
    };
    for (const { id, cells } of table.rows) {
      const amount = amountOf(cells[n] ?? "");
      // An empty cell adds nothing.
      if (amount === null) continue;
      const of =
        amount === 0
          ? null
          : (run(above, amount) ??
            run(
              above.filter((one) => found.some(({ row }) => row === one.id)),
              amount,
            ));
      if (of !== null) found.push({ row: id, letter, of });
      above.push({ id, amount });
    }
    return found;
  });
}

// ---- Two editions of one text

export type Shared = {
  /** Each sentence of the first that stands word for word in the second, with its place there. */
  readonly pairs: ReadonlyMap<string, string>;
  /** Of those, the ones that stand among the same sentences, and the ones that were moved; without those of which more than
   *  one reading is possible. */
  readonly kept: ReadonlySet<string>;
  readonly moved: ReadonlySet<string>;
};
type Marked = { readonly at: string; readonly text: string };
export function sharedBy(first: readonly Marked[], second: readonly Marked[]): Shared {
  const plain = ({ text }: Marked): string => inLine(text);
  const once = (all: readonly Marked[], text: string): boolean => all.filter((one) => plain(one) === text).length === 1;
  const found = first.flatMap((one) => {
    const other = second.findIndex((each) => plain(each) === plain(one));
    return other >= 0 && once(first, plain(one)) && once(second, plain(one)) ? [{ at: one.at, place: other }] : [];
  });
  // The most sentences that stand in the same order in both weren't moved. One that is in every such row was kept, and one
  // that is in none was moved.
  const before = found.map(() => 1);
  const after = found.map(() => 1);
  for (let n = 0; n < found.length; n++)
    for (let m = 0; m < n; m++)
      if ((found[m]?.place ?? 0) < (found[n]?.place ?? 0)) before[n] = Math.max(before[n] ?? 1, (before[m] ?? 1) + 1);
  for (let n = found.length - 1; n >= 0; n--)
    for (let m = n + 1; m < found.length; m++)
      if ((found[m]?.place ?? 0) > (found[n]?.place ?? 0)) after[n] = Math.max(after[n] ?? 1, (after[m] ?? 1) + 1);
  const longest = Math.max(0, ...before);
  const isIn = (n: number): boolean => (before[n] ?? 0) + (after[n] ?? 0) - 1 === longest;
  const isInAll = (n: number): boolean =>
    isIn(n) && found.every((_, m) => m === n || !isIn(m) || before[m] !== before[n]);
  return {
    pairs: new Map(found.map(({ at, place }) => [at, (second[place] as Marked).at])),
    kept: new Set(found.filter((_, n) => isInAll(n)).map(({ at }) => at)),
    moved: new Set(found.filter((_, n) => !isIn(n)).map(({ at }) => at)),
  };
}

const wordsOf = (text: string): readonly string[] =>
  inLine(text)
    .split(" ")
    .filter((word) => word !== "");
/** Where words stand in a sentence, from the start of one to the end of one. */
function placeOf(sentence: string, words: string): { readonly from: number; readonly to: number } | null {
  for (let at = sentence.indexOf(words); at >= 0 && words !== ""; at = sentence.indexOf(words, at + 1)) {
    const [before, after] = [sentence[at - 1] ?? " ", sentence[at + words.length] ?? " "];
    if (!/[\p{L}\p{N}]/u.test(before) && !/[\p{L}\p{N}]/u.test(after)) return { from: at, to: at + words.length };
  }
  return null;
}
export const standsIn = (sentence: string, words: string): boolean => placeOf(inLine(sentence), inLine(words)) !== null;
/** Of two runs of words, one from each edition, what differs: without the words with which both begin or end, but with each
 *  day whole. Each is given back as it was where that would leave nothing of one. */
export function whatDiffers(was: string, now: string, first: string, second: string): readonly [string, string] {
  const [a, b] = [[...wordsOf(was)], [...wordsOf(now)]];
  while (a.length > 1 && b.length > 1 && a[0] === b[0]) [a, b].map((words) => words.shift());
  while (a.length > 1 && b.length > 1 && a.at(-1) === b.at(-1)) [a, b].map((words) => words.pop());
  const whole = (words: string, sentence: string): string => {
    const text = inLine(sentence);
    const place = placeOf(text, words);
    if (place === null) return words;
    const over = daysIn(text).filter(({ from, to }) => from < place.to && to > place.from);
    return text.slice(
      Math.min(place.from, ...over.map(({ from }) => from)),
      Math.max(place.to, ...over.map(({ to }) => to)),
    );
  };
  return [whole(a.join(" "), first), whole(b.join(" "), second)];
}

// ---- Numbers and names

/** The numbers by which papers are known, as AG-4708 or No. 28949, each as it is written. */
export const idsIn = (text: string): readonly string[] => [
  ...new Set([...text.matchAll(/\b(?:[A-Z]{1,5}-?\d{3,}(?:-\w+)*)\b|(?<=\bNos?\. )\d{3,}\b/g)].map(([id]) => id)),
];
/** What a number has in common with others of its sort: "AG-4708" and "AG-7047" are of one. */
export const sortOf = (id: string): string => id.replace(/\d/g, "0");
/** The names in a sentence: two or more words with a capital, one after another. */
export const namesIn = (text: string): readonly string[] => [
  ...new Set(
    [...inLine(text).matchAll(/\p{Lu}[\p{L}'’-]+(?: (?:(?:of|the|and|for|&) )*\p{Lu}[\p{L}'’-]+)+/gu)]
      .map(([name]) => name.replace(/^(?:The|A|An) /, ""))
      .filter((name) => name.includes(" ")),
  ),
];
/** The figures and days in a text, and those of them that no source has. */
export function figuresNotIn(text: string, sources: readonly string[]): readonly string[] {
  const all = sources.map(inLine).join("\n");
  const days = new Set(daysIn(all).map(({ day }) => day));
  let rest = inLine(text);
  const missing: string[] = [];
  for (const { day, from, to } of [...daysIn(rest)].reverse()) {
    if (!days.has(day)) missing.unshift(rest.slice(from, to));
    rest = `${rest.slice(0, from)} ${rest.slice(to)}`;
  }
  const figure = /\d[\d,]*(?:\.\d+)?/g;
  const known = new Set([...all.matchAll(figure)].map(([one]) => one.replace(/,/g, "").replace(/\.0+$/, "")));
  return [
    ...missing,
    ...[...rest.matchAll(figure)]
      .map(([one]) => one.replace(/,$/, ""))
      .filter((one) => !known.has(one.replace(/,/g, "").replace(/\.0+$/, ""))),
  ];
}
