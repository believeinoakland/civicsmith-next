// What stands beside the words kept of a document and names them, without being in them: the heading of a table's column,
// the name of a field as the document writes it, and the words that a name was quoted from. `contacts.ts` asks of each
// whether it says that a number is a telephone's.
import { headingLabel, type TelephoneHeadings } from "@civicsmith/found-jurisdictions";
import type { RegisterProceeding } from "@civicsmith/found-readers-civic";
import type { Reading } from "@civicsmith/found-recognisers";
import { type CellBeside, tableDown } from "@civicsmith/found-redaction";
import type { JsonValue } from "@civicsmith/kernel-grammar";
import type * as C from "../contract.ts";
import type { Piece, TextGiven } from "./given.ts";
import { longNumbersIn } from "./numbers.ts";
import { isObject } from "./values.ts";

/** Some words, and each name that stands beside them, as it is put right before them to be read with them; an empty one
 *  where the words themselves say what a number in them is. `isLoose` where a name may be another number's: then a number
 *  is only looked for that is as long as a telephone's and isn't written as one of another kind is. Words that the same
 *  names stand beside are given the same list. `isKey` where the words are what a reader knows a thing by: an identifier,
 *  which no loose name makes a telephone's. `before` is what stands right before them in their row or above them, which
 *  may say that a number at their beginning is another thing's. */
export type Beside = {
  readonly leads: readonly string[];
  readonly words: string;
  readonly before?: string;
  readonly isLoose?: true;
  readonly isKey?: true;
};
type Cell = readonly [column: number, text: string];
/** Words that say themselves what a number in them is. */
export const QUOTED: readonly string[] = [""];

/** The fewest digits that a word beside them says are a telephone's. */
const DIGITS = /(?:\d\D*){5}/u;
/** The longest cell or line that heads others, in characters. */
const HEADING_MAX = 120;
/** How many lines without a number a table goes on over, where nothing says which lines are its own. */
const REACH = 12;
const hasLong = (text: string): boolean => !longNumbersIn(text)[Symbol.iterator]().next().done;
const count = (text: string, of: RegExp): number => text.match(of)?.length ?? 0;
/** Whether a line or a cell may head others: "Phone 2" and "Phone 2025" do. */
const isHeading = (text: string): boolean =>
  text.length <= HEADING_MAX && count(text, /\p{L}/gu) > count(text, /\d/g) && !hasLong(text);

/** The table a piece of the text is of, `null` for none. A row's line has its cells parted by tabs; a cell of a
 *  word-processing document's table is a piece by itself, which doesn't say its column. */
function tableOf({ kind, place }: Piece, text: string): string | null {
  if (kind === "sheet-rows") return place.kind === "sheet-range" ? `sheet ${place.sheet}` : "sheet";
  if (kind === "table-row" || kind === "table-cell") return kind;
  return text.includes("\t") ? "rows" : null;
}

/** Every number of a text beside which a heading stands, with each heading that may be its own: the one over its cell,
 *  where the text tells cells apart. Where it doesn't, as in a page of a PDF, on a slide and among the cells of a
 *  word-processing document, and where a page's row has another number of cells than its headings, some being over
 *  several columns, each heading above it may be; but of a line that no reading parts into cells only the words that
 *  `headings` says can head a column. What a total stands before is its sum. */
export function* headed({ text, pieces }: TextGiven, headings: TelephoneHeadings): Iterable<Beside> {
  for (let n = 0; n < pieces.length; ) {
    const first = pieces[n] as Piece;
    const wordsOf = ({ from, to }: Piece) => text.slice(from, to);
    const table = tableOf(first, wordsOf(first));
    let last = first;
    for (n += 1; n < pieces.length; n += 1) {
      const next = pieces[n] as Piece;
      if (tableOf(next, wordsOf(next)) === table) last = next;
      // One line without a tab among rows that are lines alone may head those after it.
      else if (table !== "rows" || pieces[n - 1] !== last) break;
    }
    const lines = text.slice(first.from, last.to).split("\n");
    if (table === null || table === "table-cell") {
      yield* underLines(lines, table === null, headings);
      continue;
    }
    const rows = lines.map((line) => line.split("\t"));
    if (table !== "table-row") {
      yield* underHeadings(rows);
      continue;
    }
    // A total's cell may be over several columns, and its sum so stands under another's heading.
    const width = rows.find((row) => filled(row).length > 1)?.length;
    const isSum = (row: readonly string[]): boolean =>
      row.length !== width && headings.isTotal(filled(row)[0]?.[1] ?? "");
    const told = rows.filter((row) => !isSum(row));
    yield* underHeadings(told);
    yield* underAny(told);
  }
}
const filled = (row: readonly string[]): readonly Cell[] =>
  row.flatMap((text, column): Cell[] => (/\S/.test(text) ? [[column, text]] : []));
function* underHeadings(rows: readonly (readonly string[])[]): Iterable<Beside> {
  const table = tableDown();
  for (const row of rows) {
    const cells = filled(row);
    const beside = table.next(cells);
    for (const [column, words] of cells)
      if (DIGITS.test(words)) {
        const leads = labels(beside.get(column)?.column ?? []);
        if (leads.length > 0) yield { leads, words };
      }
  }
}
const labels = (headings: readonly string[]): readonly string[] =>
  headings.map(headingLabel).filter((lead) => lead !== "");
/** The numbers of the rows that have another count of cells than the rows of headings above the table's first number. */
function* underAny(rows: readonly (readonly string[])[]): Iterable<Beside> {
  const first = rows.findIndex((row) => row.some(hasLong));
  if (first < 1) return;
  const heads = rows.slice(0, first).filter((row) => filled(row).length > 1 && !row.some((text) => DIGITS.test(text)));
  const widths = new Set(heads.map(({ length }) => length));
  const leads = [...new Set(labels(heads.flat().filter(isHeading)))];
  if (leads.length === 0) return;
  for (const row of rows.slice(first))
    if (widths.size > 1 || !widths.has(row.length))
      for (const [n, words] of row.entries())
        if (hasLong(words)) yield { leads, words, before: `${row[n - 1] ?? ""}\t`, isLoose: true };
}
/** The numbers of lines of which nothing tells which are cells, or of which column. `isPage` where a line may hold several
 *  cells: its headings are the lines above that are made up of heading words alone. Else each line is a cell, and the lines without a long number above the first of a table are its headings, but
 *  for the last of three or more, which names its row; that one and the line right above any other number are that
 *  number's alone. */
function* underLines(lines: readonly string[], isPage: boolean, headings: TelephoneHeadings): Iterable<Beside> {
  let heads: readonly string[] = [];
  let above: string[] = [];
  let since = Number.POSITIVE_INFINITY;
  for (const line of lines) {
    if (!/\S/.test(line)) continue;
    if (!hasLong(line)) {
      since += 1;
      if (isHeading(line)) above.push(line);
      if (isPage && above.length > REACH) above.shift();
      continue;
    }
    const isNew = isPage ? since > REACH : since === Number.POSITIVE_INFINITY;
    const over = above.length > 2 ? above.slice(0, -1) : above;
    const found = isPage ? above.flatMap(headings.inLine) : isNew ? labels(over.filter((one) => !isSentence(one))) : [];
    if (isNew || found.length > 0) heads = [...new Set(found)];
    const before = line.slice(0, line.search(/\d/));
    const isAlone = !/\p{L}/u.test(line);
    const own = isPage ? [] : labels(above.slice(-1));
    const upon = isAlone ? `${above.at(-1) ?? ""}\n` : "";
    const isSum = headings.isTotal(isAlone ? upon : before);
    above = [];
    since = 0;
    if (isSum) continue;
    for (const leads of [own, heads]) if (leads.length > 0) yield { leads, words: line, before: upon, isLoose: true };
  }
}
/** Whether a line is a piece of a sentence, and heads nothing: more than two words, most of which begin small. */
function isSentence(line: string): boolean {
  const words = line.trim().split(/\s+/);
  return words.length > 2 && words.filter((word) => /^\p{Ll}/u.test(word)).length * 2 > words.length;
}

/** What a reader knows the things of a document by. */
export function* keysOf(things: Iterable<{ readonly key: string | null }>): Iterable<Beside> {
  for (const { key } of things) if (key !== null && DIGITS.test(key)) yield { leads: [], words: key, isKey: true };
}

const isWritten = (value: string | null | undefined): value is string => typeof value === "string";
/** The fields of a reading that stand under the names the document writes beside them. A register's alone do, as its
 *  reader's type says; every other name in a reading is its reader's own code, which says nothing of a telephone. */
export function namedIn(reading: Reading | undefined): readonly Beside[] {
  return Object.entries(fieldsOf(reading?.proceeding)).flatMap(([name, words]): Beside[] =>
    isWritten(words) ? [{ leads: labels([name]), words }] : [],
  );
}
const fieldsOf = (proceeding: unknown): Partial<RegisterProceeding["fieldsAsWritten"]> =>
  (proceeding as Partial<RegisterProceeding> | undefined)?.fieldsAsWritten ?? {};
/** The same fields found in the document's text by the names kept of them, for what is said of it later, since what they
 *  held is kept without the numbers: what follows a name on its line, or else the next line. A page may put other lines
 *  between the two, or list several names before what they hold, and may give two numbers under one name: so each long
 *  number shortly below a name may be its own too, up to the next name that other lines part from it. */
export function* namedAgain(proceeding: unknown, { text }: TextGiven): Iterable<Beside> {
  const plain = (words: string) =>
    words
      .replace(/\s+/g, " ")
      .replace(/\s*:?\s*$/, "")
      .trim()
      .toLowerCase();
  const names = new Map(Object.keys(fieldsOf(proceeding)).map((name) => [plain(name), labels([name])]));
  if (names.size === 0) return;
  let above: readonly string[] | undefined;
  let shortly: string[] = [];
  let since = 0;
  let last = "";
  for (const line of text.split("\n")) {
    if (!/\S/.test(line)) continue;
    since += 1;
    const before = `${last}\n`;
    last = line;
    if (above !== undefined) yield { leads: above, words: line };
    if (shortly.length > 0 && since <= REACH && hasLong(line))
      yield { leads: shortly, words: line, before, isLoose: true };
    const own = names.get(plain(line));
    const parted = /^([^:\t]*)[:\t]+(.*\S)/.exec(line);
    const leads = names.get(plain(parted?.[1] ?? ""));
    if (leads !== undefined && parted?.[2] !== undefined) yield { leads, words: parted[2] };
    const name = own ?? leads;
    if (name !== undefined) {
      if (own === undefined || above === undefined) shortly = [];
      shortly.push(...name);
      since = 0;
    }
    above = own;
  }
}

/** Each text of the facts said of a name, with the names it stands under there. */
export function* saidUnder(
  value: JsonValue | undefined,
  names: readonly string[] = [],
): Iterable<readonly [words: string, beside: readonly Beside[]]> {
  if (typeof value === "string" || typeof value === "number")
    yield [String(value), [{ leads: labels(names), words: String(value) }]];
  else if (Array.isArray(value)) for (const one of value) yield* saidUnder(one as JsonValue, names);
  else if (isObject(value))
    for (const [name, one] of Object.entries(value)) {
      yield [name, []];
      yield* saidUnder(one as JsonValue, [...names, name]);
    }
}

/** A figure that a table gives as a sum: run together, or in groups of three after one or two digits; with the signs of
 *  one, and a note's mark after it. */
const SUM = /^[\s(+-]*\p{Sc}?\s*(?:\d+|\d{1,2}(?:\s\d{3})+)(?:[.,]\d\d?)?[\s)*†‡%-]*$/u;
/** Each cell of a table proposed, with what stands beside it there: its headings; and the words of its row before a
 *  number long enough for a telephone's, but for a sum. */
export function besideCells(cells: readonly C.TableCellStated[]): ReadonlyMap<C.TableCellStated, readonly Beside[]> {
  const rows = new Map<number, C.TableCellStated[]>();
  for (const cell of cells) rows.set(cell.row, [...(rows.get(cell.row) ?? []), cell]);
  const table = tableDown();
  const beside = new Map<C.TableCellStated, readonly Beside[]>();
  for (const [, row] of [...rows].sort(([a], [b]) => a - b)) {
    row.sort((a, b) => a.column - b.column);
    const told = table.next(row.map(({ column, text }) => [column - 1, text]));
    for (const cell of row) beside.set(cell, leadsOf(told.get(cell.column - 1), cell.text));
  }
  return beside;
}
function leadsOf(beside: CellBeside | undefined, words: string): readonly Beside[] {
  if (beside === undefined || !DIGITS.test(words)) return [];
  const ofRow = [beside.row, beside.before].flatMap((before) => (before ? [`${before}\t`] : []));
  const under: Beside = { leads: labels(beside.column), words };
  return SUM.test(words) ? [under] : [under, { leads: ofRow, words, before: `${beside.before}\t`, isLoose: true }];
}
