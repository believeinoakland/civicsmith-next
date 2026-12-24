// The workbook's own part of its stream (MS-XLS 2.1.7.20.3): its sheets and where each begins, its texts, the formats
// that make a number a date, its names, and what its formulas' links lead to.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DefinedName, DocumentRefusal, PartRefused, TextEncodingRead } from "../../contract.ts";
import { encodingIn } from "../doc/charset.ts";
import { roomOf, StringTable, Taken } from "../rows/held.ts";
import { BUILTIN_DATE_FORMATS, formatKind } from "../xlsx.ts";
import { type Cipher, cipherOf } from "./cipher.ts";
import { spell } from "./formula.ts";
import { builtinName, Links, type OwnName } from "./links.ts";
import {
  OlderRecords,
  type OlderVersion,
  olderVersion,
  SHEET_FOLLOWS,
  SHEET_LISTED,
  WINDOW,
  WORKBOOK,
} from "./older.ts";
import { ID, KEPT, KIND, Records, type Stream, u16, u32, walkSubstream } from "./records.ts";
import { pageOfFont, roughly, SharedStrings, Texts } from "./strings.ts";

/** A sheet as the workbook lists it. `kind` is what it holds: cells, a macro's, a chart alone, or a module of an old
 * program's code. `part` names its own stretch of the stream, from `from`, `bytes` long: up to the place of the next, and
 * none where another sheet is said to begin at the same place, since nothing says whose it is. */
export type XlsSheet = {
  readonly name: string;
  readonly state: "visible" | "hidden" | "very-hidden";
  readonly kind: "cells" | "macro" | "chart" | "module";
  readonly part: string;
  readonly from: number;
  readonly bytes: number;
  /** What a sheet of Excel 2, 3 or 4 keeps for itself and a later workbook for all its sheets, read as a workbook's own
   * part of no sheets. */
  readonly own?: Book;
};

/** A name as its record holds it. */
type Lbl = OwnName & {
  readonly tokens: Uint8Array;
  readonly extra: Uint8Array;
  readonly rough: boolean;
  /** What its formula's own names are found by, where they are not the workbook's. */
  readonly by?: Links;
};

/** The workbook read, but for its sheets' cells. */
export type Book = {
  readonly part: string;
  readonly stream: Stream;
  /** The cipher of its sheets' records, from their first. */
  readonly cipher: Cipher | null;
  readonly texts: Texts;
  /** Every sheet, modules included: a formula names one by its place among them. */
  readonly sheets: readonly XlsSheet[];
  readonly date1904: boolean;
  readonly shared: StringTable | null;
  readonly links: Links;
  readonly names: readonly Lbl[];
  /** The sheets an Excel 4 workbook lists and does not hold, which stand in files of their own. */
  readonly elsewhere: readonly string[];
  /** Whether an Excel 2 file lists no styles, so that each of its cells names its format itself. */
  readonly plain: boolean;
  /** Whether the workbook's own part, or its shared strings, are cut short. */
  readonly cut: boolean;
  /** How the texts of BIFF5 are decoded, null for BIFF8's. */
  readonly encoding: TextEncodingRead | null;
  /** How many names, of those it defines and of what its links lead to, hold a character that could not be read; and how
   * many of its sheets' names. */
  readonly rough: number;
  readonly roughSheets: number;
  /** Whether a style shows a number as a date; null where the file does not hold the style, or not its format. */
  dateStyle(style: number): boolean | null;
  /** How the text of a cell of this style is read, and one in a font by its number: in BIFF5 a font may say that what
   * is shown in it is in another code page than the workbook's. The format's description says so of a formula's text and
   * its value too, which LibreOffice reads in the workbook's page, as it does a part of a text with a font of its own:
   * the description is followed. */
  textsOf(style: number): Texts;
  textsIn(font: number): Texts;
};

/** What a sheet's cells are read by: the workbook's own part, or the sheet's where it keeps that for itself. */
export const ownOf = (book: Book, sheet: XlsSheet): Book => sheet.own ?? book;

/** The records of a sheet's own stretch, which ends where the next sheet's begins, whether or not its records do. */
export function recordsOf(book: Book, sheet: XlsSheet): Records {
  const { stream, cipher, plain, texts } = ownOf(book, sheet);
  const end = sheet.from + sheet.bytes;
  return texts.older === null
    ? new Records(stream, sheet.from, end, cipher)
    : new OlderRecords(stream, sheet.from, end, cipher, plain);
}

/** The grid of a sheet, which is smaller in the older of the two forms. */
export const gridRows = (texts: Texts): number => (texts.biff8 ? 65_536 : 16_384);
export const GRID_COLUMNS = 256;

export const malformed = (part: string): PartRefused => ({ ok: false, code: "part-malformed", part, detail: null });

const STATES = ["visible", "hidden", "very-hidden"] as const;
const KINDS: Readonly<Record<number, XlsSheet["kind"]>> = { 0: "cells", 1: "macro", 2: "chart", 6: "module" };

// The most styles a cell can name one of.
const STYLES = 0x10000;
/** The room one takes. */
const STYLE = 32;
// The first number of a format that is the file's own to state.
const OWN_FORMATS = 164;

const VERSION_8 = 0x0600;
const VERSION_5 = 0x0500;

/** Reads the workbook's own part of the stream named `part`. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export async function readBook(
  part: string,
  stream: Stream,
  breathe?: () => Promise<void>,
): Promise<Book | DocumentRefusal> {
  // The version is needed before the first text is read, and the first record states it.
  const head = await stream.read(0, HEAD);
  if (!(head instanceof Uint8Array)) return head;
  const older = olderVersion(head);
  if (older !== null) return readOlder({ part, stream, breathe }, older, u16(head, 6));
  const version = u16(head, 4);
  if (version !== VERSION_8 && version !== VERSION_5) return malformed(part);
  const taken = new Taken();
  const read = await readShared(
    { part, stream, breathe },
    { records: new Records(stream, 0, stream.size, null), texts: new Texts(version === VERSION_8, 1252), taken },
  );
  if (!("listed" in read)) return read;
  const { listed, kind, ...book } = read;
  if (kind !== KIND.globals) return malformed(part);
  const bound = readBounds.sheet.sheets;
  if (listed.length > bound.standard)
    return { ok: false, code: "over-limit", key: bound.key, limit: bound.standard, size: listed.length };
  if (alike(listed.map((s) => s.name))) return malformed(part);

  const starts = [...new Set(listed.map((s) => s.from)), stream.size].sort((a, b) => a - b);
  const sheets = listed.map((s): XlsSheet => {
    const next = starts.find((at) => at > s.from) ?? stream.size;
    const sole = listed.every((other) => other === s || other.from !== s.from);
    return { ...s, part: `${part}/${s.name}`, bytes: sole ? Math.max(0, next - s.from) : 0 };
  });
  return { ...book, sheets };
}

const OLDER_KINDS: Readonly<Record<number, XlsSheet["kind"]>> = {
  [KIND.sheet]: "cells",
  [KIND.macro]: "macro",
  [KIND.chart]: "chart",
};
/** The name of the one sheet of a file that gives it none. */
const ALONE = "Sheet1";

/** Reads a file of Excel 2, 3 or 4: a sheet alone, or a workbook of Excel 4. */
async function readOlder(place: Place, version: OlderVersion, kind: number): Promise<Book | DocumentRefusal> {
  const { part, stream } = place;
  const taken = new Taken();
  const texts = new Texts(false, 1252, version);
  if (kind !== WORKBOOK) {
    const sheet = await readSheet(
      place,
      { name: ALONE, from: 0, bytes: stream.size, cipher: null },
      { texts, taken, above: null },
    );
    if (!("own" in sheet)) return sheet;
    // Where its records end, and what its links lead to, is told of the sheet and not again of the file.
    const { own } = sheet;
    const links = new Links(
      own.texts,
      () => [],
      () => own.names,
      taken,
    );
    return { ...own, sheets: [sheet], links, cut: false };
  }

  // The names the workbook lists; and each sheet it holds, by the name before it, up to the next one's.
  const listed: Uint8Array[] = [];
  const held: { name: Uint8Array; from: number; end: number; cipher: Cipher | null }[] = [];
  const bound = readBounds.sheet.sheets;
  const finds = (r: Records): undefined => {
    if (r.id !== SHEET_LISTED && r.id !== SHEET_FOLLOWS) return;
    if (Math.max(listed.length, held.length) > bound.standard) return;
    taken.hold(KEPT + r.data.length);
    if (r.id === SHEET_LISTED) listed.push(r.data.slice());
    else {
      const last = held.at(-1);
      if (last !== undefined) last.end = r.from;
      held.push({ name: r.data.slice(4), from: r.from + 4 + r.data.length, end: stream.size, cipher: r.cipher });
    }
  };
  // A sheet that ends as none does leaves the next one's name inside it.
  const read = await readShared(place, {
    ...{ records: new OlderRecords(stream, 0, stream.size, null), texts, taken },
    also: finds,
    inside: (r) => (r.id === SHEET_FOLLOWS ? finds(r) : undefined),
  });
  if (!("listed" in read)) return read;
  const { listed: _, kind: __, ...globals } = read;
  const size = Math.max(listed.length, held.length);
  if (size > bound.standard) return { ok: false, code: "over-limit", key: bound.key, limit: bound.standard, size };
  const named = (raw: Uint8Array): string | null => {
    const told = globals.texts.short(raw, 0);
    return told === null ? null : roughly(told);
  };
  const names = listed.map(named);
  const found = held.map((h) => ({ ...h, name: named(h.name) ?? "" }));
  if (names.includes(null) || found.some((h) => h.name === "")) return malformed(part);
  const order = names.map((n) => n ?? "");
  if (alike(order) || alike(found.map((h) => h.name))) return malformed(part);

  const above: Book = { ...globals, sheets: [] };
  const byName = new Map(found.map((h) => [h.name.toLowerCase(), h]));
  const places = new Map(order.map((n, i) => [n.toLowerCase(), i]));
  // One it holds and does not list is still held, and stands after those it lists.
  for (const { name } of found) if (!places.has(name.toLowerCase())) order.push(name);
  let rough = globals.rough;
  const roughSheets = order.filter((name) => name.includes("\uFFFD")).length;
  const sheets: XlsSheet[] = [];
  const elsewhere: string[] = [];
  for (const name of order) {
    const at = byName.get(name.toLowerCase());
    if (at === undefined && !globals.cut) {
      elsewhere.push(name);
      continue;
    }
    // Of a file cut short nothing tells whether a sheet stood after the cut or in a file of its own: it is lost.
    const lost: XlsSheet = {
      name,
      part: `${part}/${name}`,
      state: "visible",
      kind: "cells",
      from: stream.size,
      bytes: 0,
    };
    if (at === undefined) {
      sheets.push(lost);
      continue;
    }
    const sheet = await readSheet(
      place,
      { name, from: at.from, bytes: at.end - at.from, cipher: at.cipher },
      { texts: globals.texts, taken, above },
    );
    if ("own" in sheet) {
      sheets.push(sheet);
      rough += sheet.own.rough;
    } else if (sheet.code === "part-malformed") sheets.push(lost);
    else return sheet;
  }
  // Each sheet's names are its own, and call each other by their numbers among them.
  const ofSheets = sheets.flatMap(
    ({ own }, i) => own?.names.map((n): Lbl => ({ ...n, sheet: i + 1, by: own.links })) ?? [],
  );
  return { ...above, sheets, names: [...above.names, ...ofSheets], elsewhere, rough, roughSheets };
}

/** Reads what a sheet of Excel 2, 3 or 4 keeps for itself. */
async function readSheet(
  place: Place,
  { name, from, bytes, cipher }: Pick<XlsSheet, "name" | "from" | "bytes"> & Pick<Book, "cipher">,
  { texts, taken, above }: Pick<Asked, "texts" | "taken"> & { readonly above: Book | null },
): Promise<(XlsSheet & { readonly own: Book }) | DocumentRefusal> {
  const { part, stream } = place;
  // Its window is hidden, as a file is that shows nothing when it is opened.
  let hidden = false;
  const read = await readShared(place, {
    ...{ records: new OlderRecords(stream, from, from + bytes, cipher), texts, taken, above },
    also(r) {
      if (r.id === WINDOW) hidden = ((r.data[8] ?? 0) & 1) !== 0;
      return undefined;
    },
  });
  if (!("listed" in read)) return read;
  const { listed: _, kind, ...own } = read;
  const holds = OLDER_KINDS[kind];
  if (holds === undefined) return malformed(part);
  return {
    ...{ name, part: `${part}/${name}`, state: hidden ? "hidden" : "visible", kind: holds, from, bytes },
    // A walk of it begins before the record that says it is encrypted.
    own: { ...own, cipher, sheets: [] },
  };
}

/** Whether two sheets have one name: as every spreadsheet program reads them, they are the same whatever their case. */
const alike = (names: readonly string[]): boolean => new Set(names.map((n) => n.toLowerCase())).size < names.length;

/** Where a workbook is read from. */
type Place = {
  readonly part: string;
  readonly stream: Stream;
  readonly breathe: (() => Promise<void>) | undefined;
};
/** What is to be read of it: its records, from the first; how its texts are read until it says otherwise; what counts
 * all that is held of it; the workbook it is a sheet of, whose styles, dates and code page are its own where it states
 * none; and what is told of the records this does not read, and of those of a substream inside it. */
type Asked = {
  readonly records: Records;
  readonly texts: Texts;
  readonly taken: Taken;
  readonly above?: Book | null;
  readonly also?: (records: Records) => undefined | false;
  readonly inside?: (records: Records) => undefined;
};
type Listed = Pick<XlsSheet, "name" | "state" | "kind" | "from">;
type Shared = Omit<Book, "sheets"> & { readonly listed: readonly Listed[]; readonly kind: number };

/** Reads what stands beside the cells of one substream and says how they are read. */
async function readShared(
  { part, stream, breathe }: Place,
  { records, texts: begun, taken, above = null, also, inside }: Asked,
): Promise<Shared | DocumentRefusal> {
  const { biff8, older } = begun;
  let texts = begun;
  let paged = above?.encoding?.assumed === false;
  let date1904 = above?.date1904 ?? false;
  let broken = false;
  const listed: Listed[] = [];
  let rough = 0;
  let roughSheets = 0;
  const styles: (number | null)[] = [];
  // The font of each style, and the character set of each font.
  const fontOf: number[] = [];
  const charsets: number[] = [];
  // A format or a style's format that its record does not give whole is kept as null.
  const formats = new Map<number, string | null>();
  const names: Lbl[] = [];
  let links: Links | null = null;
  const linked = (): Links => {
    links ??= new Links(
      texts,
      () => listed.map((s) => s.name),
      () => names,
      taken,
    );
    return links;
  };
  let shared: StringTable | null = null;
  let stringsCut = false;

  const walked = await walkSubstream(
    records,
    (r) => {
      const { data } = r;
      if (taken.refusal !== null || r.locked) return false;
      switch (r.id) {
        case ID.filePass:
          r.cipher = cipherOf(data, biff8);
          r.locked = r.cipher === null;
          return r.locked ? false : undefined;
        case ID.codePage:
          texts = new Texts(biff8, u16(data, 0), older);
          paged = true;
          return;
        case ID.font: {
          if (biff8 || charsets.length >= STYLES) return;
          const page = pageOfFont(data[12] ?? 0);
          // The first font is the workbook's own, and says the most of its page where nothing states it.
          if (!paged && charsets.length === 0 && page !== null) texts = new Texts(biff8, page);
          charsets.push(data[12] ?? 0);
          return;
        }
        case ID.date1904:
          date1904 = u16(data, 0) === 1;
          return;
        case ID.xf:
          if (styles.length < STYLES) {
            styles.push(data.length < 4 ? null : u16(data, 2));
            fontOf.push(u16(data, 0));
            // Every sheet of an Excel 4 workbook may have as many again.
            if (older !== null) taken.hold(STYLE);
          }
          return;
        case ID.format: {
          const code = biff8 ? texts.long(data, 2) : texts.short(data, 2);
          const text = code === null ? null : roughly(code);
          if (text !== null) taken.hold(roomOf(text) + 32);
          if (data.length >= 2) formats.set(u16(data, 0), text);
          return;
        }
        case ID.boundSheet: {
          if (older !== null) return also?.(r);
          const name = texts.short(data, 6);
          if (name === null) {
            broken = true;
            return false;
          }
          if (name.text === null) roughSheets++;
          listed.push({
            name: roughly(name),
            state: STATES[(data[4] ?? 0) & 3] ?? "visible",
            kind: KINDS[data[5] ?? 0] ?? "cells",
            from: u32(data, 0),
          });
          return listed.length > readBounds.sheet.sheets.standard ? false : undefined;
        }
        case ID.supBook:
          return r.entire().then((b) => void linked().supBook(b));
        case ID.externSheet:
          return r.entire().then((b) => void linked().externSheet(b));
        case ID.externName:
          linked().externName(data);
          return;
        case ID.crn:
          linked().copy();
          return;
        case ID.lbl:
          return r.entire().then((b) => {
            const lbl = lblOf(b, texts);
            if (lbl === null) broken = true;
            else {
              if (lbl.rough) rough++;
              taken.keep(lbl.name);
              taken.hold(KEPT + lbl.tokens.length + lbl.extra.length);
              names.push(lbl);
            }
            return lbl === null || taken.refusal !== null ? false : undefined;
          });
        case ID.sst:
          return (async () => {
            const table = new StringTable(taken);
            const strings = new SharedStrings((text) => table.add(text));
            for (let b: Uint8Array | null = data; b !== null; b = await r.continued()) {
              strings.push(b);
              if (taken.refusal !== null) return false;
            }
            stringsCut = !strings.whole;
            shared = table.end();
            return undefined;
          })();
        default:
          return also?.(r);
      }
    },
    breathe,
    inside,
  );
  if (taken.refusal !== null) return taken.refusal;
  if (records.locked) return { ok: false, code: "part-unreadable", part, detail: "member-encrypted" };
  if (broken || walked === null) return malformed(part);
  if (!walked.ok) return walked;
  const plain = older === 2 && styles.length === 0;
  const known = new Map<number, boolean | null>();
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  const dated = (style: number): boolean | null => {
    if (above !== null && styles.length === 0) return above.dateStyle(style);
    // A workbook that states no style has the one every workbook begins with, which is plain.
    const id = plain ? style : styles.length === 0 && style === 0 ? 0 : (styles[style] ?? null);
    if (id === null) return null;
    const code = formats.get(id);
    if (id === 0 && (older === null || code === undefined)) return false;
    // A file may state again what the built-in formats are, for its own country. Before Excel 5 it states them all.
    if (code === undefined) return older === null && id < OWN_FORMATS ? BUILTIN_DATE_FORMATS.has(id) : null;
    return code === null ? null : formatKind(code) === "date";
  };
  const byPage = new Map([[texts.codePage, texts]]);
  const textsIn = (font: number): Texts => {
    // No file holds a font of the number 4, and those after it are counted as if one did.
    const charset = font === 4 ? undefined : charsets[font > 4 ? font - 1 : font];
    const page = (charset === undefined ? null : pageOfFont(charset)) ?? texts.codePage;
    const known = byPage.get(page) ?? new Texts(biff8, page);
    byPage.set(page, known);
    return known;
  };
  return {
    part,
    stream,
    cipher: records.cipher,
    texts,
    listed,
    kind: walked.head.kind,
    date1904,
    shared,
    links: linked(),
    names,
    elsewhere: [],
    plain,
    encoding: biff8 ? null : encodingIn(texts.codePage, !paged),
    cut: walked.cut || stringsCut,
    // What the links of a sheet of an older form hold is told with what stands beside its cells.
    rough: older !== null && walked.head.kind !== WORKBOOK ? rough : rough + linked().outside.rough,
    roughSheets,
    dateStyle(style) {
      let date = known.get(style);
      if (date === undefined) {
        date = dated(style);
        known.set(style, date);
      }
      return date;
    },
    textsOf(style) {
      const font = fontOf[style];
      return font === undefined ? texts : textsIn(font);
    },
    textsIn,
  };
}

// How much of a stream tells its version.
const HEAD = 32;

// Tokens no formula has, which are not spelled.
const NO_FORMULA = Uint8Array.of(0);

function lblOf(b: Uint8Array, texts: Texts): Lbl | null {
  const told = texts.body(b, 14, b[3] ?? 0);
  if (told === null) return null;
  const text = roughly(told);
  const flags = u16(b, 0);
  // BIFF5 writes one of the names of a program's own in full.
  const whole = !texts.biff8 && text === "_FilterDatabase";
  const end = told.end + u16(b, 4);
  if (end > b.length) return null;
  return {
    name: whole ? `_xlnm.${text}` : (flags & 0x20) !== 0 ? builtinName(text) : text,
    sheet: u16(b, 8),
    // What the record says is data stands where a formula would, and is none.
    tokens: (flags & 0x1000) !== 0 ? NO_FORMULA : b.slice(told.end, end),
    extra: b.slice(end),
    rough: told.text === null,
  };
}

/** The mark of a function newer than this format, whose name is kept as if the workbook defined it. */
const NEWER_FUNCTION = "_xlfn.";

/** The names the workbook defines, each once, with what it refers to, `null` where that could not be spelled. A
 * relative reference in one is written as it stands from A1. Their text is counted in `taken`, since a few bytes may name
 * a long name, and the list ends where that is over its limit. */
export function definedNames(
  book: Book,
  taken: Taken,
): readonly (Omit<DefinedName, "refersTo"> & { readonly refersTo: string | null })[] {
  const met = new Set<string>();
  return book.names.flatMap(({ name, sheet, tokens, extra, by = book.links }) => {
    if (name.startsWith(NEWER_FUNCTION) || taken.refusal !== null) return [];
    const one = {
      name,
      sheet: book.sheets[sheet - 1]?.name ?? null,
      refersTo: tokens.length === 0 ? "" : spell(tokens, extra, { row: 0, column: 0 }, by),
    };
    const key = JSON.stringify(one);
    taken.text(key.length);
    if (met.has(key)) return [];
    met.add(key);
    return [one];
  });
}
