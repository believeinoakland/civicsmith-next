// What a sheet carries beside its cells: the notes on them, the words of its text boxes and its charts, the headers and
// footers it prints with, its links and its tables. All stand after the cells in the sheet's own records, and in a walk
// apart. A sheet of more links, notes and boxes than are held at once is walked again for each stretch of them.

import type { Extent } from "@civicsmith/found-passages";
import type { DocumentRefusal } from "../../contract.ts";
import { cellName } from "../address.ts";
import { Gathered } from "../office/parts.ts";
import { stretchBy } from "../office/stretch.ts";
import { headerPictured, headerWords, type SheetNote } from "../rows/beside.ts";
import { cellPlace } from "../rows/blocks.ts";
import { Taken } from "../rows/held.ts";
import { STATED } from "../units.ts";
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
  /** How many pictures are drawn, and where the first of them are, as many as are stated one by one. The likeness of an
   * object the file holds is none: the object is stated. */
  readonly pictures: { readonly count: number; readonly first: readonly (At | null)[] };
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
const TEXT_BOX = 6;
const BUTTON = 7;
// The older form's other objects that hold words: the controls of a dialog. A shape's record there has none.
const WORDED: ReadonlySet<number> = new Set([11, 12, 13, 14, 15, 19, 20]);
const HIDDEN = 0x0100;

/** The words of a text box's or a button's record before Excel 97; null where it is cut or they cannot be decoded. What
 * stands before them is as LibreOffice 4.0's import reads it (sc/source/filter/excel/xiescher.cxx, xlescher.cxx): the
 * object's place and look, the sizes of its texts, from Excel 5 its name, and its macro. */
function wordsIn(b: Uint8Array, { former, bytes }: Texts): string | null {
  const sizes = former === null ? 44 : 40;
  let at = sizes + (former === null ? 26 : 22);
  if (b.length < at) return null;
  // The name is behind its length once more, and ends on an even byte.
  if (former === null && u16(b, 30) > 0) at += 1 + (b[at] ?? 0);
  at += at % 2;
  at += u16(b, 26);
  if (former === 3) at += at % 2;
  const end = at + u16(b, sizes);
  return end > b.length ? null : bytes(b.subarray(at, end));
}

// The records whose drawing goes on after them.
const DRAWN: ReadonlySet<number> = new Set([ID.drawing, ID.obj, ID.txO]);

type BesideKind = "cell-note" | "text-box" | "picture-text";

/** What of a sheet's links, notes and shapes a walk keeps: those whose number among them all is from `from` up to `to`
 * and without it; whether the links are asked for; and whether the rest is, its charts, headers and tables. `passes` is
 * told of each note and shape that stands before, and of the object a note's words are in. The words of a note stand
 * apart from its record, so `says` is told those of each object, and keeps them. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
type Reach = {
  readonly from: number;
  readonly to: number;
  readonly links: boolean;
  readonly rest: boolean;
  readonly progress: { items: number };
  passes(kind: BesideKind, at: Extent | null, object: number | null): void;
  says(object: number, text: string): void;
};

/** The record of a note: its cell, and the object its words are in, or, in the older of the two forms, their bytes. */
type NoteMark = {
  readonly row: number;
  readonly column: number;
  readonly object: number | null;
  readonly author: string | null;
  readonly parts: Uint8Array[];
};

type Walked = Omit<Beside, "notes"> & { readonly marks: readonly NoteMark[] };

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

/** Gathers a sheet's links from its records, those `asks` answers to, each counted in `taken`. */
class LinkRecords {
  private readonly taken: Taken;
  private readonly links: SheetLink[] = [];
  private lost = 0;
  private readonly own: Links;
  private readonly asks: () => boolean;
  private readonly judges: boolean;
  /** `judges` says that those not asked for are read too, for how many of them cannot be. */
  constructor(texts: Texts, taken: Taken, asks: () => boolean = () => true, judges = true) {
    this.taken = taken;
    this.asks = asks;
    this.judges = judges;
    // What a sheet's list says of the workbook's own sheets and names is asked by its formulas alone.
    const none = (): [] => [];
    this.own = new Links(texts, none, none, taken);
  }
  record(r: Records): undefined | Promise<undefined> {
    const { biff8 } = this.own.texts;
    if (r.id === ID.hLink) {
      const asked = this.asks();
      if (!asked && !this.judges) return undefined;
      return r.entire().then((b) => {
        const link = linkOf(b);
        if (link === null) this.lost++;
        else if (asked) {
          this.taken.keep(link.target, link.place);
          this.links.push(link);
        }
        return undefined;
      });
    }
    if (r.id === ID.externSheet && !biff8) this.own.externSheet(r.data);
    else if (r.id === ID.crn && !biff8) this.own.copy();
    return undefined;
  }
  get all(): SheetLinks {
    return { links: this.links, linksLost: this.lost, outside: this.own.outside };
  }
}

/** Walks a sheet for its links alone. */
export async function linksOf(whole: Book, sheet: XlsSheet, taken: Taken): Promise<SheetLinks | DocumentRefusal> {
  const book = whole.within(sheet);
  const linked = new LinkRecords(book.texts, taken);
  const walked = await walkSubstream(recordsOf(book, sheet), (r) =>
    taken.refusal === null ? linked.record(r) : false,
  );
  if (taken.refusal !== null) return taken.refusal;
  if (walked === null) return malformed(sheet.part);
  return walked.ok ? linked.all : walked;
}

type PictureOf = ((extension: string) => PictureTaker) | null;

/** Walks what stands beside a sheet's cells, each thing kept counted in `taken`. `picture` takes each picture the
 * sheet's records hold themselves, as the older of the two forms keeps one. */
async function walkBeside(
  whole: Book,
  sheet: XlsSheet,
  taken: Taken,
  reach: Reach,
  picture: PictureOf = null,
  breathe?: () => Promise<void>,
): Promise<Walked | DocumentRefusal> {
  const book = whole.within(sheet);
  const { texts } = book;
  const { biff8 } = texts;
  const shapes: { kind: "text-box" | "picture-text"; text: string; at: At | null; hidden: boolean }[] = [];
  const placeOf = (at: At | null): Extent | null =>
    at !== null && at.row < gridRows(texts) && at.column < GRID_COLUMNS
      ? cellPlace(sheet.name, at.row + 1, at.column + 1)
      : null;
  /** Whether the next link, note or shape is asked for; a note and a shape are passed by their kind and their cell. */
  const asks = (kind?: BesideKind, at: At | null = null, object: number | null = null): boolean => {
    const n = reach.progress.items++;
    if (n < reach.from && kind !== undefined) reach.passes(kind, placeOf(at), object);
    return n >= reach.from && n < reach.to;
  };
  const charts: ({ text: string | null } & Drawn)[] = [];
  const together = new Gathered();
  const endChart = (chart: Chart, on: Drawn): void => {
    broken += chart.broken;
    if (chart.untold) unopened++;
    const text = chart.words(together);
    if (text === "" || !reach.rest) return;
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
  const pictures: { count: number; readonly first: (At | null)[] } = { count: 0, first: [] };
  const headers: { kind: "header" | "footer"; text: string }[] = [];
  let aroundPictured = 0;
  const linked = new LinkRecords(texts, taken, () => asks() && reach.links, reach.rest);
  const tables: { name: string; range: string }[] = [];
  let unopened = 0;
  let unnamed = 0;
  let broken = 0;
  // A note's words are in an object of the drawing, and its record names the object by its number.
  const marks: NoteMark[] = [];
  // The note whose words go on in the records after it, where it is kept.
  let going: NoteMark | null = null;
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
    if (text === "" || !reach.rest) return;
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
          if (reach.rest && u16(data, 4) === PICTURE && !(biff8 && isLikeness(data)) && pictures.count++ < STATED) {
            taken.keep();
            // The older form's record holds its own anchor: the column and the row its corner stands in, and how far.
            pictures.first.push(biff8 ? anchor : data.length < 16 ? null : onGrid(u16(data, 14), u16(data, 10)));
          }
          if (biff8) {
            object = { type: u16(data, 4), id: u16(data, 6), at: anchor, hidden: gone };
            if (said !== null && object.type !== NOTE && visible(said) && asks("picture-text", anchor)) {
              taken.keep(said);
              shapes.push({ kind: "picture-text", text: said, at: anchor, hidden: gone });
            }
            said = null;
          } else if (u16(data, 4) === TEXT_BOX || u16(data, 4) === BUTTON) return boxed(r);
          else if (WORDED.has(u16(data, 4))) unopened++;
          return undefined;
        case ID.txO:
          return wordsOf(r).then((text) => {
            if (text === null) broken++;
            else if (object?.type === NOTE) reach.says(object.id, text);
            else if (visible(text) && asks("text-box", (object ?? nowhere).at)) {
              taken.keep(text);
              const { at, hidden } = object ?? nowhere;
              shapes.push({ kind: "text-box", text: lines(text).trimEnd(), at, hidden });
            }
            return undefined;
          });
        case ID.note: {
          const [row, column] = [u16(data, 0), u16(data, 2)];
          if (!biff8 && row === 0xffff) {
            if (going === null) return undefined;
            going.parts.push(data.slice(6));
          } else {
            const id = biff8 ? u16(data, 6) : null;
            going = null;
            if (!asks("cell-note", { row, column }, id)) return undefined;
            const author = biff8 ? texts.long(data, 8)?.text || null : null;
            going = { row, column, object: id, author, parts: biff8 ? [] : [data.slice(6)] };
            marks.push(going);
          }
          taken.keep();
          taken.hold(KEPT + data.length);
          return undefined;
        }
        case ID.feature11:
        case ID.feature12:
          return r.entire().then((b) => {
            const table = tableOf(b);
            if (table === null) unnamed++;
            else if (table !== "other" && reach.rest) {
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

  return {
    ...linked.all,
    ...{ marks, shapes, charts, pictures, headers, aroundPictured, tables, unopened, unnamed, broken },
  };

  /** Takes the words of a text box or a button of the older form, which its own record holds. */
  async function boxed(r: Records): Promise<undefined> {
    const b = await r.entire();
    if (r.lost !== null) return;
    const words = wordsIn(b, texts);
    if (words === null) unopened++;
    else if (visible(words)) {
      const at = onGrid(u16(b, 14), u16(b, 10));
      if (!asks("text-box", at)) return;
      taken.keep(words);
      shapes.push({ kind: "text-box", text: lines(words).trimEnd(), at, hidden: (u16(b, 8) & HIDDEN) !== 0 });
    }
  }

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

/** The words of the objects that notes name, by the object's number. */
class NoteWords {
  private readonly words = new Map<number, string[]>();
  private readonly taken: Taken;
  constructor(taken: Taken) {
    this.taken = taken;
  }
  add(object: number, text: string): void {
    this.taken.keep(text);
    const known = this.words.get(object);
    if (known === undefined) this.words.set(object, [lines(text)]);
    else known.push(lines(text));
  }
  /** The notes of these records, how many of them have words that cannot be told, and the objects whose words they are.
   * */
  notesOf(book: Book, sheet: XlsSheet, marks: readonly NoteMark[]) {
    const { texts } = book.within(sheet);
    const used = new Set<number>();
    let broken = 0;
    const notes = marks.map(({ row, column, object: id, author, parts }): SheetNote => {
      // Where two objects have one number nothing says which of them the note's words are in.
      const under = id === null ? [] : (this.words.get(id) ?? []);
      const text = id === null ? texts.bytes(joined(parts)) : under.length === 1 ? (under[0] ?? null) : null;
      if (id !== null && under.length === 1) used.add(id);
      if (text === null) broken++;
      const onGrid = row < gridRows(texts) && column < GRID_COLUMNS;
      return {
        at: onGrid ? cellPlace(sheet.name, row + 1, column + 1) : null,
        author,
        date: null,
        text: lines(text ?? ""),
      };
    });
    return { notes, broken, used };
  }
  /** Words of a note no record gives a cell are still words the file holds. */
  without(used: ReadonlySet<number>): readonly SheetNote[] {
    return [...this.words].flatMap(([id, under]) => (used.has(id) ? [] : under.map(adrift)));
  }
}
const adrift = (text: string): SheetNote => ({ at: null, author: null, date: null, text });

const nothing = (): void => {};
const REST: Omit<Reach, "progress"> = { from: 0, to: 0, links: false, rest: true, passes: nothing, says: nothing };

/** What of a sheet is told once, whatever number of links, notes and shapes it has, and what of it could not be read:
 * its charts, its headers and its tables. */
export async function restOf(
  book: Book,
  sheet: XlsSheet,
  picture: PictureOf = null,
  breathe?: () => Promise<void>,
): Promise<Beside | DocumentRefusal> {
  const read = await walkBeside(book, sheet, new Taken(), { ...REST, progress: { items: 0 } }, picture, breathe);
  return "marks" in read ? { ...read, notes: [] } : read;
}

/** All that stands beside a sheet's cells, counted in `taken`, its links where `links` asks for them. */
export async function besideOf(
  book: Book,
  sheet: XlsSheet,
  taken: Taken,
  links: boolean,
  picture: PictureOf = null,
  breathe?: () => Promise<void>,
): Promise<Beside | DocumentRefusal> {
  const words = new NoteWords(taken);
  const says = (object: number, text: string): void => words.add(object, text);
  const reach = { ...REST, to: Number.POSITIVE_INFINITY, links, says, progress: { items: 0 } };
  const read = await walkBeside(book, sheet, taken, reach, picture, breathe);
  if (!("marks" in read)) return read;
  const { notes, broken, used } = words.notesOf(book, sheet, read.marks);
  return { ...read, notes: [...notes, ...words.without(used)], broken: read.broken + broken };
}

/** Where a stretch of what stands beside a sheet's cells begins: of its links, notes and shapes, by their number among
 * them all; of the notes' words that no record gives a cell, by theirs; or of what is told once. */
export type BesideAt = { readonly of: "items" | "adrift" | "rest"; readonly from: number };
/** A stretch: what it holds, where the next begins, null after the last; how many notes stand before its own; and how
 * often each of the names its notes and shapes have was given before (`besideName`). */
export type BesideStretch = {
  readonly beside: Beside;
  readonly next: BesideAt | null;
  readonly notesBefore: number;
  readonly named: ReadonlyMap<string, number>;
};

/** What names a note or a shape among those of its sheet. */
export const besideName = (sheet: XlsSheet, kind: BesideKind, at: Extent | null): string =>
  kind === "cell-note"
    ? (at?.ref ?? `${sheet.name} note`)
    : `${sheet.name} ${kind === "text-box" ? "text box" : "picture"}`;

const NONE: Beside = {
  links: [],
  linksLost: 0,
  outside: { targets: [], copied: 0, lost: 0, rough: 0 },
  notes: [],
  shapes: [],
  charts: [],
  pictures: { count: 0, first: [] },
  headers: [],
  aroundPictured: 0,
  tables: [],
  unopened: 0,
  unnamed: 0,
  broken: 0,
};

/** A stretch of what stands beside the cells of a sheet that holds more of it than is held at once. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
export async function besideFrom(
  book: Book,
  sheet: XlsSheet,
  at: BesideAt,
  links: boolean,
  breathe?: () => Promise<void>,
): Promise<BesideStretch | DocumentRefusal> {
  const gather = (share: number): Taken => new Taken(0, share);
  const { from } = at;
  if (at.of === "rest") {
    const beside = await restOf(book, sheet, null, breathe);
    return "notes" in beside ? { beside, next: null, notesBefore: 0, named: new Map() } : beside;
  }
  const none = { ...REST, rest: false };
  if (at.of === "items") {
    const read = await stretchBy<Beside, Taken>(
      from,
      async (to, taken) => {
        const progress = { items: 0 };
        const walked = await walkBeside(book, sheet, taken, { ...none, from, to, links, progress }, null, breathe);
        const reached = Math.max(0, progress.items - 1);
        if (!("marks" in walked)) return { read: walked, reached, total: 0 };
        // The words of a note may stand anywhere, so they are looked for once the notes are known.
        const { marks, shapes, links: made } = walked;
        const asked = new Set(marks.flatMap((m) => m.object ?? []));
        const words = new NoteWords(taken);
        if (asked.size > 0) {
          const says = (object: number, text: string): void => {
            if (asked.has(object)) words.add(object, text);
          };
          const told = await walkBeside(book, sheet, taken, { ...none, says, progress: { items: 0 } }, null, breathe);
          if (!("marks" in told)) return { read: told, reached, total: progress.items };
        }
        const { notes, broken } = words.notesOf(book, sheet, marks);
        return { read: { ...NONE, links: made, shapes, notes, broken }, reached, total: progress.items };
      },
      gather,
    );
    if (!read.ok) return read;
    const { read: beside, next } = read;
    const named = new Map<string, number>();
    for (const n of beside.notes) named.set(besideName(sheet, "cell-note", n.at), 0);
    for (const { kind } of beside.shapes) named.set(besideName(sheet, kind, null), 0);
    let notesBefore = 0;
    if (from > 0 && named.size > 0) {
      const passes: Reach["passes"] = (kind, place) => {
        if (kind === "cell-note") notesBefore++;
        const name = besideName(sheet, kind, place);
        const count = named.get(name);
        if (count !== undefined) named.set(name, count + 1);
      };
      const before = { ...none, from, to: from, passes, progress: { items: 0 } };
      const walked = await walkBeside(book, sheet, new Taken(), before, null, breathe);
      if (!("marks" in walked)) return walked;
    }
    return {
      beside,
      next: next === null ? { of: "adrift", from: 0 } : { of: "items", from: next },
      notesBefore,
      named,
    };
  }
  // Which objects the notes name, and how many have each number, 2 for more than one.
  const marked = new Uint8Array(OBJECTS);
  const said = new Uint8Array(OBJECTS);
  let notes = 0;
  let nowhere = 0;
  const passes: Reach["passes"] = (kind, place, object) => {
    if (kind !== "cell-note") return;
    notes++;
    if (place === null) nowhere++;
    if (object !== null) marked[object] = 1;
  };
  const counts = (object: number): void => {
    said[object] = Math.min(2, (said[object] ?? 0) + 1);
  };
  const all = { ...none, from: Number.POSITIVE_INFINITY, passes, says: counts, progress: { items: 0 } };
  const walked = await walkBeside(book, sheet, new Taken(), all, null, breathe);
  if (!("marks" in walked)) return walked;
  const read = await stretchBy<readonly SheetNote[], Taken>(
    from,
    async (to, taken) => {
      let met = 0;
      const found: SheetNote[] = [];
      const says = (object: number, text: string): void => {
        if (marked[object] === 1 && said[object] === 1) return;
        const n = met++;
        if (n < from || n >= to) return;
        taken.keep(text);
        found.push(adrift(lines(text)));
      };
      const walked = await walkBeside(book, sheet, taken, { ...none, says, progress: { items: 0 } }, null, breathe);
      const read = "marks" in walked ? found : walked;
      return { read, reached: Math.max(0, met - 1), total: "marks" in walked ? met : 0 };
    },
    gather,
  );
  if (!read.ok) return read;
  const next: BesideAt = read.next === null ? { of: "rest", from: 0 } : { of: "adrift", from: read.next };
  const named = new Map([[besideName(sheet, "cell-note", null), nowhere + from]]);
  return { beside: { ...NONE, notes: read.read }, next, notesBefore: notes + from, named };
}

// An object's number is of two bytes.
const OBJECTS = 1 << 16;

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
