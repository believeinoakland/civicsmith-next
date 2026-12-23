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
import type { FoundPlace, LookedAt, Place, PlacesFound, RedactOptions, RedactRefusal, Stretch } from "../contract.ts";
import { lettersOf } from "./cells.ts";
import { unreadPictures } from "./office.ts";
import { findInPdf } from "./pdf/find.ts";
import { type Piece, readWhole } from "./reading.ts";
import { bytesOf, formatOf } from "./redact.ts";
import { Refused, unreadable } from "./refusal.ts";
import { fold } from "./words.ts";
import { expand } from "./xml.ts";

type Look<T extends Stretch> = (text: string, of: LookedAt) => readonly T[];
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
  const { pieces, structure } = await readWhole(bytes, format, charset, yieldNow);
  const found: FoundPlace<T>[] = [];
  const sheets = new Set<string>();
  for (const piece of pieces) {
    if (piece.place.kind === "sheet-range" && piece.kind === "sheet-rows") sheets.add(piece.place.sheet);
    else
      for (const of of look(piece.text, "passage"))
        found.push({ of, ...wordsAt(piece, of), places: takingOut(piece, of) });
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
  if (format !== "html") return { found, unread: unreadPictures({ pieces, structure }, new Set()) };
  // Menus, headers and footers of a page are no passage of it, and are shown all the same.
  const page = decodeText(bytes as ByteInput, { declared: charset, kind: "html" });
  if (!page.ok) throw unreadable("damaged");
  const said = new Set(found.map(({ words }) => fold(words).letters));
  for (const line of linesOf(page.text))
    for (const of of look(line, "passage")) {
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

/** What stands in the cells of a sheet, each looked at by itself, and then each row whole, for what stands in several. A
 *  cell goes whole. */
function* inRows<T extends Stretch>(look: Look<T>, sheet: string, read: CellsRead): Generator<FoundPlace<T>> {
  for (const [i, row] of read.rows.entries()) {
    const number = read.rowNumbers[i];
    const cells: { readonly from: number; readonly to: number; readonly extent: Extent; readonly text: string }[] = [];
    let line = "";
    row.forEach((text, column) => {
      const cell = `${lettersOf(read.firstColumn + column)}${number}`;
      if (column > 0) line += "\t";
      const from = line.length;
      line += text ?? "";
      if (text !== null)
        cells.push({
          from,
          to: line.length,
          text,
          extent: { kind: "sheet-cell", ref: `${sheet}!${cell}`, sheet, cell },
        });
    });
    for (const { text, extent } of cells)
      for (const of of look(text, "passage"))
        yield { of, words: text.slice(of.from, of.to), at: extent, places: [{ at: "extent", extent }] };
    if (cells.length < 2) continue;
    for (const of of look(line, "row")) {
      const within = cells.filter((cell) => cell.from < of.to && cell.to > of.from);
      if (within.length < 2) continue;
      const [first] = within;
      if (first === undefined) continue;
      const places = within.map(({ extent }): Place => ({ at: "extent", extent }));
      yield { of, words: line.slice(of.from, of.to).replaceAll("\t", " "), at: first.extent, places };
    }
  }
}
