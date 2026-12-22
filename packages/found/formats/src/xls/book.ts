// The workbook's own part of its stream (MS-XLS 2.1.7.20.3): its sheets and where each begins, its texts, the formats
// that make a number a date, its names, and what its formulas' links lead to. Before Excel 5 a sheet states all of these
// among its own records, so each is then read as a workbook of its own, within the file's.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DefinedName, DocumentRefusal, PartRefused, TextEncodingRead } from "../../contract.ts";
import { roomOf, StringTable, Taken } from "../rows/held.ts";
import { BUILTIN_DATE_FORMATS, formatKind } from "../xlsx.ts";
import { type Cipher, cipherOf } from "./cipher.ts";
import { spell } from "./formula.ts";
import { BUILTIN_NAMES, isMade, Links, NOWHERE, type Outside, type OwnName } from "./links.ts";
import { isFormer, Older, OWN_FORMAT, openedAs, type Version, WORKSPACE } from "./older.ts";
import { ID, KEPT, KIND, Records, type Stream, u16, u32, walkSubstream } from "./records.ts";
import { roughly, SharedStrings, Texts } from "./strings.ts";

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
};

/** A name as its record holds it. */
type Lbl = OwnName & { readonly tokens: Uint8Array; readonly extra: Uint8Array; readonly rough: boolean };

/** The workbook read, but for its sheets' cells. */
export type Book = {
  readonly part: string;
  readonly stream: Stream;
  readonly cipher: Cipher | null;
  readonly texts: Texts;
  /** How those texts are decoded, assumed where the file states no code page; null for a later file's, which are UTF-16. */
  readonly encoding: TextEncodingRead | null;
  /** Every sheet, modules included: a formula names one by its place among them. */
  readonly sheets: readonly XlsSheet[];
  readonly date1904: boolean;
  readonly shared: StringTable | null;
  readonly links: Links;
  /** Where the workbook's own links lead outside it; a sheet's own are told with the sheet. */
  readonly outside: Outside;
  readonly names: readonly Lbl[];
  /** Whether the workbook's own part, or its shared strings, are cut short. */
  readonly cut: boolean;
  /** How many names, of its sheets, of those it defines and of what its links lead to, hold a character that could not
   * be read. */
  readonly rough: number;
  /** Whether a style shows a number as a date; null where the file does not hold the style, or not its format. */
  dateStyle(style: number): boolean | null;
  /** What a sheet is read by: this, and in a file from before Excel 5 what the sheet itself states. */
  within(sheet: XlsSheet): Book;
  /** Gives each walk its own reader of the older records, null where they are not older. */
  older(): Older | null;
};

/** The records of a sheet's own stretch, which ends where the next sheet's begins, whether or not its records do. */
export const recordsOf = (book: Book, { from, bytes }: XlsSheet): Records =>
  new Records(book.stream, from, from + bytes, book.cipher, book.older());

/** The grid of a sheet, which is smaller in the older of the two forms. */
export const gridRows = (texts: Texts): number => (texts.biff8 ? 65_536 : 16_384);
export const GRID_COLUMNS = 256;

export const malformed = (part: string): PartRefused => ({ ok: false, code: "part-malformed", part, detail: null });

const STATES = ["visible", "hidden", "very-hidden"] as const;
const KINDS: Readonly<Record<number, XlsSheet["kind"]>> = { 0: "cells", 1: "macro", 2: "chart", 6: "module" };

// The most styles a cell can name one of.
const STYLES = 0x10000;
// The first number of a format that is the file's own to state.
const OWN_FORMATS = 164;

/** The name of a sheet that is a file of its own, which holds none: a program shows the file's. */
const UNNAMED = "Sheet1";

/** Reads the workbook's own part of the stream named `part`; from before Excel 5, the sheets' own too. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta, the versions from before 1993 included
export async function readBook(
  part: string,
  stream: Stream,
  breathe?: () => Promise<void>,
): Promise<Book | DocumentRefusal> {
  const head = await stream.read(0, 8);
  if (!(head instanceof Uint8Array)) return head;
  // The version is needed before the first text is read, and the first record states it.
  const opened = openedAs(head);
  if (opened === null) return malformed(part);
  const { version, kind } = opened;
  const taken = new Taken();
  const gather = (from: number, bytes: number, names: readonly string[], under: Book | null) =>
    gatherIn(part, stream, version, { from, end: from + bytes, names, under }, taken, breathe);
  if (!isFormer(version)) {
    const book = await gather(0, stream.size, [], null);
    if (!("told" in book)) return book;
    return book.kind === KIND.globals ? book.told : malformed(part);
  }
  if (kind !== WORKSPACE) {
    const alone = await gather(0, stream.size, [UNNAMED], null);
    if (!("told" in alone)) return alone;
    const sheet: XlsSheet = {
      name: UNNAMED,
      state: alone.hidden ? "hidden" : "visible",
      kind: kindOf(kind),
      part: `${part}/${UNNAMED}`,
      from: 0,
      bytes: stream.size,
    };
    // Where it is cut is said of the sheet, which is all there is.
    const own: Book = { ...alone.told, sheets: [sheet], cut: false, outside: NOWHERE, within: () => own };
    return own;
  }
  const whole = await gather(0, stream.size, [], null);
  if (!("told" in whole)) return whole;
  const { told } = whole;
  const names = told.sheets.map((s) => s.name);
  const books = new Map<number, Book>();
  const sheets: XlsSheet[] = [];
  let rough = told.rough;
  for (const [n, s] of told.sheets.entries()) {
    const first = await stream.read(s.from, 8);
    if (!(first instanceof Uint8Array)) return first;
    const begins = openedAs(first);
    const read = begins === null || s.bytes === 0 ? null : await gather(s.from, s.bytes, names, told);
    if (read !== null && !("told" in read)) return read;
    if (begins === null || read === null) {
      sheets.push(s);
      continue;
    }
    // One that states no styles of its own is shown by the workbook's.
    const { dateStyle, older } = read.styled ? read.told : told;
    rough += read.told.rough;
    sheets.push({ ...s, kind: kindOf(begins.kind), state: read.hidden ? "hidden" : "visible" });
    books.set(s.from, {
      ...read.told,
      names: read.told.names.map((name) => ({ ...name, sheet: n + 1 })),
      cut: false,
      outside: NOWHERE,
      dateStyle,
      older,
    });
  }
  const book: Book = { ...told, sheets, rough, within: (sheet) => books.get(sheet.from) ?? book };
  for (const [from, one] of books) books.set(from, { ...one, sheets, within: book.within });
  return book;
}

const kindOf = (kind: number): XlsSheet["kind"] =>
  kind === KIND.chart ? "chart" : kind === KIND.macro ? "macro" : "cells";

/** What one stretch of a stream states of its sheets and their cells, as the book it would be alone; what it is; and, for
 * a sheet of an older form, whether it states styles and whether its window is hidden, as such a sheet is. */
type Gathered = {
  readonly told: Book;
  readonly kind: number;
  readonly styled: boolean;
  readonly hidden: boolean;
};

/** Reads what a stretch of the stream states. `names` are the sheets a formula there counts, where the stretch does not
 * list them; `under` is the workbook a sheet of an older form is in, whose word stands where the sheet says nothing. */
async function gatherIn(
  part: string,
  stream: Stream,
  version: Version,
  at: { readonly from: number; readonly end: number; readonly names: readonly string[]; readonly under: Book | null },
  taken: Taken,
  breathe?: () => Promise<void>,
): Promise<Gathered | DocumentRefusal> {
  const former = isFormer(version) ? version : null;
  const { under } = at;
  const cipher = under?.cipher ?? null;
  const records = new Records(stream, at.from, at.end, cipher, former === null ? null : new Older(former, 0));
  const biff8 = version === 8;
  let texts = new Texts(biff8, under?.texts.codePage ?? 1252, former);
  // canon:qna2sa — A decoding choice made before any text exists is found by signature, or read from the bytes and recorded as assumed
  let assumed = under?.encoding?.assumed ?? true;
  let hidden = false;
  let date1904 = under?.date1904 ?? false;
  let encrypted = false;
  let broken = false;
  const listed: { name: string; state: XlsSheet["state"]; kind: XlsSheet["kind"]; from: number }[] = [];
  let rough = 0;
  const styles: (number | null)[] = [];
  // A format or a style's format that its record does not give whole is kept as null.
  const formats = new Map<number, string | null>();
  const names: Lbl[] = [];
  const sheetNames: string[] = [];
  let links: Links | null = null;
  const linked = (): Links => {
    links ??= new Links(
      texts,
      () => (at.names.length > 0 ? at.names : sheetNames),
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
      if (taken.refusal !== null) return false;
      switch (r.id) {
        case ID.filePass:
          r.cipher = cipherOf(data, biff8);
          encrypted = r.cipher === null;
          return encrypted ? false : undefined;
        case ID.codePage:
          texts = new Texts(biff8, u16(data, 0), former);
          assumed = false;
          return;
        case ID.window1:
          // Before Excel 5 a sheet is hidden as its window is.
          hidden = former !== null && ((data[8] ?? 0) & 1) !== 0;
          return;
        case ID.date1904:
          date1904 = u16(data, 0) === 1;
          return;
        case ID.xf:
          if (styles.length < STYLES) styles.push(data.length < 4 ? null : u16(data, 2));
          return;
        case ID.format: {
          const code = biff8 ? texts.long(data, 2) : texts.short(data, 2);
          const text = code === null ? null : roughly(code);
          if (text !== null) taken.hold(roomOf(text) + 32);
          if (data.length >= 2) formats.set(u16(data, 0), text);
          return;
        }
        case ID.boundSheet: {
          const name = texts.short(data, 6);
          if (name === null) {
            broken = true;
            return false;
          }
          if (name.text === null) rough++;
          sheetNames.push(roughly(name));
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
          return;
      }
    },
    breathe,
  );
  if (taken.refusal !== null) return taken.refusal;
  if (encrypted) return { ok: false, code: "part-unreadable", part, detail: "member-encrypted" };
  if (broken || walked === null) return malformed(part);
  if (!walked.ok) return walked;
  const bound = readBounds.sheet.sheets;
  if (listed.length > bound.standard)
    return { ok: false, code: "over-limit", key: bound.key, limit: bound.standard, size: listed.length };
  // As every spreadsheet program reads them, two sheets' names are the same whatever their case.
  if (new Set(sheetNames.map((n) => n.toLowerCase())).size < sheetNames.length) return malformed(part);

  const starts = [...new Set(listed.map((s) => s.from)), stream.size].sort((a, b) => a - b);
  const sheets = listed.map((s): XlsSheet => {
    const next = starts.find((at) => at > s.from) ?? stream.size;
    const sole = listed.every((other) => other === s || other.from !== s.from);
    return { ...s, part: `${part}/${s.name}`, bytes: sole ? Math.max(0, next - s.from) : 0 };
  });
  const known = new Map<number, boolean | null>();
  // canon:zxxqde — Undetermined is never a default and never zero, and it is counted apart
  const dated = (style: number): boolean | null => {
    // A workbook that states no style has the one every workbook begins with, which is plain.
    const id =
      former !== null && style >= OWN_FORMAT
        ? style - OWN_FORMAT
        : styles.length === 0 && style === 0
          ? 0
          : (styles[style] ?? null);
    if (id === null) return null;
    if (id === 0) return false;
    const code = formats.get(id);
    // A file may state again what the built-in formats are, for its own country.
    // Before Excel 5 it states every one.
    if (code === undefined) return former === null && id < OWN_FORMATS ? BUILTIN_DATE_FORMATS.has(id) : null;
    return code === null ? null : formatKind(code) === "date";
  };
  const book: Book = {
    part,
    stream,
    cipher: records.cipher,
    texts,
    encoding: biff8 ? null : { encoding: texts.encoding, assumed, replaced: 0, disagree: null },
    sheets,
    date1904,
    shared,
    links: linked(),
    names,
    cut: walked.cut || stringsCut,
    outside: linked().outside,
    rough,
    dateStyle(style) {
      let date = known.get(style);
      if (date === undefined) {
        date = dated(style);
        known.set(style, date);
      }
      return date;
    },
    within: () => book,
    older: () => (former === null ? null : new Older(former, styles.length)),
  };
  return { told: book, kind: walked.head.kind, styled: styles.length > 0, hidden };
}

function lblOf(b: Uint8Array, texts: Texts): Lbl | null {
  const told = texts.body(b, 14, b[3] ?? 0);
  if (told === null) return null;
  const text = roughly(told);
  const builtin = (u16(b, 0) & 0x20) !== 0 ? BUILTIN_NAMES[text.charCodeAt(0)] : undefined;
  const end = told.end + u16(b, 4);
  if (end > b.length) return null;
  return {
    name: builtin === undefined ? text : `_xlnm.${builtin}`,
    sheet: u16(b, 8),
    tokens: b.slice(told.end, end),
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
  // A name of a sheet from before Excel 5 counts its links among the sheet's own.
  const holders = [...new Set([book, ...book.sheets.map((s) => book.within(s))])];
  const all = holders.flatMap((held) => held.names.map((lbl) => ({ ...lbl, links: held.links })));
  return all.flatMap(({ name, sheet, tokens, extra, links }) => {
    if (name.startsWith(NEWER_FUNCTION) || isMade(name) || taken.refusal !== null) return [];
    const one = {
      name,
      sheet: book.sheets[sheet - 1]?.name ?? null,
      refersTo: tokens.length === 0 ? "" : spell(tokens, extra, { row: 0, column: 0 }, links),
    };
    const key = JSON.stringify(one);
    taken.text(key.length);
    if (met.has(key)) return [];
    met.add(key);
    return [one];
  });
}
