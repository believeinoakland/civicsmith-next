// A table as an AI is told of it: its rows and columns by the program's own numbers and letters, what the cells of a column are
// by their form alone, and which cells sum up others. All of it is arithmetic and form: what a row or a column is for, nothing
// here says.

import { inLine } from "@civicsmith/found-ai-exchange";
import { addDecimals, compareDecimals, type Decimal, parseDecimal } from "@civicsmith/found-calc";
import { daysIn } from "./days.ts";

/** What all the filled cells of a column are. `codes`: words with figures in them. */
export type CellKind = "days" | "numbers" | "words" | "codes" | "mixed" | "empty";
export type Cell = {
  /** Its words on one line, with no bar in them, so that it can't pass for two cells: `""` where it has none. */
  readonly text: string;
  /** The day or the number that it is, whole. Neither where it is written in a form that isn't read here, though `found/calc` reads more. */
  readonly day: string | null;
  readonly amount: Decimal | null;
  /** Whether it is sure that it is none, however it may be written. */
  readonly isNo: { readonly day: boolean; readonly number: boolean };
};
export type Row = { readonly id: string; readonly cells: readonly Cell[] };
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
  readonly rows: readonly Row[];
  /** A cell by its row's number and its column's letter: an empty one where there is none. */
  readonly cellOf: (row: string, letter: string) => Cell;
};

const NO_CELL: Cell = { text: "", day: null, amount: null, isNo: { day: true, number: true } };
/** What stands between two cells is a bar, so that no text may have one. */
const withoutBars = (text: string): string => inLine(text).replace(/\|/g, "¦");
/** A cell with a sign that nobody sees may look like another number than it is. */
const UNSEEN = /\p{DI}|(?!\s)[\p{Cc}\p{Cf}]/u;
const NUMBER = /^-?\$?(?:[1-9]\d{0,2}(?:,\d{3})+|\d+)(?:\.\d+)?$/;
/** No number of a table has so many signs, and one that has is a word: to add up such cells would take long. */
const LONGEST_NUMBER = 40;
/** Whether a text may be a number that isn't read here, as "€5", "(500)", "5 hours" and digits of another script are: a word in
 *  it begins with a digit, but for signs. */
const mayBeNumber = (text: string): boolean => /(?:^|\s)(?:\p{L}{0,3}\p{Sc})?[^\p{L}\p{N}\s]*\p{N}/u.test(text);
const A_MONTH = /jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec/i;
/** The same of a day, as "5.1.2037", "Jan. 5" and "20370105" are. */
const mayBeDay = (text: string): boolean =>
  NUMBER.test(text)
    ? /^\d{8}$/.test(text)
    : /\p{N}[^\p{N}]+\p{N}|\p{N}{8}/u.test(text) || (A_MONTH.test(text) && /\p{N}/u.test(text));
/** Whether a day has its month in the second place, as "13/5/2041" has: then "5/6/2041" in the same column may have it there. */
const isDayFirst = (text: string): boolean => /^(?:1[3-9]|2\d|3[01])\/(?:0?[1-9]|1[0-2])\/\d{4}$/.test(text);
const NAME_OF_A_MONTH =
  /\b(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\b/i;
/** Whether a cell may be an amount or a day in a form that isn't read here, whose letters would put it in a wrong order: "€200"
 *  after "€1,000". What begins with a year, as "2041-07" does, its letters put right. */
export const mayHaveOwnOrder = ({ text }: Cell): boolean =>
  !/^\d{4}-/.test(text) &&
  (/^(?:\p{L}{0,3}\p{Sc}|[^\p{L}\p{N}\p{Sc}])*(?:[A-Z]{3}\s)?\p{N}/u.test(text) ||
    (/\p{N}/u.test(text) && NAME_OF_A_MONTH.test(text)));
/** `noSlashes`: a day with slashes isn't read, since the column doesn't tell which of its numbers is the month. */
function cellFrom(written: string, noSlashes: boolean): Cell {
  const text = withoutBars(written);
  const isSeen = !UNSEEN.test(written);
  const isRead = isSeen && !(noSlashes && text.includes("/"));
  const day = isRead ? (daysIn(text).find(({ from, to }) => from === 0 && to === text.length)?.day ?? null) : null;
  const isNumber = isSeen && text.length <= LONGEST_NUMBER && NUMBER.test(text);
  return {
    ...{ text, day, amount: isNumber ? parseDecimal(text.replace(/[$,]/g, "")) : null },
    isNo: { day: day === null && !mayBeDay(text), number: day !== null || !mayBeNumber(text) },
  };
}
const kindOf = ({ text, day, amount }: Cell): CellKind =>
  day !== null ? "days" : amount !== null ? "numbers" : /\p{Nd}/u.test(text) && !/\s/.test(text) ? "codes" : "words";

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** The table with the program's own numbers for its rows, `r01`, and letters for its columns. A row may have fewer cells than
 *  there are headings: the rest are empty. One with more is a fault of the caller's code. */
export function tableOf(headings: readonly string[], written: readonly (readonly string[])[]): Table {
  if (headings.length > LETTERS.length) throw new Error("there are more columns than letters");
  if (written.some((cells) => cells.length > headings.length))
    throw new Error("a row has more cells than the table has headings");
  const noSlashes = headings.map((_, at) => written.some((cells) => isDayFirst(withoutBars(cells[at] ?? ""))));
  const rows = written.map((cells, n) => ({
    id: `r${String(n + 1).padStart(2, "0")}`,
    cells: headings.map((_, at) => cellFrom(cells[at] ?? "", noSlashes[at] ?? false)),
  }));
  const columns = headings.map((heading, at): Column => {
    const cells = rows.flatMap((row) => row.cells[at] ?? []).filter(({ text }) => text !== "");
    const [kind = "empty", ...others] = new Set(cells.map(kindOf));
    return {
      letter: LETTERS[at] ?? "",
      // It stands in quotation marks on a line of the program's own, and can't end them.
      heading: withoutBars(heading).replace(/"/g, "'"),
      kind: others.length > 0 ? "mixed" : kind,
      filled: cells.length,
      different: new Set(cells.map(({ text }) => text)).size,
      hasThousands: cells.some(({ text }) => /\d,\d{3}/.test(text)),
    };
  });
  const byNumber = new Map(rows.map((row) => [row.id, row] as const));
  const places = new Map(columns.map(({ letter }, at) => [letter, at] as const));
  return {
    ...{ columns, rows },
    cellOf: (row, letter) => byNumber.get(row)?.cells[places.get(letter) ?? -1] ?? NO_CELL,
  };
}

export type Total = { readonly row: string; readonly letter: string; readonly of: readonly string[] };
/** The cells that are the sum of two or more cells which stand one after another right above them, or of such sums. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function totalsIn({ columns, rows }: Table): readonly Total[] {
  type Amount = { readonly id: string; readonly amount: Decimal };
  /** The least run of the last of these that comes to a sum. */
  const run = (from: readonly Amount[], sum: Decimal): readonly string[] | null => {
    let all: Decimal | null = null;
    for (let at = from.length - 1; at >= 0; at--) {
      const { amount } = from[at] as Amount;
      if (all === null) {
        all = amount;
        continue;
      }
      all = addDecimals(all, amount);
      if (compareDecimals(all, sum) === 0) return from.slice(at).map(({ id }) => id);
    }
    return null;
  };
  return columns.flatMap(({ letter }, at) => {
    const found = new Map<string, Total>();
    const above: Amount[] = [];
    for (const { id, cells } of rows) {
      const amount = cells[at]?.amount ?? null;
      // An empty cell adds nothing.
      if (amount === null) continue;
      const sums = above.filter((one) => found.has(one.id));
      const of = amount.n === 0n ? null : (run(above, amount) ?? run(sums, amount));
      if (of !== null) found.set(id, { row: id, letter, of });
      above.push({ id, amount });
    }
    return [...found.values()];
  });
}
/** Which of these rows a sum adds up, by itself or by the sums that it is made of, and by which sums. A sum that is among the
 *  rows is one of them, and isn't taken apart. `lacks`: what it adds up besides, which is neither among them nor a sum. */
export function beneath(
  totals: readonly Total[],
  total: Total,
  among: ReadonlySet<string>,
): { readonly rows: readonly string[]; readonly by: readonly Total[]; readonly lacks: readonly string[] } {
  const sums = new Map(totals.flatMap((one) => (one.letter === total.letter ? [[one.row, one] as const] : [])));
  const [rows, by, lacks] = [new Set<string>(), new Set([total]), new Set<string>()];
  // What is put in while it is gone through is gone through too, and once.
  for (const { of } of by)
    for (const row of of) {
      const own = sums.get(row);
      if (among.has(row)) rows.add(row);
      else if (own !== undefined) by.add(own);
      else lacks.add(row);
    }
  return { rows: [...rows], by: [...by], lacks: [...lacks] };
}
/** Whether a sum stands in a row that has nothing where each of its parts has something, as a line "in all" has. */
export const lacksOfParts = ({ columns, cellOf }: Table, { row, of }: Total): boolean =>
  columns.some(({ letter }) => cellOf(row, letter).text === "" && of.every((id) => cellOf(id, letter).text !== ""));
/** The rows that sum up others: by such a sum, by sums in two columns or more, or by a sum of such rows. One sum alone may
 *  be chance. */
export function sumRowsOf(table: Table, totals: readonly Total[]): ReadonlySet<string> {
  const many = new Map<string, number>();
  for (const { row } of totals) many.set(row, (many.get(row) ?? 0) + 1);
  const found = new Set<string>();
  // The parts of a sum stand above it, and `totals` gives those of one column from the top.
  for (const one of totals)
    if (lacksOfParts(table, one) || one.of.every((id) => found.has(id)) || (many.get(one.row) ?? 0) > 1)
      found.add(one.row);
  return found;
}
/** The smallest and the largest number of a column among some rows, as they are written, or `null` where there is none. */
export function rangeOf({ cellOf }: Table, letter: string, rows: readonly string[]): readonly [string, string] | null {
  const cells = rows
    .flatMap((id) => {
      const { text, amount } = cellOf(id, letter);
      return amount === null ? [] : [{ text, amount }];
    })
    .sort((one, other) => compareDecimals(one.amount, other.amount));
  const [first, last] = [cells[0], cells.at(-1)];
  return first === undefined || last === undefined ? null : [first.text, last.text];
}
