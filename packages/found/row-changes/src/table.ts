// The rows of a web page's longest table. A first reading counts each table's rows and finds its header; a second gives
// the rows of the one that was chosen. A page that has no table holds no rows.

import type { RowOver, SourceRow } from "../contract.ts";
import { HEADER_WITHIN, ROW_CHARS_MAX } from "./limits.ts";
import { attributesOf, Markup, type MarkupMeets } from "./markup.ts";
import { numberOf, type Pair } from "./numbers.ts";
import { held, rowUnder } from "./values.ts";
import { type Reading, rowOver, type TableTold, type Walk } from "./walk.ts";

type Cell = { readonly text: string | null; readonly isHeader: boolean };

type OpenCell = {
  readonly words: string[];
  readonly isHeader: boolean;
  readonly across: number;
  readonly down: number;
};

type Table = {
  readonly index: number;
  row: { cells: Cell[]; readonly from: number; kept: number } | null;
  cell: OpenCell | null;
  /** How many rows it has begun and ended. */
  rows: number;
  /** The cells of rows above that reach into the rows to come, by their column, and the last row each reaches. */
  readonly reaching: Map<number, { readonly to: number; readonly cell: Cell }>;
};

/** What the rules of a page allow a cell to span. */
const ACROSS_MAX = 1000;
const DOWN_MAX = 65_534;
/** How many cells spans alone may make, and how many more for each character of the page. What has more is no table that
 *  lists anything, and could keep its reader busy without end. */
const SPANNED_MAX = 1_000_000;
const SPANNED_FOR_EACH = 10;
/** How many tables, one within another, are told what their cells say. */
const NESTED_MAX = 100;

/** Elements after which a word stands apart from the one before. */
const APART: ReadonlySet<string> = new Set("br p div li tr td th table dt dd h1 h2 h3 h4 h5 h6".split(" "));

/** The tables of a page, as their tags stand; an end that was left out is taken where the next thing begins. */
abstract class Tables implements MarkupMeets {
  readonly #markup = new Markup("html", this);
  readonly #open: Table[] = [];
  #spanned = 0;
  protected met = 0;
  /** Whether spans make more cells than are read. Nothing is told from there on. */
  isOver = false;

  push(slice: string): void {
    if (!this.isOver) this.#markup.push(slice);
  }

  end(): void {
    this.#markup.end();
    while (this.#open.length > 0) this.#endTable(this.at);
  }

  /** Where the last tag stood. */
  protected at = 0;

  /** Whether the words of the table's cells are wanted. */
  protected abstract wants(table: number): boolean;
  /** Takes a row that has ended: its cells, `null` where it is longer than is kept, and its size. */
  protected abstract row(table: number, cells: readonly Cell[] | null, size: number): void;

  opened(name: string, written: string, at: number): void {
    this.at = at;
    this.#apart(name);
    if (name === "table") {
      this.#open.push({ index: this.met++, row: null, cell: null, rows: 0, reaching: new Map() });
      return;
    }
    const table = this.#open.at(-1);
    if (table === undefined) return;
    if (name === "tr" || name === "thead" || name === "tbody" || name === "tfoot") {
      this.#endRow(table, at);
      if (name === "tr") table.row = { cells: [], from: at, kept: 0 };
      else table.reaching.clear();
    } else if (name === "td" || name === "th") {
      this.#endCell(table);
      table.row ??= { cells: [], from: at, kept: 0 };
      const attributes = attributesOf(written, "html");
      const span = (field: string, most: number): number => {
        const said = Number(attributes.find(([one]) => one === field)?.[1] ?? 1);
        return Number.isInteger(said) && said > 0 ? Math.min(said, most) : 1;
      };
      table.cell = {
        words: [],
        isHeader: name === "th",
        across: span("colspan", ACROSS_MAX),
        down: span("rowspan", DOWN_MAX),
      };
    }
  }

  closed(name: string, at: number): void {
    this.at = at;
    this.#apart(name);
    const table = this.#open.at(-1);
    if (table === undefined) return;
    if (name === "table") this.#endTable(at);
    else if (name === "tr") this.#endRow(table, at);
    else if (name === "thead" || name === "tbody" || name === "tfoot") {
      this.#endRow(table, at);
      // No cell reaches out of its group of rows.
      table.reaching.clear();
    } else if (name === "td" || name === "th") this.#endCell(table);
  }

  text(text: string): void {
    // A table within a cell is part of what that cell says.
    for (let nested = 0; nested < Math.min(this.#open.length, NESTED_MAX); nested++) {
      const { index, row, cell } = this.#open[nested] as Table;
      if (cell === null || row === null || !this.wants(index)) continue;
      row.kept += text.length;
      if (row.kept <= ROW_CHARS_MAX) cell.words.push(text);
    }
  }

  #apart(name: string): void {
    if (APART.has(name)) this.text(" ");
  }

  #endTable(at: number): void {
    const table = this.#open.at(-1);
    if (table !== undefined) this.#endRow(table, at);
    this.#open.pop();
  }

  #endCell(table: Table): void {
    const { row, cell } = table;
    table.cell = null;
    if (row === null || cell === null) return;
    this.#reachInto(table, row.cells);
    const made: Cell = { text: held(cell.words.join("").replace(/\s+/g, " ").trim()), isHeader: cell.isHeader };
    for (let across = 0; across < cell.across; across++) {
      if (across > 0 && !this.#maySpan()) return;
      const one: Cell = across === 0 ? made : { text: null, isHeader: cell.isHeader };
      if (cell.down > 1) table.reaching.set(row.cells.length, { to: table.rows + cell.down - 1, cell: one });
      row.cells.push(one);
    }
  }

  /** Counts one more cell that a span makes, and says whether it is still read. */
  #maySpan(): boolean {
    if (++this.#spanned > SPANNED_MAX + SPANNED_FOR_EACH * this.at) this.isOver = true;
    return !this.isOver;
  }

  /** The cell from above that stands in a column of the row being read. */
  #reached({ reaching, rows }: Table, column: number): Cell | null {
    const above = reaching.get(column);
    if (above === undefined) return null;
    if (above.to >= rows) return above.cell;
    reaching.delete(column);
    return null;
  }

  /** Puts in the cells from above that stand where the row has come to. */
  #reachInto(table: Table, cells: Cell[]): void {
    for (let cell = this.#reached(table, cells.length); cell !== null; cell = this.#reached(table, cells.length)) {
      if (!this.#maySpan()) return;
      cells.push(cell);
    }
  }

  #endRow(table: Table, at: number): void {
    this.#endCell(table);
    const { row } = table;
    table.row = null;
    if (row === null) return;
    // A row may end before the columns that cells from above still reach into.
    let end = row.cells.length;
    for (const [column, { to }] of table.reaching) {
      if (!this.#maySpan()) return;
      if (to >= table.rows) end = Math.max(end, column + 1);
      else table.reaching.delete(column);
    }
    while (row.cells.length < end && this.#maySpan())
      row.cells.push(this.#reached(table, row.cells.length) ?? { text: null, isHeader: false });
    table.rows++;
    if (this.isOver) return;
    const size = at - row.from;
    if (row.cells.length > 0) this.row(table.index, row.kept > ROW_CHARS_MAX ? null : row.cells, size);
  }
}

/** How many characters of the words before a table are looked at. */
const TITLE_KEPT = 1000;
const NOTHING: Pair = { high: 0, low: 0 };
const asText = ({ high, low }: Pair): string => `${high}.${low}`;
/** Words in little room, the same for the same words in any reading. */
const digestOf = (words: string): string => asText(numberOf(words, NOTHING));

/** What the first reading finds of a table: its rows; which of them names its columns, and what those names come to; the
 *  words before it; and what the words of all its rows so far come to. */
type Found = {
  rows: number;
  keyed: number | null;
  headed: number | null;
  headings: string;
  title: string;
  words: Pair;
};

/** Which row names a table's columns: the first that has the key, or else that is all of headings, or else the first. */
const headerOf = ({ keyed, headed }: Found): number => keyed ?? headed ?? 0;

/** The first reading. */
export class TableProbe extends Tables {
  readonly #key: string | null;
  readonly #tables: Found[] = [];
  /** The words being read, since something set them apart from those before; and the last such words since a table
   *  began or ended. */
  #words = "";
  #title = "";

  constructor(key: string | null) {
    super();
    this.#key = key;
  }

  #found(table: number): Found {
    this.#tables[table] ??= { rows: 0, keyed: null, headed: null, headings: "", title: "", words: NOTHING };
    return this.#tables[table];
  }

  override opened(name: string, written: string, at: number): void {
    if (APART.has(name) || name === "caption") this.#endWords();
    if (name === "table") {
      this.#found(this.met).title = this.#title;
      this.#title = "";
    }
    super.opened(name, written, at);
  }

  override closed(name: string, at: number): void {
    if (APART.has(name) || name === "caption") this.#endWords();
    if (name === "caption" && this.met > 0 && this.#title !== "") this.#found(this.met - 1).title = this.#title;
    if (name === "table") this.#title = "";
    super.closed(name, at);
  }

  override text(text: string): void {
    super.text(text);
    // However the text is cut, the words come to the same.
    if (this.#words.length < TITLE_KEPT) this.#words += text.slice(0, TITLE_KEPT - this.#words.length);
  }

  #endWords(): void {
    const words = this.#words.replace(/\s+/g, " ").trim();
    this.#words = "";
    if (words !== "") this.#title = digestOf(words);
  }

  protected wants(): boolean {
    return true;
  }

  protected row(table: number, cells: readonly Cell[] | null, size: number): void {
    const found = this.#found(table);
    // The number of each row is made with that of the rows above it. A row over the bound is told by its size.
    found.words = numberOf(JSON.stringify(cells?.map(({ text }) => text) ?? size), found.words);
    if (found.rows < HEADER_WITHIN && cells !== null) {
      const before = headerOf(found);
      if (this.#key !== null && cells.some(({ text }) => text === this.#key)) found.keyed ??= found.rows;
      if (cells.length > 1 && cells.every(({ isHeader }) => isHeader)) found.headed ??= found.rows;
      if (found.rows === 0 || headerOf(found) !== before)
        found.headings = digestOf(JSON.stringify(cells.map(({ text }) => text ?? "").sort()));
    }
    found.rows++;
  }

  /** The rows of the longest table, among those whose header has the key where any has, and which table that is; `null`
   *  where the page has no table. */
  chosen(): Reading | null {
    for (let table = 0; table < this.met; table++) this.#found(table);
    let best: {
      readonly table: number;
      readonly header: number;
      readonly rows: number;
      readonly keyed: boolean;
    } | null = null;
    for (const [table, found] of this.#tables.entries()) {
      const { rows, keyed } = found;
      const header = headerOf(found);
      const one = { table, header, rows: Math.max(0, rows - header - 1), keyed: keyed !== null };
      if (best === null || (one.keyed === best.keyed ? one.rows > best.rows : one.keyed)) best = one;
    }
    if (best === null) return null;
    const { table, header } = best;
    const tables: readonly TableTold[] = this.#tables.map(({ headings, title, words }) => ({
      headings,
      title,
      words: asText(words),
    }));
    return {
      walk: () => new TableRows(table, header, this.#key),
      stand: { tables, read: tables[table] as TableTold },
    };
  }
}

/** The second reading: the rows below the header of the chosen table. */
class TableRows extends Tables implements Walk {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #table: number;
  readonly #header: number;
  readonly #key: string | null;
  #rows = 0;
  #names: readonly string[] = [];

  constructor(table: number, header: number, key: string | null) {
    super();
    this.#table = table;
    this.#header = header;
    this.#key = key;
  }

  protected wants(table: number): boolean {
    return table === this.#table;
  }

  protected row(table: number, cells: readonly Cell[] | null, size: number): void {
    if (table !== this.#table) return;
    const at = this.#rows++;
    if (at < this.#header) return;
    if (cells === null || size > ROW_CHARS_MAX) this.out.push(rowOver(size));
    else if (at === this.#header) this.#names = cells.map(({ text }) => text ?? "");
    else
      this.out.push(
        rowUnder(
          this.#names,
          cells.map(({ text }) => text),
          this.#key,
        ),
      );
  }
}
