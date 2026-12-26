// The cells of a web page's tables, wherever on the page they stand, each with its words and what stands beside it. Its
// column is told by HTML's own rules: a cell may be over several columns and rows, down to the end of its group of rows;
// a row that shows nothing is a row; and a table within a cell has columns of its own.

import type { CellBeside } from "../contract.ts";
import { Table } from "./beside.ts";
import { asRead } from "./entities.ts";
import type { Piece } from "./reading.ts";
import { codeOf, isIn, namedTexts, runsOn, TOKEN } from "./text.ts";
import { type Element, type Markup, scan } from "./xml.ts";

/** The most columns of a table of which it is told where cells over several rows or columns end. */
const WIDEST = 256;
/** The most columns and rows a cell is over, as browsers take it. */
const MOST = { colspan: 1000, rowspan: 65_534 } as const;

/** A cell: its words, and what stands beside it, once its row was read; and how many columns and rows it is over. */
interface WebCell {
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
  readonly down: Table;
  group: Element | null = null;
  tr: Element | null = null;
  #row: WebCell[] = [];
  /** How many of the rows to come each column is taken in by a cell above. */
  #taken: number[] = [];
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
    const begun: (readonly [from: number, to: number, rows: number])[] = [];
    let column = 0;
    const placed = row.map((cell) => {
      while ((taken[column] ?? 0) > 0) column++;
      const from = column;
      column = from < WIDEST ? Math.min(from + cell.columns, WIDEST) : from + 1;
      if (cell.rows > 1 && from < WIDEST) begun.push([from, column, cell.rows]);
      cell.words = cell.words.replace(/\s+/g, " ").trim();
      return [from, cell] as const;
    });
    for (const [at, left] of taken.entries()) if (left > 0) taken[at] = left - 1;
    for (const [from, to, rows] of begun)
      for (let at = from; at < to; at++) taken[at] = Math.max(taken[at] ?? 0, rows - 1);
    const beside = this.down.next(placed.flatMap(([at, { words }]) => (words === "" ? [] : [[at, words] as const])));
    for (const [at, cell] of placed) cell.beside = beside.get(at) ?? null;
    this.#row = [];
    this.tr = null;
  }
  /** Ends a group of rows, past whose end no cell goes. */
  endGroup(): void {
    this.endRow();
    this.#taken = [];
    this.group = null;
  }
}

/** The cells of a page's tables, or `null` where its markup can't be followed. */
export function webCellsOf(source: string): WebCells | null {
  const markup = scan(source, "html");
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
      last = table.down;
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
      case "td":
      case "th": {
        if (table.tr !== null && table.tr.to <= e.from) table.endRow();
        const cell = {
          words: "",
          beside: null,
          columns: spanOf(markup, e, "colspan"),
          rows: spanOf(markup, e, "rowspan"),
        };
        table.add(cell);
        all.push(cell);
        break;
      }
    }
  };
  const { elements, texts } = markup;
  let [next, before] = [0, -1];
  for (const [i, text] of texts.entries()) {
    for (; (elements[next]?.from ?? Number.POSITIVE_INFINITY) < text.from; next++) enter(elements[next] as Element);
    closeTo(text.from);
    const words = isIn(code, text) ? "" : asRead(source.slice(text.from, text.to));
    if (!/\S/.test(words)) continue;
    last = null;
    const { cell } = top();
    if (cell === null) continue;
    const isOne = before >= 0 && of.get(before) === cell && runsOn(source.slice(texts[before]?.to, text.from));
    cell.words += isOne ? words : ` ${words}`;
    of.set(i, cell);
    before = i;
  }
  for (; next < elements.length; next++) enter(elements[next] as Element);
  for (const table of open.reverse()) table.endRow();
  return { markup, of, all };
}

/** What stands beside each cell of the rows among a page's passages, by the passage's place among them: by the cells that
 *  its texts stand in, and where no reading tells those, by its tabs alone. */
export async function besideInWeb(
  pieces: readonly Piece[],
  cells: WebCells | null,
  yieldNow: (() => unknown) | undefined,
): Promise<ReadonlyMap<number, readonly (CellBeside | null)[]>> {
  const beside = new Map<number, readonly (CellBeside | null)[]>();
  if (!pieces.some(({ kind }) => kind === "table-row")) return beside;
  const named = cells === null ? null : await namedTexts(cells.markup, { pieces }, yieldNow);
  let table: Table | null = null;
  for (const [i, { kind, text }] of pieces.entries()) {
    table = kind === "table-row" ? (table ?? new Table()) : null;
    if (table === null) continue;
    const inRow = text.split("\t");
    const texts = named?.pieces[i]?.text.split("\t") ?? [];
    if (named !== null && cells !== null && texts.length === inRow.length) {
      const cellOf = (one: string) => cells.of.get(Number.parseInt([...one.matchAll(TOKEN)][0]?.[1] ?? "", 36));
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
