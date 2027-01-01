// A table as the program reads it: its rows and columns by the program's own numbers and letters, and what each cell is by its
// form alone. What a row or a column is for, nothing here says.

import { inLine } from "@civicsmith/found-ai-exchange";
import { type Decimal, parseDecimal } from "@civicsmith/found-calc";
import { daysIn } from "./days.ts";

export type Cell = {
  /** Its words on one line: `""` where it has none. */
  readonly text: string;
  /** The day or the number that it is, whole. Neither where it is written in a form that isn't read here, though `found/calc` reads more. */
  readonly day: string | null;
  readonly amount: Decimal | null;
  /** Whether it is sure that it is none, however it may be written. */
  readonly isNo: { readonly day: boolean; readonly number: boolean };
};
export type Row = { readonly id: string; readonly cells: readonly Cell[] };
export type Column = { readonly letter: string; readonly heading: string };
export type Table = {
  readonly columns: readonly Column[];
  readonly rows: readonly Row[];
  /** A cell by its row's number and its column's letter: an empty one where there is none. */
  readonly cellOf: (row: string, letter: string) => Cell;
};

const NO_CELL: Cell = { text: "", day: null, amount: null, isNo: { day: true, number: true } };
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
  const text = inLine(written);
  const isSeen = !UNSEEN.test(written);
  const isRead = isSeen && !(noSlashes && text.includes("/"));
  const day = isRead ? (daysIn(text).find(({ from, to }) => from === 0 && to === text.length)?.day ?? null) : null;
  const isNumber = isSeen && text.length <= LONGEST_NUMBER && NUMBER.test(text);
  return {
    ...{ text, day, amount: isNumber ? parseDecimal(text.replace(/[$,]/g, "")) : null },
    isNo: { day: day === null && !mayBeDay(text), number: day !== null || !mayBeNumber(text) },
  };
}

const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
/** The table with the program's own numbers for its rows, `r01`, and letters for its columns. A row may have fewer cells than
 *  there are headings: the rest are empty. One with more is a fault of the caller's code. */
export function tableOf(headings: readonly string[], written: readonly (readonly string[])[]): Table {
  if (headings.length > LETTERS.length) throw new Error("there are more columns than letters");
  if (written.some((cells) => cells.length > headings.length))
    throw new Error("a row has more cells than the table has headings");
  const noSlashes = headings.map((_, at) => written.some((cells) => isDayFirst(inLine(cells[at] ?? ""))));
  const rows = written.map((cells, n) => ({
    id: `r${String(n + 1).padStart(2, "0")}`,
    cells: headings.map((_, at) => cellFrom(cells[at] ?? "", noSlashes[at] ?? false)),
  }));
  const columns = headings.map((heading, at) => ({ letter: LETTERS[at] ?? "", heading: inLine(heading) }));
  const byNumber = new Map(rows.map((row) => [row.id, row] as const));
  const places = new Map(columns.map(({ letter }, at) => [letter, at] as const));
  return {
    ...{ columns, rows },
    cellOf: (row, letter) => byNumber.get(row)?.cells[places.get(letter) ?? -1] ?? NO_CELL,
  };
}

/** A cell that is the sum of the numbers that these rows have in its column. */
export type Total = { readonly row: string; readonly letter: string; readonly of: readonly string[] };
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
