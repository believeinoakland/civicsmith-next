// The cells of a web page's tables, wherever on the page they stand, each with its words and what stands beside it. Its
// column is told by HTML's own rules: a cell may be over several columns and rows, down to the end of its group of rows;
// a row that shows nothing is a row; and a table within a cell has columns of its own.

import type { CellBeside } from "../contract.ts";
import { Table } from "./beside.ts";
import { asRead } from "./entities.ts";
import { codeOf } from "./page.ts";
import type { Piece } from "./reading.ts";
import { HELD_MOST, Room } from "./refusal.ts";
import { isIn, namedTexts, runsOn, TOKEN } from "./text.ts";
import { type Element, type Markup, scan, type Text } from "./xml.ts";

/** The most columns of a table of which it is told where cells over several rows or columns end. */
const WIDEST = 256;
/** The most columns and rows a cell is over, as browsers take it. */
const MOST = { colspan: 1000, rowspan: 65_534 } as const;

/** A cell: its words, and what stands beside it, once its row was read; how many columns and rows it is over; and where
 *  its own markup begins. */
interface WebCell {
  readonly open: number;
  words: string;
  beside: CellBeside | null;
  readonly columns: number;
  readonly rows: number;
}

/** Of a page's cells, those of each text by the text's number in the markup, and all in their order. */
export interface WebCells {
  readonly markup: Markup;
  readonly of: ReadonlyMap<number, WebCell>;
  readonly all: readonly WebCell[];
}

function spanOf(m: Markup, e: Element, name: keyof typeof MOST): number {
  const attribute = e.attrs.find((one) => one.name.toLowerCase() === name);
  const stated = attribute && /^\s*\+?(\d+)/.exec(m.source.slice(attribute.from, attribute.to))?.[1];
  // Over no rows is over all that are left of the group.
  if (name === "rowspan" && Number(stated ?? 1) === 0) return MOST.rowspan;
  return Math.min(Math.max(Number(stated ?? 1), 1), MOST[name]);
}

/** A table that is open where the page is read, or what stands in none. */
class OpenTable {
  /** `null` for what stands in no table. */
  readonly element: Element | null;
  down: Table;
  group: Element | null = null;
  tr: Element | null = null;
  /** Of a list, whether the row in hand has what its names name. */
  isNamed = false;
  #row: WebCell[] = [];
  /** How many of the rows to come each column is taken in by a cell above, and which cell. */
  #taken: number[] = [];
  #above: { readonly at: number; readonly cell: WebCell; left: number }[] = [];
  constructor(element: Element | null, down: Table) {
    this.element = element;
    this.down = down;
  }

  get cell(): WebCell | null {
    return this.#row.at(-1) ?? null;
  }
  add(cell: WebCell): void {
    this.#row.push(cell);
  }

  /** Ends the row in hand, and tells its cells what stands beside them. */
  endRow(): void {
    if (this.tr === null && this.#row.length === 0) return;
    const row = this.#row;
    const taken = this.#taken;
    const above = this.#above.map(({ at, cell }) => [at, cell.words] as const).filter(([, words]) => words !== "");
    this.#above = this.#above.filter((one) => --one.left > 0);
    const begun: (readonly [from: number, to: number, rows: number])[] = [];
    let column = 0;
    const placed = row.map((cell) => {
      while ((taken[column] ?? 0) > 0) column++;
      const from = column;
      column = from < WIDEST ? Math.min(from + cell.columns, WIDEST) : from + 1;
      if (cell.rows > 1 && from < WIDEST) {
        begun.push([from, column, cell.rows]);
        this.#above.push({ at: from, cell, left: cell.rows - 1 });
      }
      cell.words = cell.words.replace(/\s+/g, " ").trim();
      return [from, cell] as const;
    });
    for (const [at, left] of taken.entries()) if (left > 0) taken[at] = left - 1;
    for (const [from, to, rows] of begun)
      for (let at = from; at < to; at++) taken[at] = Math.max(taken[at] ?? 0, rows - 1);
    const beside = this.down.next(
      placed.flatMap(([at, { words, columns }]) =>
        words === "" ? [] : [[at, words, at < WIDEST ? Math.min(columns, WIDEST - at) : 1] as const],
      ),
      above.sort(([a], [b]) => a - b),
    );
    for (const [at, cell] of placed) cell.beside = beside.get(at) ?? null;
    this.#row = [];
    this.tr = null;
    this.isNamed = false;
  }
  /** Ends a group of rows, past whose end no cell goes. */
  endGroup(): void {
    this.endRow();
    this.#taken = [];
    this.#above = [];
    this.group = null;
  }
}

/** How far back from a cell the end of a row is looked for. */
const ENDS_WITHIN = 200;
/** Whether a row that no tag began ends between two of its table's cells, none within a table there. */
const endsBetween = (source: string, before: WebCell | null, { from }: Element): boolean =>
  before !== null &&
  /<\/tr\b(?![\s\S]*<\/table\b)/i.test(source.slice(Math.max(before.open, from - ENDS_WITHIN), from));

/** What a cell weighs in memory beside its words, in bytes about. */
const CELL_WEIGHT = 250;

/** The cells of a page's tables and of its lists of names, or `null` where its markup can't be followed. */
export function webCellsOf(source: string): WebCells | null {
  const room = new Room(HELD_MOST);
  const markup = scan(source, "html", room);
  if (markup === null) return null;
  const code = codeOf(markup);
  const of = new Map<number, WebCell>();
  const all: WebCell[] = [];
  const open: OpenTable[] = [new OpenTable(null, new Table())];
  const top = (): OpenTable => open.at(-1) as OpenTable;
  // The table that ended last, while no words follow it: one right after it goes on under its headings.
  let last: Table | null = null;
  const closeTo = (at: number): void => {
    for (let table = top(); table.element !== null && table.element.to <= at; table = top()) {
      table.endRow();
      last = table.element.local === "dl" ? null : table.down;
      open.pop();
    }
    const { group } = top();
    if (group !== null && group.to <= at) top().endGroup();
  };
  const enter = (e: Element): void => {
    closeTo(e.from);
    const table = top();
    switch (e.local) {
      case "table":
        open.push(new OpenTable(e, last ?? table.down.fork()));
        last = null;
        break;
      case "thead":
      case "tbody":
      case "tfoot":
        table.endGroup();
        table.group = e;
        break;
      case "tr":
        table.endRow();
        table.tr = e;
        break;
      // A list of names and what each names: the names and what follows them are a row, and the next names another.
      case "dl":
        open.push(new OpenTable(e, new Table()));
        last = null;
        break;
      case "dt":
      case "dd":
      case "td":
      case "th": {
        const isListed = e.local === "dt" || e.local === "dd";
        if (isListed !== (table.element?.local === "dl")) break;
        if (e.local === "dt" && table.isNamed) {
          table.endRow();
          table.down = new Table();
        }
        table.isNamed ||= e.local === "dd";
        const isPast = table.tr === null ? endsBetween(source, table.cell, e) : table.tr.to <= e.from;
        if (isPast) table.endRow();
        const cell = {
          open: e.open,
          words: "",
          beside: null,
          columns: spanOf(markup, e, "colspan"),
          rows: spanOf(markup, e, "rowspan"),
        };
        room.take(CELL_WEIGHT);
        table.add(cell);
        all.push(cell);
        break;
      }
    }
  };
  const { elements, texts } = markup;
  let [next, before] = [0, -1];
  for (let i = 0; i < texts.length; i++) {
    const text = texts.at(i) as Text;
    for (; (elements.at(next)?.from ?? Number.POSITIVE_INFINITY) < text.from; next++)
      enter(elements.at(next) as Element);
    closeTo(text.from);
    const words = isIn(code, text) ? "" : asRead(source.slice(text.from, text.to));
    if (!/\S/.test(words)) continue;
    last = null;
    const { cell } = top();
    if (cell === null) continue;
    const isOne = before >= 0 && of.get(before) === cell && runsOn(source.slice(texts.at(before)?.to, text.from));
    cell.words += isOne ? words : ` ${words}`;
    of.set(i, cell);
    before = i;
  }
  for (; next < elements.length; next++) enter(elements.at(next) as Element);
  for (const table of open.reverse()) table.endRow();
  return { markup, of, all };
}

/** What stands beside each cell of the rows among a page's passages, and beside a passage that a list's name names, by the passage's place among them: by the cells that
 *  its texts stand in, and where no reading tells those, by its tabs alone. */
export async function besideInWeb(
  pieces: readonly Piece[],
  cells: WebCells | null,
  yieldNow: (() => unknown) | undefined,
): Promise<ReadonlyMap<number, readonly (CellBeside | null)[]>> {
  const beside = new Map<number, readonly (CellBeside | null)[]>();
  if (!pieces.some(({ kind }) => kind === "table-row") && cells?.all.some((one) => one.beside?.row != null) !== true)
    return beside;
  const named = cells === null ? null : await namedTexts(cells.markup, { pieces }, yieldNow);
  const cellOf = (one: string) => cells?.of.get(Number.parseInt([...one.matchAll(TOKEN)][0]?.[1] ?? "", 36));
  let table: Table | null = null;
  for (const [i, { kind, text }] of pieces.entries()) {
    table = kind === "table-row" ? (table ?? new Table()) : null;
    if (table === null) {
      const one = cellOf(named?.pieces[i]?.text ?? "")?.beside;
      if (one?.row != null) beside.set(i, [one]);
      continue;
    }
    const inRow = text.split("\t");
    const texts = named?.pieces[i]?.text.split("\t") ?? [];
    if (named !== null && cells !== null && texts.length === inRow.length) {
      beside.set(
        i,
        texts.map((one) => cellOf(one)?.beside ?? null),
      );
      continue;
    }
    const said = table.next(inRow.map((cell, at) => [at, cell] as const));
    beside.set(
      i,
      inRow.map((_, at) => said.get(at) ?? null),
    );
  }
  return beside;
}
