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
import { Table } from "./beside.ts";
import { lettersOf, readRange } from "./cells.ts";
import { unreadPictures } from "./office.ts";
import { findInPdf } from "./pdf/find.ts";
import { type Piece, readWhole } from "./reading.ts";
import { bytesOf, formatOf } from "./redact.ts";
import { Refused, unreadable } from "./refusal.ts";
import { fold } from "./words.ts";
import { expand } from "./xml.ts";

type Look<T extends Stretch> = (text: string, of: LookedAt, beside: CellBeside | null) => readonly T[];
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
    else {
      const [beside = null] = told.beside.get(i) ?? [];
      for (const of of look(piece.text, "passage", beside))
        found.push({ of, ...wordsAt(piece, of), places: takingOut(piece, of) });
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
  for (const line of linesOf(page.text))
    for (const of of look(line, "passage", null)) {
      const words = line.slice(of.from, of.to);
      if (said.has(fold(words).letters)) continue;
      said.add(fold(words).letters);
      found.push({ of, words, at: WHOLE, places: [] });
    }
  return { found, unread: /<(?:img|svg|canvas|object|embed|picture)\b|data:image\//i.test(page.text) ? [WHOLE] : [] };
}

const HIDDEN = /<!--[\s\S]*?-->|<(script|style|template|noscript)\b[\s\S]*?<\/\1\s*>/gi;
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
    const beside = table.next(row);
    const cells = row.map((text, column): RowCell | null => {
      const cell = `${lettersOf(read.firstColumn + column)}${number}`;
      return text === null ? null : { text, at: [{ kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell }] };
    });
    for (const [column, cell] of cells.entries())
      for (const of of cell === null ? [] : look(cell.text, "passage", beside[column] ?? null)) {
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
  if (cells.length < 2) return;
  for (const of of look(line, "row", null)) {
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
  beside: readonly CellBeside[],
): Generator<FoundPlace<T>> {
  let from = 0;
  for (const [column, text] of piece.text.split("\t").entries()) {
    for (const of of text === "" ? [] : look(text, "passage", beside[column] ?? null)) {
      const stretch = { from: from + of.from, to: from + of.to };
      yield { of, ...wordsAt(piece, stretch), places: takingOut(piece, stretch) };
    }
    from += text.length + 1;
  }
  if (beside.length < 2) return;
  for (const of of look(piece.text, "row", null)) {
    const { words, at } = wordsAt(piece, of);
    if (words.trim().includes("\t")) yield { of, words: words.replaceAll("\t", " "), at, places: takingOut(piece, of) };
  }
}

/** What stands beside the cells of a text's tables. */
type Told = {
  /** For a paragraph of a cell, by its place among the pieces, what stands beside that cell; for a web page's row, what
   *  stands beside each of its cells. */
  readonly beside: ReadonlyMap<number, readonly CellBeside[]>;
  /** The rows of a word-processing document's tables, each by the last of its paragraphs. */
  readonly rows: ReadonlyMap<number, readonly (RowCell | null)[]>;
};

/** Goes through the tables of a document, or of a web page, where rows that follow each other are read as one table. */
function besideIn(pieces: readonly Piece[]): Told {
  const beside = new Map<number, readonly CellBeside[]>();
  const rows = new Map<number, readonly (RowCell | null)[]>();
  // The paragraphs of each cell of a document, by its table, its row and its column, each from 0.
  const tables: number[][][][] = [];
  let web: Table | null = null;
  for (const [i, { kind, text, cell }] of pieces.entries()) {
    web = kind === "table-row" ? (web ?? new Table()) : null;
    if (web !== null) beside.set(i, web.next(text.split("\t")));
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
      const said = down.next(cells.map((one) => one?.text));
      let last = 0;
      for (const [column, held] of row.entries())
        for (const i of held ?? []) {
          beside.set(i, said.slice(column, column + 1));
          last = Math.max(last, i);
        }
      rows.set(last, cells);
    }
  }
  return { beside, rows };
}
