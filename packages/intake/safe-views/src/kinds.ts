// What a safe view of a file is made from, told from its structure: pages the scanner draws, a picture drawn again
// here, a sheet's cells or the file's own characters, which need no making; or why it has none.
import type { SafeViewRoute } from "@civicsmith/fleet-file-scanner";
import { detectFormat, readCells, readSheets, readWorkbook } from "@civicsmith/found-formats";
import { decodeText, type RangeSource, type TextKind } from "@civicsmith/found-formats-container";
import { picturePixels } from "@civicsmith/found-images";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Outcome, type Sha256Hex, sha256, startSha256 } from "@civicsmith/kernel-grammar";
import type { NoView, SheetSeen, ViewShown } from "../contract.ts";
import { accept, refuse } from "./outcome.ts";
import { VIEW_LIMITS } from "./values.ts";

export type Shows =
  | { readonly by: "pages"; readonly route: SafeViewRoute }
  | { readonly by: "picture" }
  | { readonly by: "cells"; readonly workbook: boolean }
  | { readonly by: "text"; readonly kind: TextKind }
  | { readonly by: "none"; readonly why: Extract<NoView, "kind_not_shown" | "encrypted"> };

/** A file's bytes read whole, or `null` where they are not the file's own. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
async function wholeOf(source: RangeSource, file: Sha256Hex): Promise<Uint8Array | null> {
  const bytes = source.size === 0 ? new Uint8Array() : ((await source.read(0, source.size)) as Uint8Array);
  return sha256(bytes) === file ? bytes : null;
}

/** Whether the bytes held are the file's, for a file of a kind that has no view; `true` for one larger than a look reads
 *  whole, which is told by its kind alone. */
export const isItself = async (source: RangeSource, file: Sha256Hex): Promise<boolean> =>
  source.size > boundOf("file_safety", "grade_read") || (await wholeOf(source, file)) !== null;

/** The storage did not give the file's bytes. */
export type Unread = "unread";

// canon:hwqetm — A file's kind is decided from its structure, whatever its size and name
export async function showsOf(source: RangeSource, mediaType: string | null): Promise<Outcome<Shows, Unread>> {
  const found = await detectFormat(source, mediaType);
  if (!found.ok)
    return found.code === "source-unreadable" ? refuse("unread") : accept({ by: "none", why: "kind_not_shown" });
  if (found.format === null)
    return accept(found.unread === "email" ? { by: "text", kind: "text" } : { by: "none", why: "kind_not_shown" });
  switch (found.format) {
    case "pdf":
      return accept({ by: "pages", route: "pdf" });
    case "docx":
    case "doc":
    case "pptx":
    case "odt":
    case "odp":
      return accept({ by: "pages", route: "office" });
    case "jpeg":
    case "png":
      return accept({ by: "picture" });
    case "xlsx":
    case "xls":
    case "ods":
      return accept({ by: "cells", workbook: true });
    case "delimited":
      return accept({ by: "cells", workbook: false });
    case "html":
    case "xml":
      return accept({ by: "text", kind: found.format });
    case "text":
    case "json":
      return accept({ by: "text", kind: "text" });
    case "zip":
      return accept({ by: "none", why: "kind_not_shown" });
  }
}

// ---- the characters of a text ----

type Text = Extract<ViewShown, { view: "text" }>;

/** How much of a long text is held at once while it is read. */
const PIECE = 8 * 1_048_576;

/** The first so many bytes of a file, all of which is read, or `null` where they are not the file's own. */
// canon:e7qaa1 — What cannot be established about held bytes is undetermined with its reason, never repaired by guess
async function headOf(source: RangeSource, file: Sha256Hex, length: number): Promise<Uint8Array | null> {
  const head = (await source.read(0, length)) as Uint8Array;
  const hash = startSha256().update(head);
  for (let from = head.length; from < source.size; ) {
    const piece = (await source.read(from, Math.min(PIECE, source.size - from))) as Uint8Array;
    if (piece.length === 0) return null;
    hash.update(piece);
    from += piece.length;
  }
  return hash.digest() === file ? head : null;
}

/** The first of a file's characters. */
export async function textOf(
  source: RangeSource,
  file: Sha256Hex,
  kind: TextKind,
): Promise<Text | Extract<NoView, "file_altered"> | null> {
  const most = VIEW_LIMITS.textCharacters;
  // Four bytes hold any one character of an encoding read here.
  const length = Math.min(source.size, 4 * most);
  const isCut = length < source.size;
  const head = await headOf(source, file, length);
  if (head === null) return "file_altered";
  const decoded = decodeText(isCut ? toWholeCharacter(head) : head, { kind });
  if (!decoded.ok) return null;
  let [end, kept] = [0, 0];
  for (; end < decoded.text.length && kept < most; kept += 1)
    end += (decoded.text.codePointAt(end) ?? 0) > 0xffff ? 2 : 1;
  return { view: "text", text: decoded.text.slice(0, end), more: isCut || end < decoded.text.length };
}

/** Bytes cut back to the end of their last whole character, for a text that goes on past them. */
function toWholeCharacter(bytes: Uint8Array): Uint8Array {
  let last = bytes.length - 1;
  for (let back = 0; back < 3 && last > 0 && ((bytes[last] ?? 0) & 0xc0) === 0x80; back += 1) last -= 1;
  const lead = bytes[last] ?? 0;
  const needs = lead >= 0xf0 ? 4 : lead >= 0xe0 ? 3 : lead >= 0xc0 ? 2 : 1;
  return bytes.length - last < needs ? bytes.subarray(0, last) : bytes;
}

// ---- the cells of a sheet ----

type Cells = Extract<ViewShown, { view: "cells" }>;
/** Where in a workbook to begin. */
export type From = { readonly sheet: string; readonly row: number } | null;

/** The name a delimited file's one sheet has, as its reader names it. */
const ONE_SHEET = "csv";

type Read = Awaited<ReturnType<typeof readCells>>;

/** The rows of a sheet from one on, whole, while there is room for them. A row that alone is more than a view holds is
 *  cut there, and says that it could not be read whole. */
function seen(name: string, read: Read, from: number, room: number): SheetSeen {
  if (!read.ok) return { name, cells: [], nextRow: null, unread: true };
  const cells: { row: number; column: number; text: string }[] = [];
  for (const [at, held] of read.rows.entries()) {
    const row = read.rowNumbers[at] ?? 0;
    if (row < from) continue;
    const found = held.flatMap((text, column) =>
      text === null ? [] : [{ row, column: read.firstColumn + column, text }],
    );
    if (cells.length + found.length > room && (cells.length > 0 || room < VIEW_LIMITS.cells))
      return { name, cells, nextRow: row, unread: false };
    if (found.length > room) {
      const nextRow = read.rowNumbers[at + 1] ?? null;
      return { name, cells: found.slice(0, room), nextRow, unread: true };
    }
    cells.push(...found);
  }
  return { name, cells, nextRow: null, unread: false };
}

/** No sheet of that name is in the file. */
export type SheetAbsent = "sheet_absent";

export async function cellsOf(
  source: RangeSource,
  file: Sha256Hex,
  isWorkbook: boolean,
  from: From,
): Promise<Cells | Extract<NoView, "too_large" | "encrypted" | "file_altered"> | SheetAbsent | null> {
  if (source.size > boundOf("file_safety", "grade_read")) return "too_large";
  const bytes = await wholeOf(source, file);
  if (bytes === null) return "file_altered";
  const most = VIEW_LIMITS.cells;
  if (!isWorkbook) {
    if (from !== null && from.sheet !== ONE_SHEET) return "sheet_absent";
    const read = await readCells(bytes, { whole: "delimited" });
    return { view: "cells", sheets: [seen(ONE_SHEET, read, from?.row ?? 1, most)], sheetsInAll: 1 };
  }
  const book = await readWorkbook(bytes);
  if (!book.ok) {
    if (book.code === "part-unreadable" && book.detail === "member-encrypted") return "encrypted";
    return book.code === "over-limit" ? "too_large" : null;
  }
  const names = book.sheets.map(({ name }) => name);
  if (from !== null && !names.includes(from.sheet)) return "sheet_absent";
  const shown = from === null ? names.slice(0, VIEW_LIMITS.sheets) : [from.sheet];
  const reads = await readSheets(
    bytes,
    shown.map((sheet) => ({ sheet, range: null })),
  );
  const sheets: SheetSeen[] = [];
  let room = most;
  for (const [at, name] of shown.entries()) {
    const read = reads[at];
    if (read === undefined) break;
    const sheet = seen(name, read, from?.row ?? 1, room);
    sheets.push(sheet);
    room -= sheet.cells.length;
  }
  return { view: "cells", sheets, sheetsInAll: names.length };
}

// ---- a picture drawn again ----

/** The longest edge a picture is drawn with. */
const PICTURE_EDGE = 3000;
const PICTURE_BYTES = 50 * 1_048_576;

export type Drawn = {
  readonly bytes: Uint8Array;
  readonly mediaType: string;
  readonly width: number;
  readonly height: number;
};

/** A picture as a new one made from its pixels, so that nothing but them is in it. */
// canon:mmht2j — Safe view
export async function redrawn(
  source: RangeSource,
  file: Sha256Hex,
): Promise<Drawn | Extract<NoView, "too_large" | "file_altered"> | null> {
  if (source.size > PICTURE_BYTES) return "too_large";
  const bytes = await wholeOf(source, file);
  if (bytes === null) return "file_altered";
  const drawn = await picturePixels(bytes, 0, { maxEdge: PICTURE_EDGE });
  if (!drawn.ok) return drawn.code === "image-too-large" ? "too_large" : null;
  if (drawn.bytes.length > boundOf("render", "safe_view_bytes")) return "too_large";
  return { bytes: drawn.bytes, mediaType: drawn.mediaType, width: drawn.width, height: drawn.height };
}
