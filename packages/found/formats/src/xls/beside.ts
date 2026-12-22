// What a sheet carries beside its cells: the notes on them, the words of its text boxes and its charts, the headers and footers it
// prints with, its links and its tables. All stand after the cells in the sheet's own records, and in a walk apart.

import type { DocumentRefusal } from "../../contract.ts";
import { cellName } from "../address.ts";
import { headerWords, type SheetNote } from "../rows/beside.ts";
import { cellPlace } from "../rows/blocks.ts";
import type { Taken } from "../rows/held.ts";
import { type Book, GRID_COLUMNS, gridRows, malformed, type XlsSheet } from "./book.ts";
import { Chart } from "./chart.ts";
import { Drawing } from "./drawing.ts";
import type { At } from "./formula.ts";
import { linkOf, type SheetLink } from "./hyperlink.ts";
import { ID, joined, Records, u16, u32, walkSubstream } from "./records.ts";
import { Texts, textOver } from "./strings.ts";

/** A picture kept in a sheet's own record, as the older of the two forms keeps one. */
export type OldPicture = { readonly extension: string; readonly bytes: Uint8Array };

export type Beside = {
  readonly notes: readonly SheetNote[];
  /** The words of text boxes, and what the file says of a picture or another drawing, in the drawing's order. */
  readonly shapes: readonly {
    readonly kind: "text-box" | "picture-text";
    readonly text: string;
    readonly at: At | null;
  }[];
  /** The words of each chart, empty for one that shows none and null for one of more than may be kept. */
  readonly charts: readonly (string | null)[];
  readonly headers: readonly { readonly kind: "header" | "footer"; readonly text: string }[];
  readonly links: readonly SheetLink[];
  readonly tables: readonly { readonly name: string; readonly range: string }[];
  /** Shapes that may hold words and that are not opened: those of the older form. */
  readonly unopened: number;
  /** Tables whose name could not be read. */
  readonly unnamed: number;
  /** Records that could not be read as what they are. */
  readonly broken: number;
};

// What an object is, as its record says (MS-XLS 2.5.143).
const NOTE = 0x19;
// The older form's objects that may hold words: a text box, a button, and the controls of a dialog.
const WORDED: ReadonlySet<number> = new Set([2, 3, 6, 7, 9, 11, 12, 13, 14, 15, 19, 20]);

const visible = (text: string): boolean => /\S/.test(text);
const lines = (text: string): string => text.replace(/\r\n?/g, "\n");

/** Walks what stands beside a sheet's cells, each thing kept counted in `taken`. `picture` is given each picture the
 * sheet's records hold themselves. */
export async function besideOf(
  book: Book,
  sheet: XlsSheet,
  taken: Taken,
  picture: (picture: OldPicture) => Promise<void> = async () => {},
  breathe?: () => Promise<void>,
): Promise<Beside | DocumentRefusal> {
  const { texts } = book;
  const { biff8 } = texts;
  const shapes: { kind: "text-box" | "picture-text"; text: string; at: At | null }[] = [];
  const charts: Chart[] = [];
  const chartOf = (n: number): Chart => {
    const chart = charts[n] ?? new Chart(texts);
    charts[n] = chart;
    return chart;
  };
  const headers: { kind: "header" | "footer"; text: string }[] = [];
  const links: SheetLink[] = [];
  const tables: { name: string; range: string }[] = [];
  let unopened = 0;
  let unnamed = 0;
  let broken = 0;
  // A note's words are in an object of the drawing, and its record names the object.
  const words = new Map<number, string>();
  const marks: { row: number; column: number; object: number | null; author: string | null; parts: Uint8Array[] }[] =
    [];
  let anchor: At | null = null;
  // What the drawing says of the shape whose object comes next.
  let said: string | null = null;
  let object: { readonly type: number; readonly id: number; readonly at: At | null } | null = null;
  const drawing = new Drawing({
    anchor(row, column) {
      anchor = row < gridRows(texts) && column < GRID_COLUMNS ? { row, column } : null;
    },
    said(text) {
      said = text;
    },
  });
  const header = (kind: "header" | "footer", told: { readonly text: string | null } | null): void => {
    if (told === null || told.text === null) {
      broken++;
      return;
    }
    const text = headerWords(told.text);
    if (text === "") return;
    taken.keep(text);
    headers.push({ kind, text });
  };

  const records = new Records(book.stream, sheet.from, book.stream.size, book.cipher);
  const walked = await walkSubstream(
    records,
    (r) => {
      const { id, data } = r;
      if (taken.refusal !== null) return false;
      // A sheet that is a chart alone has the chart's records for its own.
      if (sheet.kind === "chart") chartOf(0).record(r);
      switch (id) {
        case ID.header:
        case ID.footer:
          if (data.length > 0)
            header(id === ID.header ? "header" : "footer", biff8 ? texts.long(data, 0) : texts.short(data, 0));
          return undefined;
        case ID.headerFooter: {
          // The other headers of a sheet whose even pages or first page have their own; one with an id is a view's.
          if (data.length < 38 || data.subarray(12, 28).some((x) => x !== 0)) return undefined;
          let at = 38;
          for (const [count, kind] of [
            [30, "header"],
            [32, "footer"],
            [34, "header"],
            [36, "footer"],
          ] as const) {
            if (u16(data, count) === 0) continue;
            const told = texts.long(data, at);
            header(kind, told);
            if (told === null) break;
            at = told.end;
          }
          return undefined;
        }
        case ID.drawing:
        case ID.continue:
          // What is left of a drawing after an object's words may come as records that go on.
          return biff8 ? drawing.push(data).then(() => undefined) : undefined;
        case ID.obj:
          if (biff8) {
            object = { type: u16(data, 4), id: u16(data, 6), at: anchor };
            if (said !== null && object.type !== NOTE && visible(said)) {
              taken.keep(said);
              shapes.push({ kind: "picture-text", text: said, at: anchor });
            }
            said = null;
          } else if (WORDED.has(u16(data, 4))) unopened++;
          return undefined;
        case ID.txO:
          return wordsOf(r).then((text) => {
            if (text === null) broken++;
            else if (object?.type === NOTE) {
              taken.keep(text);
              words.set(object.id, lines(text));
            } else if (visible(text)) {
              taken.keep(text);
              shapes.push({ kind: "text-box", text: lines(text).trimEnd(), at: object?.at ?? null });
            }
            return undefined;
          });
        case ID.note: {
          const row = u16(data, 0);
          if (biff8) {
            const author = texts.long(data, 8);
            marks.push({ row, column: u16(data, 2), object: u16(data, 6), author: author?.text || null, parts: [] });
          } else if (row === 0xffff) marks.at(-1)?.parts.push(data.slice(6));
          else marks.push({ row, column: u16(data, 2), object: null, author: null, parts: [data.slice(6)] });
          taken.keep();
          taken.hold(data.length);
          return undefined;
        }
        case ID.hLink:
          return r.entire().then((b) => {
            const link = linkOf(b);
            if (link === null) broken++;
            else {
              taken.keep(link.target, link.place);
              links.push(link);
            }
            return undefined;
          });
        case ID.feature11:
        case ID.feature12:
          return r.entire().then((b) => {
            const table = tableOf(b);
            if (table === null) unnamed++;
            else if (table !== "other") {
              taken.keep(table.name);
              tables.push(table);
            }
            return undefined;
          });
        case ID.imData:
          return r.entire().then(async (b) => {
            const extension = PICTURE_FORMS[u16(b, 0)];
            if (extension !== undefined) await picture({ extension, bytes: b.subarray(8, 8 + u32(b, 4)) });
            return undefined;
          });
        default:
          return undefined;
      }
    },
    breathe,
    (_, n) => {
      if (records.id === ID.txO) return wordsOf(records).then((text) => void chartOf(n).says(lines(text ?? "")));
      chartOf(n).record(records);
      return undefined;
    },
  );
  if (taken.refusal !== null) return taken.refusal;
  if (walked === null) return malformed(sheet.part);
  if (!walked.ok) return walked;

  const notes: SheetNote[] = [];
  const used = new Set<number>();
  for (const { row, column, object: id, author, parts } of marks) {
    let text = id === null ? texts.bytes(joined(parts)) : words.get(id);
    if (id !== null) used.add(id);
    if (text === null || text === undefined) {
      broken++;
      text = "";
    }
    const onGrid = row < gridRows(texts) && column < GRID_COLUMNS;
    notes.push({
      at: onGrid ? cellPlace(sheet.name, row + 1, column + 1) : null,
      author,
      date: null,
      text: lines(text),
    });
  }
  // Words of a note no record gives a cell are still words the file holds.
  for (const [id, text] of words) if (!used.has(id)) notes.push({ at: null, author: null, date: null, text });
  return { notes, shapes, charts: charts.map((c) => c.all), headers, links, tables, unopened, unnamed, broken };

  /** The words of the object whose record is in hand: they, and then their fonts, are in the records that go on. */
  async function wordsOf(r: Records): Promise<string | null> {
    const count = u16(r.data, 10);
    let fonts = u16(r.data, 12);
    if (count === 0) return "";
    const text = await textOver(await r.continued(), count, () => r.continued());
    while (text !== null && fonts > 0) {
      const passed = await r.continued();
      if (passed === null) break;
      fonts -= passed.length;
    }
    return text;
  }
}

const PICTURE_FORMS: Readonly<Record<number, string>> = { 2: "wmf", 9: "bmp" };

const TABLE_KIND = 5;
const WIDE = new Texts(true, 0);

/** A table's name and range (MS-XLS 2.4.114), `other` for a record of something else, null for one that is not whole. */
function tableOf(b: Uint8Array): { readonly name: string; readonly range: string } | "other" | null {
  if (u16(b, 12) !== TABLE_KIND) return "other";
  const ranges = u16(b, 19);
  const at = 27 + 8 * ranges;
  const name = b.length > at + 66 ? WIDE.long(b, at + 64) : null;
  // A name that is none tells that the record is not in the form read here.
  if (ranges !== 1 || name?.text == null || !/^[\p{L}_\\][\p{L}\p{N}_.\\?]*$/u.test(name.text)) return null;
  const [r1, r2, c1, c2] = [u16(b, 27), u16(b, 29), u16(b, 31), u16(b, 33)];
  return { name: name.text, range: `${cellName(r1 + 1, c1 + 1)}:${cellName(r2 + 1, c2 + 1)}` };
}
