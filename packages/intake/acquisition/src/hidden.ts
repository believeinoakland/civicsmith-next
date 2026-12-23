// What a workbook hides: its hidden sheets, and the rows and columns hidden among others that show.
import { type HiddenPart, readWorkbook } from "@civicsmith/found-formats";
import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import { readForUse } from "@civicsmith/intake-file-safety";
import type { CallContext } from "@civicsmith/kernel-ops";
import type { BesideItem } from "../contract.ts";
import { cellAt, columnName } from "./cells.ts";
import type { DocumentRow, ReadingRow } from "./rows.ts";
import type { AcquisitionState } from "./state.ts";

const BOOKS = new Set(["xlsx", "ods", "xls"]);
/** The largest workbook that is looked into whole beside its reading: a larger one would not leave the reading room. */
// canon:pwc60v — A Worker has a 128 MB memory ceiling
const BOOK_MOST = 20 * 1024 * 1024;

/** The place a hidden part takes on its sheet, as far as the sheet is used; `null` for a sheet whose use is not known. */
function placeOf(part: HiddenPart, facts: DocumentFacts | null): Extent | null {
  const used = facts?.sheets?.get(part.sheet)?.usedRange ?? null;
  const [from = "", to = from] = used?.split(":") ?? [];
  const [a, b] = [cellAt(from), cellAt(to)];
  if (a === null || b === null) return null;
  const range =
    part.what === "sheet"
      ? used
      : part.what === "rows"
        ? `${columnName(a.column)}${part.first}:${columnName(b.column)}${part.last}`
        : `${columnName(part.first)}${a.row}:${columnName(part.last)}${b.row}`;
  return range === null ? null : { kind: "sheet-range", ref: `${part.sheet}!${range}`, sheet: part.sheet, range };
}

/** What a workbook hides, or `null` where the document is none or was not looked into. */
// canon:vkfdk1 — What the envelope adds
export async function hiddenIn(
  state: AcquisitionState,
  ctx: CallContext,
  row: DocumentRow,
  reading: ReadingRow,
  facts: DocumentFacts | null,
): Promise<readonly BesideItem[] | null> {
  if (!BOOKS.has(String(reading.profile?.format.format)) || row.bytes > BOOK_MOST) return null;
  const whole = await readForUse(state.given.safety, ctx, row.document, null, { offset: 0, length: row.bytes });
  const book = whole.ok ? await readWorkbook(whole.value.bytes) : null;
  if (book === null || !book.ok) return null;
  return book.hidden.map((part) => ({
    of: "envelope",
    item: `hidden-${part.what}` as const,
    change: null,
    place: null,
    at: placeOf(part, facts),
    author: null,
    date: null,
    text: null,
  }));
}
