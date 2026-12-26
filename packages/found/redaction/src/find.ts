// The contract's `findPlaces`: what a caller looks for, looked for in every text of a file that a reader is shown, each
// thing found with the places that take it out as `redactFile` takes them.

import {
  type CellsExtent,
  type CellsRead,
  type DocumentFormat,
  readCells,
  readSheets,
} from "@civicsmith/found-formats";
import { type ByteInput, decodeText, type Source } from "@civicsmith/found-formats-container";
import type { Extent } from "@civicsmith/found-passages";
import type {
  CellBeside,
  FoundPlace,
  LookedAt,
  Place,
  PlacesFound,
  RedactOptions,
  RedactRefusal,
  Stretch,
} from "../contract.ts";
import { filledOf, Table } from "./beside.ts";
import { lettersOf, readRange } from "./cells.ts";
import { unreadPictures } from "./office.ts";
import { findInPdf } from "./pdf/find.ts";
import { type Piece, readWhole } from "./reading.ts";
import { bytesOf, formatOf } from "./redact.ts";
import { Refused, unreadable } from "./refusal.ts";
import { fold } from "./words.ts";
import { expand } from "./xml.ts";

type Look<T extends Stretch> = (text: string, of: LookedAt, beside: CellBeside | null, at: Extent) => readonly T[];
type Options = Pick<RedactOptions, "declaredType" | "yieldNow">;

const WHOLE: Extent = { kind: "document", ref: "document" };

/** The contract's `findPlaces`. */
export async function findPlaces<T extends Stretch>(
  source: Source,
  look: Look<T>,
  options: Options = {},
): Promise<PlacesFound<T> | RedactRefusal> {
  try {
    const bytes = await bytesOf(source);
    const { format, charset } = await formatOf(bytes, options.declaredType ?? null);
    switch (format) {
      case "pdf":
        return { ok: true, ...(await findInPdf(bytes, look, options.yieldNow)) };
      case "jpeg":
      case "png":
        return { ok: true, found: [], unread: [{ kind: "pdf-page", ref: "the picture", page: 0 }] };
      default:
        return { ok: true, ...(await findInText(bytes, format, charset, look, options)) };
    }
  } catch (e) {
    if (e instanceof Refused) return e.refusal;
    return { ok: false, code: "file_unreadable", detail: "failed", place: null, shownAt: [] };
  }
}

async function findInText<T extends Stretch>(
  bytes: Uint8Array,
  format: DocumentFormat,
  charset: string | null,
  look: Look<T>,
  { yieldNow }: Options,
): Promise<Omit<PlacesFound<T>, "ok">> {
  const { pieces, images } = await readWhole(bytes, format, charset, yieldNow);
  const found: FoundPlace<T>[] = [];
  const sheets = new Set<string>();
  const told = besideIn(pieces);
  for (const [i, piece] of pieces.entries()) {
    if (piece.place.kind === "sheet-range" && piece.kind === "sheet-rows") sheets.add(piece.place.sheet);
    else if (piece.kind === "table-row") found.push(...inWebRow(look, piece, told.beside.get(i) ?? []));
    else if (piece.cells.length > 0) found.push(...amongCells(look, piece));
    else if (format === "json" || format === "xml") found.push(...amongNamed(look, piece, format));
    else {
      const [beside = null] = told.beside.get(i) ?? [];
      found.push(...at(piece, look(piece.text, "passage", beside, piece.place)));
    }
    const row = told.rows.get(i);
    if (row !== undefined) found.push(...inRow(look, row));
  }
  if (format === "delimited")
    found.push(...inRows(look, "csv", await cellsOf(readCells(bytes, { whole: "delimited" }, { charset }))));
  else if (sheets.size > 0) {
    const names = [...sheets];
    const read = await readSheets(
      bytes,
      names.map((sheet): Extract<CellsExtent, { sheet: string }> => ({ sheet, range: null })),
    );
    for (const [i, sheet] of names.entries()) found.push(...inRows(look, sheet, await cellsOf(read[i])));
  }
  if (format !== "html") return { found, unread: unreadPictures(images, new Set()) };
  // Menus, headers and footers of a page are no passage of it, and are shown all the same.
  const page = decodeText(bytes as ByteInput, { declared: charset, kind: "html" });
  if (!page.ok) throw unreadable("damaged");
  const said = new Set(found.map(({ words }) => fold(words).letters));
  const looking = (line: string, beside: CellBeside | null): void => {
    for (const of of look(line, "passage", beside, WHOLE)) {
      const words = line.slice(of.from, of.to);
      if (said.has(fold(words).letters)) continue;
      said.add(fold(words).letters);
      found.push({ of, words, at: WHOLE, places: [] });
    }
  };
  for (const line of linesOf(page.text)) looking(line, null);
  let table = new WebTable();
  for (const { cells, over, isApart } of webRowsOf(page.text)) {
    if (isApart) table = new WebTable();
    const beside = table.next(cells, over);
    for (const [n, cell] of cells.entries()) if (cell !== "") looking(cell, beside[n] ?? null);
  }
  return { found, unread: /<(?:img|svg|canvas|object|embed|picture)\b|data:image\//i.test(page.text) ? [WHOLE] : [] };
}

const HIDDEN = /<!--[\s\S]*?-->|<(script|style|template|noscript)\b[\s\S]*?<\/\1\s*>/gi;
/** A page's markup without its scripts and styles, and without the tags that part no words. */
const shownOf = (html: string): string =>
  html
    .replace(HIDDEN, "\n")
    .replace(/<\/?(?:a|abbr|b|bdi|bdo|em|font|i|mark|small|span|strong|sub|sup|time|u)\b[^>]*>/gi, "");
const textOf = (one: string): string => expand(one).replace(/\s+/g, " ").trim();
/** Every text a page's markup holds, but for its scripts and styles, a line for each of its blocks. */
const linesOf = (html: string): readonly string[] =>
  shownOf(html)
    .split(/<[^>]*>/)
    .map(textOf)
    .filter((one) => one !== "");

/** A row of a table as a page's markup holds it: the words of its cells, those over several columns or rows, and whether
 *  other words stand between it and the row before. */
type WebRow = { readonly cells: string[]; readonly over: Piece["over"][number][]; readonly isApart: boolean };
const spanned = (attributes: string, of: "colspan" | "rowspan"): number =>
  Math.max(1, Number(new RegExp(`${of}\\s*=\\s*["']?\\s*(\\d{1,5})`, "i").exec(attributes)?.[1] ?? 1));
function* webRowsOf(html: string): Generator<WebRow> {
  let row: WebRow | null = null;
  let isApart = false;
  for (const [, tag = "", attributes = "", text = ""] of shownOf(html).matchAll(/<([^\s>]*)([^>]*)>([^<]*)/g)) {
    const name = tag.toLowerCase();
    if (/^\/?(?:tr|table)$/.test(name)) {
      if (row !== null) yield row;
      row = name === "tr" ? { cells: [], over: [], isApart } : null;
      if (row !== null) isApart = false;
    }
    const words = textOf(text);
    if (row === null) isApart ||= words !== "";
    else if (name === "td" || name === "th") {
      const [columns, rows] = [spanned(attributes, "colspan"), spanned(attributes, "rowspan")];
      if (columns > 1 || rows > 1) row.over.push({ cell: row.cells.length, columns, rows });
      row.cells.push(words);
    } else if (words !== "" && row.cells.length > 0) row.cells.push(`${row.cells.pop()} ${words}`.trim());
  }
  if (row !== null) yield row;
}

const wordsAt = ({ text, runs }: Piece, { from, to }: Stretch) => ({
  words: text.slice(from, to),
  at: (runs.find((run) => run.to > from) ?? (runs[0] as (typeof runs)[number])).place,
});

const at = <T extends Stretch>(piece: Piece, found: readonly T[]): FoundPlace<T>[] =>
  found.map((of) => ({ of, ...wordsAt(piece, of), places: takingOut(piece, of) }));

/** The characters of an element, by each run of it they stand in. */
const takingOut = ({ runs }: Piece, { from, to }: Stretch): readonly Place[] =>
  runs.flatMap((run): Place[] =>
    run.from < to && run.to > from
      ? [
          {
            at: "extent",
            extent: run.place,
            chars: [Math.max(from, run.from) - run.from, Math.min(to, run.to) - run.from],
          },
        ]
      : [],
  );

async function cellsOf(
  reading: Promise<CellsRead | { readonly ok: false }> | CellsRead | { readonly ok: false } | undefined,
): Promise<CellsRead> {
  const read = await reading;
  if (read === undefined || !read.ok) throw unreadable("damaged");
  return read;
}

/** A filled cell of a row as it is looked at: its text, and the places it goes by, all of them together. */
type RowCell = { readonly text: string; readonly at: readonly [Extent, ...Extent[]] };

/** What stands in the cells of a sheet, each looked at by itself, and then each row whole, for what stands in several. A
 *  cell goes whole. */
function* inRows<T extends Stretch>(look: Look<T>, sheet: string, read: CellsRead): Generator<FoundPlace<T>> {
  const table = new Table();
  for (const [i, row] of read.rows.entries()) {
    const number = read.rowNumbers[i];
    const beside = table.next(filledOf(row));
    const cells = row.map((text, column): RowCell | null => {
      const cell = `${lettersOf(read.firstColumn + column)}${number}`;
      return text === null ? null : { text, at: [{ kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell }] };
    });
    for (const [column, cell] of cells.entries())
      for (const of of cell === null ? [] : look(cell.text, "passage", beside.get(column) ?? null, cell.at[0])) {
        const [at] = (cell as RowCell).at;
        yield { of, words: (cell as RowCell).text.slice(of.from, of.to), at, places: [{ at: "extent", extent: at }] };
      }
    yield* inRow(look, cells);
  }
}

/** What stands in several cells of a row, which go whole. */
function* inRow<T extends Stretch>(look: Look<T>, row: readonly (RowCell | null)[]): Generator<FoundPlace<T>> {
  const cells: (RowCell & Stretch)[] = [];
  let line = "";
  for (const [column, cell] of row.entries()) {
    if (column > 0) line += "\t";
    if (cell !== null) cells.push({ ...cell, from: line.length, to: line.length + cell.text.length });
    line += cell?.text ?? "";
  }
  const [begun] = cells;
  if (begun === undefined || cells.length < 2) return;
  for (const of of look(line, "row", null, begun.at[0])) {
    const within = cells.filter((cell) => cell.from < of.to && cell.to > of.from);
    const [first] = within;
    if (first === undefined || within.length < 2) continue;
    const places = within.flatMap(({ at }) => at.map((extent): Place => ({ at: "extent", extent })));
    yield { of, words: line.slice(of.from, of.to).replaceAll("\t", " "), at: first.at[0], places };
  }
}

/** What stands in a row of a web page's table, which is one passage: each cell by itself, then what stands in several,
 *  each by its characters. */
function* inWebRow<T extends Stretch>(
  look: Look<T>,
  piece: Piece,
  beside: readonly (CellBeside | null)[],
): Generator<FoundPlace<T>> {
  let from = 0;
  for (const [column, text] of piece.text.split("\t").entries()) {
    for (const of of text === "" ? [] : look(text, "passage", beside[column] ?? null, piece.place)) {
      const stretch = { from: from + of.from, to: from + of.to };
      yield { of, ...wordsAt(piece, stretch), places: takingOut(piece, stretch) };
    }
    from += text.length + 1;
  }
  if (beside.length < 2) return;
  for (const of of look(piece.text, "row", null, piece.place)) {
    const { words, at } = wordsAt(piece, of);
    if (words.trim().includes("\t")) yield { of, words: words.replaceAll("\t", " "), at, places: takingOut(piece, of) };
  }
}

/** What stands in an element that holds a table among its other words, as a slide does: in its whole text, in each cell
 *  by itself, and in each row. What several of these find is given once, the longest of those that hold each other. */
function amongCells<T extends Stretch>(look: Look<T>, piece: Piece): readonly FoundPlace<T>[] {
  const { text, cells, place } = piece;
  const found = new Among(piece, look(text, "passage", null, place));
  const tables = new Map<number, Table>();
  for (const row of rowsOf(cells)) {
    const [first] = row as readonly [Cell];
    const table = tables.get(first.table) ?? new Table();
    tables.set(first.table, table);
    const beside = table.next(row.map(({ from, to, column }) => [column - 1, text.slice(from, to)]));
    for (const { from, to, column } of row)
      found.add(from, look(text.slice(from, to), "passage", beside.get(column - 1) ?? null, place));
    if (row.length < 2) continue;
    const line = row
      .map(({ from, to }, n) => text.slice(from, to) + "\t".repeat((row[n + 1]?.from ?? to) - to))
      .join("");
    const isAcross = ({ from, to }: T): boolean =>
      row.filter((one) => one.from < first.from + to && one.to > first.from + from).length > 1;
    found.add(first.from, look(line, "row", null, place).filter(isAcross));
  }
  return found.apart();
}
type Cell = Piece["cells"][number];

/** A value with its name before it: as JSON writes a member, of one value or a list of them; and as XML writes an element
 *  of words alone, and an attribute. */
const NAMED = {
  json: [/"(?<name>(?:[^"\\]|\\.){1,120})"\s*:\s*(?<says>"(?:[^"\\]|\\.)*"|[\d.+-]+|\[[^[\]{}]*\])/dg],
  xml: [
    /<(?<name>[^\s<>/=!?"']+)[^<>]*>(?<says>[^<>]+)(?=<\/)/dg,
    /(?<=\s)(?<name>[^\s<>/="']+)\s*=\s*(?<says>"[^"<>]*"|'[^'<>]*')/dg,
  ],
} as const;
/** Each value in what a name says, without its quotation marks. */
const VALUES = { json: /"((?:[^"\\]|\\.)*)"|[\d.+-]+/dg, xml: /[^"']+/dg } as const;
/** What stands in a text of data: in all of it, and in each value by itself, whose name is told as its heading, since the
 *  marks between the two part them for whoever looks at the whole. */
function amongNamed<T extends Stretch>(look: Look<T>, piece: Piece, format: "json" | "xml"): readonly FoundPlace<T>[] {
  const { text, place } = piece;
  const found = new Among(piece, look(text, "passage", null, place));
  for (const pattern of NAMED[format])
    for (const { groups, indices } of text.matchAll(pattern)) {
      const beside = { column: [groups?.name ?? ""], row: null, before: "", after: "" };
      const says = groups?.says ?? "";
      const begins = indices?.groups?.says?.[0] ?? 0;
      for (const { indices: at } of says.matchAll(VALUES[format])) {
        const [from, to] = (format === "json" ? at?.[1] : undefined) ?? at?.[0] ?? [0, 0];
        if (from < to) found.add(begins + from, look(says.slice(from, to), "passage", beside, place));
      }
    }
  return found.apart();
}

/** What was found in one element by looking at the whole of it and at parts, each part where it begins. */
class Among<T extends Stretch> {
  readonly #piece: Piece;
  readonly #found: { readonly of: T; readonly from: number; readonly to: number }[] = [];
  constructor(piece: Piece, whole: readonly T[]) {
    this.#piece = piece;
    this.add(0, whole);
  }
  add(from: number, all: readonly T[]): void {
    for (const of of all) this.#found.push({ of, from: from + of.from, to: from + of.to });
  }
  /** Each once, in their order: of those within one another the longest. */
  apart(): readonly FoundPlace<T>[] {
    const all = this.#found.sort((a, b) => a.from - b.from || b.to - a.to);
    let reach = -1;
    return all.flatMap(({ of, from, to }) => {
      if (to <= reach) return [];
      reach = to;
      return [{ of, ...wordsAt(this.#piece, { from, to }), places: takingOut(this.#piece, { from, to }) }];
    });
  }
}

/** The rows of the tables an element holds, each its cells; one that a seam divides is one. */
function rowsOf(cells: readonly Cell[]): readonly (readonly Cell[])[] {
  const rows: Cell[][] = [];
  for (const cell of cells) {
    const row = rows.at(-1);
    const last = row?.at(-1);
    if (row === undefined || last?.table !== cell.table || last.row !== cell.row) rows.push([cell]);
    else if (last.column === cell.column) row[row.length - 1] = { ...last, to: cell.to };
    else row.push(cell);
  }
  return rows;
}

/** The most columns of a web page's table of which it is told where cells over several rows or columns end. */
const WIDEST = 256;

/** Goes down a web page's table, each of whose cells may be over several columns and rows, and answers for each cell of a
 *  row what stands beside it. */
class WebTable {
  readonly #table = new Table();
  /** How many of the rows to come each column is taken in by a cell above. */
  readonly #taken: number[] = [];

  next(cells: readonly string[], over: Piece["over"]): readonly (CellBeside | null)[] {
    const spans = new Map(over.map((one) => [one.cell, one]));
    const begun: (readonly [from: number, to: number, rows: number])[] = [];
    let column = 0;
    const columns = cells.map((_, n) => {
      while ((this.#taken[column] ?? 0) > 0) column++;
      const from = column;
      const { columns = 1, rows = 1 } = spans.get(n) ?? {};
      column = from < WIDEST ? Math.min(from + columns, WIDEST) : from + 1;
      if (rows > 1 && from < WIDEST) begun.push([from, column, rows]);
      return from;
    });
    for (const [at, left] of this.#taken.entries()) if (left > 0) this.#taken[at] = left - 1;
    for (const [from, to, rows] of begun) for (let at = from; at < to; at++) this.#taken[at] = rows - 1;
    const filled = cells.flatMap((cell, n) => (/\S/.test(cell) ? [[columns[n] as number, cell] as const] : []));
    const beside = this.#table.next(filled);
    return columns.map((at) => beside.get(at) ?? null);
  }
}

/** What stands beside the cells of a text's tables. */
type Told = {
  /** For a paragraph of a cell, by its place among the pieces, what stands beside that cell; for a web page's row, what
   *  stands beside each of its cells. */
  readonly beside: ReadonlyMap<number, readonly (CellBeside | null)[]>;
  /** The rows of a word-processing document's tables, each by the last of its paragraphs. */
  readonly rows: ReadonlyMap<number, readonly (RowCell | null)[]>;
};

/** Goes through the tables of a document, or of a web page, where rows that follow each other are read as one table. */
function besideIn(pieces: readonly Piece[]): Told {
  const beside = new Map<number, readonly (CellBeside | null)[]>();
  const rows = new Map<number, readonly (RowCell | null)[]>();
  // The paragraphs of each cell of a document, by its table, its row and its column, each from 0.
  const tables: number[][][][] = [];
  let web: WebTable | null = null;
  for (const [i, { kind, text, cell, over }] of pieces.entries()) {
    web = kind === "table-row" ? (web ?? new WebTable()) : null;
    if (web !== null) beside.set(i, web.next(text.split("\t"), over));
    if (kind !== "table-cell" || cell?.cell === undefined) continue;
    const { left, top } = readRange({ kind: "sheet-cell", ref: cell.ref, sheet: "", cell: cell.cell }, 0);
    tables[cell.table] ??= [];
    const row = ((tables[cell.table] as number[][][])[top - 1] ??= []);
    (row[left - 1] ??= []).push(i);
  }
  for (const table of tables.filter(Array.isArray)) {
    const down = new Table();
    for (const row of table.filter(Array.isArray)) {
      const cells = Array.from(row, (held: readonly number[] | undefined): RowCell | null => {
        const paragraphs = (held ?? []).flatMap((i) => pieces[i] ?? []);
        const [first, ...rest] = paragraphs.flatMap(({ runs }) => runs.map(({ place }) => place));
        return first === undefined
          ? null
          : { text: paragraphs.map(({ text }) => text).join(" "), at: [first, ...rest] };
      });
      const said = down.next(filledOf(cells.map((one) => one?.text)));
      let last = 0;
      for (const [column, held] of row.entries())
        for (const i of held ?? []) {
          beside.set(i, [said.get(column) ?? null]);
          last = Math.max(last, i);
        }
      rows.set(last, cells);
    }
  }
  return { beside, rows };
}
