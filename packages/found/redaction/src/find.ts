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
  CellPlace,
  FoundPlace,
  LookedAt,
  Place,
  PlacesFound,
  RedactOptions,
  RedactRefusal,
  Stretch,
} from "../contract.ts";
import { filledOf, standsAt, Table } from "./beside.ts";
import { lettersOf, readRange } from "./cells.ts";
import { unreadPictures } from "./office.ts";
import { findInPdf } from "./pdf/find.ts";
import { type Piece, readWhole } from "./reading.ts";
import { bytesOf, formatOf } from "./redact.ts";
import { HELD_MOST, Refused, Room, unreadable } from "./refusal.ts";
import { type CellIn, readValue, rowsIn, valuesIn } from "./values.ts";
import { besideInWeb, webCellsOf } from "./web.ts";
import { fold } from "./words.ts";
import { expand } from "./xml.ts";

type Look<T extends Stretch> = (text: string, of: LookedAt, beside: CellBeside | null, at: Extent) => readonly T[];
type LookInCells<T extends Stretch> = (...looked: [...Parameters<Look<T>>, cell: CellPlace | null]) => readonly T[];
type Options = Pick<RedactOptions, "declaredType" | "yieldNow">;

const WHOLE: Extent = { kind: "document", ref: "document" };

/** The contract's `findPlaces`. */
export async function findPlaces<T extends Stretch>(
  source: Source,
  look: LookInCells<T>,
  options: Options = {},
): Promise<PlacesFound<T> | RedactRefusal> {
  try {
    const bytes = await bytesOf(source);
    const { format, charset } = await formatOf(bytes, options.declaredType ?? null);
    switch (format) {
      case "pdf":
        return { ok: true, ...(await findInPdf(bytes, (...of) => look(...of, null), options.yieldNow)), hidden: [] };
      case "jpeg":
      case "png":
        return { ok: true, found: [], unread: [{ kind: "pdf-page", ref: "the picture", page: 0 }], hidden: [] };
      default:
        return { ok: true, ...(await findInText(bytes, format, charset, numbering(look), options)) };
    }
  } catch (e) {
    if (e instanceof Refused) return e.refusal;
    return { ok: false, code: "file_unreadable", detail: "failed", place: null, shownAt: [] };
  }
}

/** Tells `look` where each cell stands, its tables numbered as they first come. */
function numbering<T extends Stretch>(look: LookInCells<T>): Look<T> {
  const numbers = new Map<Table, number>();
  return (text, of, beside, at) => {
    const stands = standsAt(beside);
    if (stands === null) return look(text, of, beside, at, null);
    const { table, row, column } = stands;
    const number = numbers.get(table) ?? numbers.size;
    numbers.set(table, number);
    return look(text, of, beside, at, { table: number, row, column });
  };
}

async function findInText<T extends Stretch>(
  bytes: Uint8Array,
  format: DocumentFormat,
  charset: string | null,
  look: Look<T>,
  { yieldNow }: Options,
): Promise<Omit<PlacesFound<T>, "ok">> {
  const room = new Room(HELD_MOST);
  const { pieces, images } = await readWhole(bytes, format, charset, yieldNow, room);
  const found: FoundPlace<T>[] = [];
  const sheets = new Set<string>();
  // Menus, headers and footers of a page are no passage of it, and are shown all the same.
  const page = format === "html" ? decodeText(bytes as ByteInput, { declared: charset, kind: "html" }) : null;
  if (page?.ok === false) throw unreadable("damaged");
  const shown = page?.text.replace(/^\ufeff/, "") ?? "";
  const web = format === "html" ? webCellsOf(shown) : null;
  const told = besideIn(pieces);
  const inWeb = await besideInWeb(pieces, web, yieldNow);
  const values = format === "json" || format === "xml" ? valuesIn(pieces, format) : null;
  const parted = format === "text" ? await rowsIn(pieces, room) : null;
  for (const [i, piece] of pieces.entries()) {
    if (piece.place.kind === "sheet-range" && piece.kind === "sheet-rows") sheets.add(piece.place.sheet);
    else if (piece.kind === "table-row") found.push(...inWebRow(look, piece, inWeb.get(i) ?? []));
    else if (piece.cells.length > 0) found.push(...amongCells(look, piece));
    else if (values !== null) found.push(...amongValues(look, piece, values.get(i) ?? [], format as "json" | "xml"));
    else {
      const rows = parted?.(i) ?? null;
      if (rows !== null) {
        found.push(...amongRows(look, piece, rows));
        continue;
      }
      const beside = told.beside.get(i) ?? inWeb.get(i)?.[0] ?? null;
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
  const hidden = pieces.flatMap((one) => (one.hidden ? [one.place] : []));
  if (format !== "html") return { found, unread: unreadPictures(images, new Set()), hidden };
  const said = new Set(found.map(({ words }) => fold(words).letters));
  const looking = (line: string, beside: CellBeside | null): void => {
    for (const of of look(line, "passage", beside, WHOLE)) {
      const words = line.slice(of.from, of.to);
      if (said.has(fold(words).letters)) continue;
      said.add(fold(words).letters);
      found.push({ of, words, at: WHOLE, places: [] });
    }
  };
  for (const line of linesOf(shown)) looking(line, null);
  for (const { words, beside } of web?.all ?? []) if (words !== "") looking(words, beside);
  return {
    found,
    unread: /<(?:img|svg|canvas|object|embed|picture)\b|data:image\//i.test(shown) ? [WHOLE] : [],
    hidden: [],
  };
}

// One that never ends goes on to the page's end, as browsers have it, and so is sought once.
const HIDDEN = /<!--[\s\S]*?(?:-->|$)|<(script|style|template|noscript)\b[\s\S]*?(?:<\/\1\s*>|$)/gi;
/** Every text a page's markup holds, but for its scripts and styles, a line for each of its blocks. */
const linesOf = (html: string): readonly string[] =>
  html
    .replace(HIDDEN, "\n")
    .replace(/<\/?(?:a|abbr|b|bdi|bdo|em|font|i|mark|small|span|strong|sub|sup|time|u)\b[^>]*>/gi, "")
    .split(/<[^>]*>/)
    .map((one) => expand(one).replace(/\s+/g, " ").trim())
    .filter((one) => one !== "");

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

/** What stands in an element that holds a table among its other words, as a slide does: in what stands outside its
 *  tables, in each cell by itself, and in each row. Two cells beside each other are never read as one text but in their
 *  row, since any two figures would make a number. */
function amongCells<T extends Stretch>(look: Look<T>, piece: Piece): readonly FoundPlace<T>[] {
  const { text, cells, place } = piece;
  const found = new Among<T>(piece);
  const tables = new Map<number, Table>();
  const counts = new Map<number, number>();
  for (const { table } of cells) counts.set(table, (counts.get(table) ?? 0) + 1);
  let outside = 0;
  const looking = (from: number, to: number): void => {
    if (/\S/.test(text.slice(from, to))) found.add(from, look(text.slice(from, to), "passage", null, place));
  };
  for (const row of rowsOf(cells)) {
    const [first] = row as readonly [Cell];
    const table = tables.get(first.table) ?? new Table();
    tables.set(first.table, table);
    const beside = table.next(row.map(({ from, to, column }) => [column - 1, text.slice(from, to)]));
    amongRow(
      found,
      look,
      piece,
      row.map(({ from, to, column }) => ({ from, to, beside: beside.get(column - 1) ?? null })),
    );
    // One cell alone has no other beside it, and is a box around some of the words.
    if ((counts.get(first.table) ?? 0) < 2) continue;
    looking(outside, first.from);
    outside = Math.max(outside, row.at(-1)?.to ?? 0);
  }
  looking(outside, text.length);
  return found.apart();
}
type Cell = Piece["cells"][number];
type InRow = Pick<CellIn, "from" | "to" | "beside">;

/** Whether a stretch reaches into a second of a row's cells. */
const isAcross = ({ from, to }: Stretch, row: readonly InRow[]): boolean =>
  row.filter((one) => one.from < to && one.to > from).length > 1;

/** Adds what stands in each cell of a row by itself, and what stands in several. */
function amongRow<T extends Stretch>(found: Among<T>, look: Look<T>, piece: Piece, row: readonly InRow[]): void {
  const { text, place } = piece;
  for (const { from, to, beside } of row) found.add(from, look(text.slice(from, to), "passage", beside, place));
  const [first] = row;
  if (first === undefined || row.length < 2) return;
  const line = row
    .map(({ from, to }, n) => text.slice(from, to) + "\t".repeat(Math.max(0, (row[n + 1]?.from ?? to) - to)))
    .join("");
  const across = look(line, "row", null, place).filter(({ from, to }) =>
    isAcross({ from: first.from + from, to: first.from + to }, row),
  );
  found.add(first.from, across);
}

/** What stands in a text whose lines are rows: in all of it, tabs being blanks there, as in any other text; and besides
 *  in each cell by itself, and in each row. */
function amongRows<T extends Stretch>(
  look: Look<T>,
  piece: Piece,
  rows: Iterable<readonly InRow[]>,
): readonly FoundPlace<T>[] {
  const found = new Among<T>(piece);
  found.add(0, look(piece.text, "passage", null, piece.place));
  for (const cells of rows) amongRow(found, look, piece, cells);
  return found.apart();
}

/** What stands in a text of data: in all of it, and in each value by itself, whose name is told as its heading, since the
 *  marks between the two part them for whoever looks at the whole. */
function amongValues<T extends Stretch>(
  look: Look<T>,
  piece: Piece,
  values: readonly InRow[],
  format: "json" | "xml",
): readonly FoundPlace<T>[] {
  const { text, place } = piece;
  const found = new Among<T>(piece);
  found.add(0, look(text, "passage", null, place));
  for (const { from, to, beside } of values) {
    const { says, at } = readValue(text.slice(from, to), format);
    const written = look(says, "passage", beside, place);
    if (at === null) found.add(from, written);
    else
      for (const of of written) {
        const stretch = { ...of, from: at[of.from] ?? 0, to: at[of.to] ?? 0 };
        found.add(from, [stretch], says.slice(of.from, of.to));
      }
  }
  return found.apart();
}

/** What was found in one element by looking at the whole of it and at parts, each part where it begins. */
class Among<T extends Stretch> {
  readonly #piece: Piece;
  readonly #found: { readonly of: T; readonly from: number; readonly to: number; readonly says: string | null }[] = [];
  constructor(piece: Piece) {
    this.#piece = piece;
  }
  /** `says` is how they read, where they are written otherwise. */
  add(from: number, all: readonly T[], says: string | null = null): void {
    for (const of of all) this.#found.push({ of, from: from + of.from, to: from + of.to, says });
  }
  /** Each once, in their order: of those within one another the longest. */
  apart(): readonly FoundPlace<T>[] {
    const all = this.#found.sort((a, b) => a.from - b.from || b.to - a.to);
    let reach = -1;
    return all.flatMap(({ of, from, to, says }) => {
      if (to <= reach) return [];
      reach = to;
      const { words, at } = wordsAt(this.#piece, { from, to });
      return [{ of, words: says ?? words, at, places: takingOut(this.#piece, { from, to }) }];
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

/** What stands beside the cells of a text's tables. */
type Told = {
  /** For a paragraph of a cell, by its place among the pieces, what stands beside that cell. */
  readonly beside: ReadonlyMap<number, CellBeside>;
  /** The rows of a word-processing document's tables, each by the last of its paragraphs. */
  readonly rows: ReadonlyMap<number, readonly (RowCell | null)[]>;
};

/** Goes through the tables of a word-processing document. */
function besideIn(pieces: readonly Piece[]): Told {
  const beside = new Map<number, CellBeside>();
  const rows = new Map<number, readonly (RowCell | null)[]>();
  // The paragraphs of each cell of a document, by its table, its row and its column, each from 0.
  const tables: number[][][][] = [];
  for (const [i, { kind, cell }] of pieces.entries()) {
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
          const one = said.get(column);
          if (one !== undefined) beside.set(i, one);
          last = Math.max(last, i);
        }
      rows.set(last, cells);
    }
  }
  return { beside, rows };
}
