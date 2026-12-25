// A sheet of a spreadsheet as a register's rows. A workbook can't be read from any place in it, so it is held and read
// whole, which its limit allows.

import { type CellsRefusal, readSheets, readWorkbook, type WorkbookRefusal } from "@civicsmith/found-formats";
import type { FileStretch, RegisterFileAsked, RowStated } from "../contract.ts";
import { KEPT_FILE_MAX } from "./limits.ts";
import type { Feed, Opened } from "./open.ts";
import { Unread } from "./pieces.ts";
import { Sha256 } from "./sha256.ts";
import { headingOf } from "./told.ts";

/** How many rows at a sheet's head are looked at for its headings. */
const HEADINGS_WITHIN = 100;

export async function sheetStretch(asked: RegisterFileAsked, opened: Opened, feed: Feed): Promise<FileStretch> {
  const bytes = await wholeOf(opened, feed);
  const sha = new Sha256();
  sha.update(bytes);
  const form = asked.form?.as === "spreadsheet" ? asked.form : null;
  const sheet = form?.sheet ?? (await firstSheetOf(bytes));
  const [read] = await readSheets(bytes, [{ sheet, range: null }]);
  if (read === undefined || !read.ok) throw unreadBook(read);
  const { rows, rowNumbers, undetermined, firstColumn } = read;
  const at = form === null ? headingsAmong(rows) : rowNumbers.indexOf(form.headingsRow);
  const written = rows[at]?.map((cell) => headingOf(cell ?? "")) ?? [];
  const from = written.findIndex((one) => one !== "");
  if (from < 0) throw new Unread("no_rows");
  const to = written.findLastIndex((one) => one !== "") + 1;
  // A cell that can't be told is no blank one, so its row is not read.
  const untold = new Set(undetermined.map(({ row }) => row));
  const stated: RowStated[] = [];
  for (let one = at + 1; one < rows.length; one++) {
    const cells = rows[one] ?? [];
    const line = rowNumbers[one] ?? 0;
    const isFilled = (cell: string | null): boolean => cell !== null && cell.trim() !== "";
    if (untold.has(line)) stated.push({ line, unread: "cells_differ" });
    else if (cells.some((cell, column) => isFilled(cell) && (column < from || column >= to)))
      stated.push({ line, unread: "cells_differ" });
    else if (cells.some(isFilled))
      stated.push({ line, cells: Array.from({ length: to - from }, (_, column) => cells[from + column] ?? "") });
  }
  if (
    undetermined.some(
      ({ row, column }) => row === rowNumbers[at] && column >= firstColumn + from && column < firstColumn + to,
    )
  )
    throw new Unread("no_rows");
  return {
    told: {
      inside: opened.inside,
      form: { as: "spreadsheet", sheet, headingsRow: rowNumbers[at] ?? 1 },
      headings: written.slice(from, to),
      size: bytes.length,
      closed: false,
    },
    rows: stated,
    bytesRead: bytes.length,
    next: null,
    bytes: bytes.length,
    sha256: sha.digest(),
  };
}

// canon:2nan1z — A CSV is read up to the spreadsheets' limit, and always through the CSV reader's own decode
async function wholeOf({ file, size }: Opened, feed: Feed): Promise<Uint8Array> {
  if (size !== null && size > KEPT_FILE_MAX) throw new Unread("file_too_large", { size, bound: KEPT_FILE_MAX });
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (let chunk = await feed.next(KEPT_FILE_MAX); chunk !== null; chunk = await feed.next(KEPT_FILE_MAX)) {
    chunks.push(chunk);
    length += chunk.length;
    if (length > KEPT_FILE_MAX) throw new Unread("file_too_large", { bound: KEPT_FILE_MAX });
  }
  if (!(await file.finish(Number.POSITIVE_INFINITY))) throw new Unread("file_damaged");
  const whole = new Uint8Array(length);
  let at = 0;
  for (const chunk of chunks) {
    whole.set(chunk, at);
    at += chunk.length;
  }
  return whole;
}

/** The first sheet that is shown. */
async function firstSheetOf(bytes: Uint8Array): Promise<string> {
  const book = await readWorkbook(bytes);
  if (!book.ok) throw unreadBook(book);
  const sheet = book.sheets.find(({ state }) => state === "visible") ?? book.sheets[0];
  if (sheet === undefined) throw new Unread("no_rows");
  return sheet.name;
}

/** The row that names the columns, below any title: the first that fills more than half as many cells as the fullest. */
function headingsAmong(rows: readonly (readonly (string | null)[])[]): number {
  const filled = rows
    .slice(0, HEADINGS_WITHIN)
    .map((cells) => cells.filter((cell) => cell !== null && cell.trim() !== "").length);
  const most = Math.max(0, ...filled);
  return filled.findIndex((one) => one * 2 > most);
}

function unreadBook(refused: CellsRefusal | WorkbookRefusal | undefined): Unread {
  if (refused?.code === "over-limit")
    return new Unread("file_too_large", {
      bound: refused.limit,
      ...(refused.size === null ? {} : { size: refused.size }),
    });
  if (refused?.code === "sheet-absent") return new Unread("sheet_unknown");
  // What is no workbook at all holds no rows; one that can't be read to its end is damaged.
  const isNone = refused?.code === "empty" || refused?.code === "not-a-spreadsheet";
  const isNoFile = refused?.code === "not-a-workbook" && refused.detail === "not-a-zip";
  return new Unread(isNone || isNoFile ? "no_rows" : "file_damaged");
}
