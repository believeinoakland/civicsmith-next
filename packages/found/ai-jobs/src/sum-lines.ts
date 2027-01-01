// The lines of a table that only add up others, as "Total" under a list: a program leaves them out before anything is kept,
// counted or added. A line is taken for one by its words or by its sum, and only where it says nothing of its own: a row that
// adds up by chance, or that has a name, a day or a year of its own, is counted, and the sum is told beside the figure.

import { addDecimals, compareDecimals, type Decimal } from "@civicsmith/found-calc";
import type { Cell, Row, Table, Total } from "./table.ts";

export type SumLines = {
  /** The rows that only add up others. */
  readonly lines: ReadonlySet<string>;
  /** Every cell that is the sum of its parts, in such a line or in a row that counts, from the top. */
  readonly totals: readonly Total[];
};

const A_TOTAL = /^(?:totals?|subtotal|grand total|in all) ?:?$/i;
/** "Total for Parks" and "Parks total" are such words only under rows that have "Parks". */
const A_TOTAL_OF = /^(?:total for (?<behind>.+?)|(?<before>.+?) total) ?:?$/i;
const A_YEAR = /^(?:1[89]|2[01])\d\d$/;
const NO_CELL = { text: "", amount: null } as const;

type Part = {
  sum: Decimal | null;
  amounts: number;
  filled: number;
  /** Whether a cell may be a number that isn't read, so that nobody can tell the sum. */
  hasUnread: boolean;
  /** The text that every row has here, or `null`. */
  same: string | null;
};
/** Rows that a line below them may add up, all of them together, with what it is held against. */
class Run {
  readonly rows: Row[] = [];
  private readonly parts: readonly Part[];
  constructor(columns: number) {
    this.parts = Array.from({ length: columns }, () => ({
      ...{ sum: null, amounts: 0, filled: 0, hasUnread: false, same: null },
    }));
  }
  add(row: Row): void {
    for (const [at, part] of this.parts.entries()) {
      const { text, amount, isNo } = row.cells[at] ?? { ...NO_CELL, isNo: { number: true } };
      part.same = text !== "" && (this.rows.length === 0 || part.same === text) ? text : null;
      if (text !== "") part.filled += 1;
      if (amount !== null) {
        part.sum = part.sum === null ? amount : addDecimals(part.sum, amount);
        part.amounts += 1;
      } else if (!isNo.number) part.hasUnread = true;
    }
    this.rows.push(row);
  }
  /** Whether a number is the sum of all of them, two or more. Nothing is told by a 0. */
  comesTo(at: number, amount: Decimal): boolean {
    const part = this.parts[at];
    if (part === undefined || part.sum === null || part.amounts < 2 || part.hasUnread || amount.n === 0n) return false;
    return compareDecimals(part.sum, amount) === 0;
  }
  allHave(at: number, text: string): boolean {
    return this.parts[at]?.same === text;
  }
  /** Those that have a number here. */
  added(at: number): readonly string[] {
    return this.rows.flatMap(({ id, cells }) => (cells[at]?.amount ? [id] : []));
  }
  /** Whether more than half of them have something here. */
  mostlyHave(at: number): boolean {
    return 2 * (this.parts[at]?.filled ?? 0) > this.rows.length;
  }
}

/** What a line may add up is one of three, and no other run of rows, since in a long table chance makes many sums: the rows since
 *  the last sum; the rows right above that share a cell with it; and, for a sum of sums, those since the last such one. The first
 *  and the third are looked at twice: since the last line of sums, and since the last row that adds up, which may have a name of
 *  its own. Each row is looked at once. */
// canon:kpwtmx — The program does all that code can do, and an AI is asked only to read, judge and word
export function sumLinesOf({ columns, rows }: Table): SumLines {
  const fresh = (): Run => new Run(columns.length);
  const numbers = columns.map((_, at) => rows.flatMap(({ cells }) => (cells[at]?.amount ? cells[at].text : [])));
  /** The columns in which a number adds up or not: not those whose numbers are all years, which say when. */
  const isAdded = numbers.map((all) => all.length > 0 && !all.every((text) => A_YEAR.test(text)));
  const lines = new Set<string>();
  const totals: Total[] = [];
  let [sinceSum, sinceLine, sums, sumLines] = [fresh(), fresh(), fresh(), fresh()];
  /** For each column the last rows that count and have the same cell there. */
  const alike = columns.map(() => ({ text: "", run: fresh() }));
  for (const row of rows) {
    const cells = columns.map((_, at): Pick<Cell, "text" | "amount"> => row.cells[at] ?? NO_CELL);
    const isNumber = (at: number): boolean => isAdded[at] === true && Boolean(cells[at]?.amount);
    /** Of which cell right above it the words say that they are the total. */
    const totalOf = (text: string): string | null => {
      const { behind, before } = A_TOTAL_OF.exec(text)?.groups ?? {};
      return (behind ?? before)?.toLowerCase() ?? null;
    };
    const named = new Set(cells.flatMap(({ text }) => totalOf(text) ?? []));
    const above = new Set(alike.flatMap(({ text }) => (text === "" ? [] : text.toLowerCase())));
    const isTotal = (text: string): boolean => A_TOTAL.test(text) || above.has(totalOf(text) ?? "");
    const hasWord = cells.some(({ text }) => isTotal(text));
    /** What it says besides its numbers and "Total". */
    const said = cells.flatMap(({ text }, at) => (text === "" || isNumber(at) || isTotal(text) ? [] : [{ at, text }]));
    const shared = alike
      .filter(({ text }, at) => text !== "" && (text === cells[at]?.text || named.has(text.toLowerCase())))
      .map(({ run }) => run);
    const runs = [...shared, sinceSum, sinceLine, sums, sumLines];
    const comesTo = (run: Run, at: number): boolean => {
      const amount = cells[at]?.amount ?? null;
      return isAdded[at] === true && amount !== null && run.comesTo(at, amount);
    };
    const addedUp = runs.filter((run) => columns.some((_, at) => comesTo(run, at)));
    // Nothing of its own, and the words of a total or a column without the name that its parts have.
    const whole = addedUp.find(
      (run) =>
        said.every(({ at, text }) => run.allHave(at, text)) &&
        (hasWord || cells.some(({ text }, at) => text === "" && run.mostlyHave(at))),
    );
    const by = whole === undefined ? addedUp : [whole, ...addedUp];
    for (const [at, { letter }] of columns.entries()) {
      const run = by.find((one) => comesTo(one, at));
      if (run !== undefined) totals.push({ row: row.id, letter, of: run.added(at) });
    }
    const isLine = whole !== undefined || (hasWord && said.length === 0 && cells.some((_, at) => isNumber(at)));
    const isOfSums = by[0] === sums || by[0] === sumLines;
    if (isLine) {
      lines.add(row.id);
      if (isOfSums) [sums, sumLines] = [fresh(), fresh()];
      else for (const run of [sums, sumLines]) run.add(row);
      [sinceSum, sinceLine] = [fresh(), fresh()];
      continue;
    }
    if (by.length === 0) sinceSum.add(row);
    else {
      if (isOfSums) sums = fresh();
      else sums.add(row);
      sinceSum = fresh();
    }
    sinceLine.add(row);
    for (const [at, { text }] of cells.entries()) {
      const run = text === alike[at]?.text ? alike[at].run : fresh();
      run.add(row);
      alike[at] = { text, run };
    }
  }
  return { lines, totals };
}
