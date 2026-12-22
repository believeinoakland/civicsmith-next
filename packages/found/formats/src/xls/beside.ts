// What a sheet carries beside its cells: the notes on them, the words of its text boxes and its charts, the headers and footers it
// prints with, its links and its tables. All stand after the cells in the sheet's own records, and in a walk apart.

import type { DocumentRefusal } from "../../contract.ts";
import { cellName } from "../address.ts";
import { Gathered } from "../office/parts.ts";
import { headerPictured, headerWords, type SheetNote } from "../rows/beside.ts";
import { cellPlace } from "../rows/blocks.ts";
import type { Taken } from "../rows/held.ts";
import { type Book, GRID_COLUMNS, gridRows, malformed, recordsOf, type XlsSheet } from "./book.ts";
import { Chart } from "./chart.ts";
import { Drawing, type PictureTaker } from "./drawing.ts";
import type { At } from "./formula.ts";
import { linkOf, type SheetLink } from "./hyperlink.ts";
import { Links, type Outside } from "./links.ts";
import { ID, joined, KEPT, type Records, u16, u32, walkSubstream } from "./records.ts";
import { Texts, textOver } from "./strings.ts";

/** The links out of a sheet's cells and its formulas. */
export type SheetLinks = {
  readonly links: readonly SheetLink[];
  /** Links whose record could not be read. */
  readonly linksLost: number;
  /** What the sheet's own list of links leads to, which the older of the two forms has. */
  readonly outside: Outside;
};

/** Where something is drawn: the cell its corner stands in, null for none, and whether the file hides it. */
type Drawn = { readonly at: At | null; readonly hidden: boolean };

export type Beside = SheetLinks & {
  readonly notes: readonly SheetNote[];
  /** The words of text boxes, and what the file says of a picture or another drawing, in the drawing's order. */
  readonly shapes: readonly {
    readonly kind: "text-box" | "picture-text";
    readonly text: string;
    readonly at: At | null;
    readonly hidden: boolean;
  }[];
  /** The words of each chart that shows any, null for one of more than may be kept, and where it is drawn. */
  readonly charts: readonly ({ readonly text: string | null } & Drawn)[];
  /** Where each picture is drawn. The likeness of an object the file holds is none: the object is stated. */
  readonly pictures: readonly (At | null)[];
  readonly headers: readonly { readonly kind: "header" | "footer"; readonly text: string }[];
  /** How many pictures stand at no cell: those its headers and footers show, and the one behind its cells. */
  readonly aroundPictured: number;
  readonly tables: readonly { readonly name: string; readonly range: string }[];
  /** Shapes that may hold words and that are not opened: those of the older form. */
  readonly unopened: number;
  /** Tables whose name could not be read. */
  readonly unnamed: number;
  /** Other records that could not be read as what they are, and notes whose words cannot be told. */
  readonly broken: number;
};

// What an object is, as its record says (MS-XLS 2.5.143).
const NOTE = 0x19;
const CHART = 5;
const PICTURE = 8;
// The older form's objects that may hold words: a text box, a button, and the controls of a dialog.
const WORDED: ReadonlySet<number> = new Set([2, 3, 6, 7, 9, 11, 12, 13, 14, 15, 19, 20]);

// The records whose drawing goes on after them.
const DRAWN: ReadonlySet<number> = new Set([ID.drawing, ID.obj, ID.txO]);

const visible = (text: string): boolean => /\S/.test(text);
const lines = (text: string): string => text.replace(/\r\n?/g, "\n");

// The parts an object's record is made of after what it is, each a number, a length and its bytes: a picture's flags, and
// the formula it is drawn by (MS-XLS 2.5.151, 2.5.150). A formula that begins with a table's token is of an object the
// file holds; one of a control is a control's.
const FLAGS_PART = 0x08;
const FORMULA_PART = 0x09;
const CONTROL = 0x10;
const TABLE_TOKEN = 0x02;

/** Whether a picture's record is of the likeness of another program's object the file holds. */
function isLikeness(object: Uint8Array): boolean {
  let control = false;
  for (let at = 0; at + 4 <= object.length; at += 4 + u16(object, at + 2)) {
    const part = u16(object, at);
    if (part === FLAGS_PART) control = (u16(object, at + 4) & CONTROL) !== 0;
    else if (part === FORMULA_PART) return !control && u16(object, at + 6) > 0 && object[at + 12] === TABLE_TOKEN;
  }
  return false;
}

/** Gathers a sheet's links from its records, each counted in `taken`. */
class LinkRecords {
  private readonly taken: Taken;
  private readonly links: SheetLink[] = [];
  private lost = 0;
  private readonly own: Links;
  constructor(texts: Texts, taken: Taken) {
    this.taken = taken;
    // What a sheet's list says of the workbook's own sheets and names is asked by its formulas alone.
    const none = (): [] => [];
    this.own = new Links(texts, none, none, taken);
  }
  record(r: Records): undefined | Promise<undefined> {
    const { biff8 } = this.own.texts;
    if (r.id === ID.hLink)
      return r.entire().then((b) => {
        const link = linkOf(b);
        if (link === null) this.lost++;
        else {
          this.taken.keep(link.target, link.place);
          this.links.push(link);
        }
        return undefined;
      });
    if (r.id === ID.externSheet && !biff8) this.own.externSheet(r.data);
    else if (r.id === ID.crn && !biff8) this.own.copy();
    return undefined;
  }
  get all(): SheetLinks {
    return { links: this.links, linksLost: this.lost, outside: this.own.outside };
  }
}

/** Walks a sheet for its links alone. */
export async function linksOf(book: Book, sheet: XlsSheet, taken: Taken): Promise<SheetLinks | DocumentRefusal> {
  const linked = new LinkRecords(book.texts, taken);
  const walked = await walkSubstream(recordsOf(book, sheet), (r) =>
    taken.refusal === null ? linked.record(r) : false,
  );
  if (taken.refusal !== null) return taken.refusal;
  if (walked === null) return malformed(sheet.part);
  return walked.ok ? linked.all : walked;
}

/** Walks what stands beside a sheet's cells, each thing kept counted in `taken`. `picture` takes each picture the
 * sheet's records hold themselves, as the older of the two forms keeps one. */
export async function besideOf(
  book: Book,
  sheet: XlsSheet,
  taken: Taken,
  picture: ((extension: string) => PictureTaker) | null = null,
  breathe?: () => Promise<void>,
): Promise<Beside | DocumentRefusal> {
  const { texts } = book;
  const { biff8 } = texts;
  const shapes: { kind: "text-box" | "picture-text"; text: string; at: At | null; hidden: boolean }[] = [];
  const charts: ({ text: string | null } & Drawn)[] = [];
  const together = new Gathered();
  const endChart = (chart: Chart, on: Drawn): void => {
    broken += chart.broken;
    const text = chart.words(together);
    if (text === "") return;
    taken.keep(text);
    charts.push({ text, ...on });
  };
  // A sheet that is a chart alone has the chart's records for its own. Of the charts in a sheet one's records follow
  // another's, so what one gathers is let go before the next begins, and a file of many holds one.
  const plot = sheet.kind === "chart" ? new Chart(texts) : null;
  const nowhere: Drawn = { at: null, hidden: false };
  const drawn: { number: number; chart: Chart | null; on: Drawn } = { number: -1, chart: null, on: nowhere };
  const chartOf = (number: number): Chart => {
    if (drawn.chart !== null && drawn.number === number) return drawn.chart;
    if (drawn.chart !== null) endChart(drawn.chart, drawn.on);
    drawn.number = number;
    // A chart's records follow those of the object that draws it.
    drawn.on = object?.type === CHART ? { at: object.at, hidden: object.hidden } : nowhere;
    drawn.chart = new Chart(texts);
    return drawn.chart;
  };
  const pictures: (At | null)[] = [];
  const headers: { kind: "header" | "footer"; text: string }[] = [];
  let aroundPictured = 0;
  const linked = new LinkRecords(texts, taken);
  const tables: { name: string; range: string }[] = [];
  let unopened = 0;
  let unnamed = 0;
  let broken = 0;
  // A note's words are in an object of the drawing, and its record names the object by its number.
  const words = new Map<number, string[]>();
  const marks: { row: number; column: number; object: number | null; author: string | null; parts: Uint8Array[] }[] =
    [];
  let anchor: At | null = null;
  const onGrid = (row: number, column: number): At | null =>
    row < gridRows(texts) && column < GRID_COLUMNS ? { row, column } : null;
  // What the drawing says of the shape whose object comes next.
  let said: string | null = null;
  // Whether that shape is hidden.
  let gone = false;
  // The last record that is not one going on: what goes on after another than a drawing's is none of the drawing.
  let before = 0;
  let object: ({ readonly type: number; readonly id: number } & Drawn) | null = null;
  const drawing = new Drawing({
    anchor(row, column) {
      anchor = onGrid(row, column);
    },
    said(text) {
      if (text === null) broken++;
      else said = text;
    },
    hides(hidden) {
      gone = hidden;
    },
  });
  const header = (kind: "header" | "footer", told: { readonly text: string | null } | null): void => {
    if (told === null || told.text === null) {
      broken++;
      return;
    }
    if (headerPictured(told.text)) aroundPictured++;
    const text = headerWords(told.text);
    if (text === "") return;
    taken.keep(text);
    headers.push({ kind, text });
  };

  const records = recordsOf(book, sheet);
  const walked = await walkSubstream(
    records,
    (r) => {
      const { id, data } = r;
      if (taken.refusal !== null) return false;
      plot?.record(r);
      if (id !== ID.continue) before = id;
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
          // What is left of a drawing after an object or its words may come as records that go on.
          return biff8 && DRAWN.has(before) ? drawing.push(data).then(() => undefined) : undefined;
        case ID.obj:
          if (u16(data, 4) === PICTURE && !(biff8 && isLikeness(data))) {
            taken.keep();
            // The older form's record holds its own anchor: the column and the row its corner stands in, and how far.
            pictures.push(biff8 ? anchor : data.length < 16 ? null : onGrid(u16(data, 14), u16(data, 10)));
          }
          if (biff8) {
            object = { type: u16(data, 4), id: u16(data, 6), at: anchor, hidden: gone };
            if (said !== null && object.type !== NOTE && visible(said)) {
              taken.keep(said);
              shapes.push({ kind: "picture-text", text: said, at: anchor, hidden: gone });
            }
            said = null;
          } else if (WORDED.has(u16(data, 4))) unopened++;
          return undefined;
        case ID.txO:
          return wordsOf(r).then((text) => {
            if (text === null) broken++;
            else if (object?.type === NOTE) {
              taken.keep(text);
              words.set(object.id, [...(words.get(object.id) ?? []), lines(text)]);
            } else if (visible(text)) {
              taken.keep(text);
              const { at, hidden } = object ?? nowhere;
              shapes.push({ kind: "text-box", text: lines(text).trimEnd(), at, hidden });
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
          taken.hold(KEPT + data.length);
          return undefined;
        }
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
        case ID.bkHim:
          // The picture behind a sheet's cells, whose bytes may go on in the records after it.
          aroundPictured++;
          return undefined;
        case ID.imData:
          return pictureOf(r);
        default:
          return linked.record(r);
      }
    },
    breathe,
    (_, n) => {
      if (taken.refusal !== null) return undefined;
      if (records.id === ID.txO)
        return wordsOf(records).then((text) => {
          if (text === null) broken++;
          else chartOf(n).says(lines(text));
          return undefined;
        });
      chartOf(n).record(records);
      return undefined;
    },
  );
  if (plot !== null) endChart(plot, nowhere);
  if (drawn.chart !== null) endChart(drawn.chart, drawn.on);
  if (taken.refusal !== null) return taken.refusal;
  if (walked === null) return malformed(sheet.part);
  if (!walked.ok) return walked;

  if (!drawing.whole) broken++;

  const notes: SheetNote[] = [];
  const used = new Set<number>();
  for (const { row, column, object: id, author, parts } of marks) {
    // Where two objects have one number nothing says which of them the note's words are in.
    const under = id === null ? [] : (words.get(id) ?? []);
    let text = id === null ? texts.bytes(joined(parts)) : under.length === 1 ? (under[0] ?? null) : null;
    if (id !== null && under.length === 1) used.add(id);
    if (text === null) {
      broken++;
      text = "";
    }
    notes.push({
      at: onGrid(row, column) === null ? null : cellPlace(sheet.name, row + 1, column + 1),
      author,
      date: null,
      text: lines(text),
    });
  }
  // Words of a note no record gives a cell are still words the file holds.
  for (const [id, under] of words)
    if (!used.has(id)) for (const text of under) notes.push({ at: null, author: null, date: null, text });
  return {
    ...linked.all,
    ...{ notes, shapes, charts, pictures, headers, aroundPictured, tables, unopened, unnamed, broken },
  };

  /** Hands on a picture as its records come. */
  async function pictureOf(r: Records): Promise<undefined> {
    const extension = PICTURE_FORMS[u16(r.data, 0)];
    if (extension === undefined || picture === null) return;
    const taker = picture(extension);
    let left = u32(r.data, 4);
    for (let b: Uint8Array | null = r.data.subarray(8); b !== null; ) {
      const own = b.subarray(0, left);
      left -= own.length;
      await taker.bytes(own);
      b = left > 0 ? await r.continued() : null;
    }
    await taker.end(left === 0);
  }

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
