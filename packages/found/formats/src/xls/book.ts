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
};

/** A name as its record holds it. */
type Lbl = OwnName & { readonly tokens: Uint8Array; readonly extra: Uint8Array; readonly rough: boolean };

/** The workbook read, but for its sheets' cells. */
export type Book = {
  readonly part: string;
  readonly stream: Stream;
  readonly cipher: Cipher | null;
  readonly texts: Texts;
  /** Every sheet, modules included: a formula names one by its place among them. */
  readonly sheets: readonly XlsSheet[];
  readonly date1904: boolean;
  readonly shared: StringTable | null;
  readonly links: Links;
  readonly names: readonly Lbl[];
  /** Whether the workbook's own part, or its shared strings, are cut short. */
  readonly cut: boolean;
  /** How the texts of BIFF5 are decoded, null for BIFF8's. */
  readonly encoding: TextEncodingRead | null;
  /** How many names, of its sheets, of those it defines and of what its links lead to, hold a character that could not
   * be read. */
  readonly rough: number;
  /** Whether a style shows a number as a date; null where the file does not hold the style, or not its format. */
  dateStyle(style: number): boolean | null;
  /** How the text of a cell of this style is read, and one in a font by its number: in BIFF5 a font may say that what
   * is shown in it is in another code page than the workbook's. The format's description says so of a formula's text and
   * its value too, which LibreOffice reads in the workbook's page, as it does a part of a text with a font of its own:
   * the description is followed. */
  textsOf(style: number): Texts;
  textsIn(font: number): Texts;
};

/** The records of a sheet's own stretch, which ends where the next sheet's begins, whether or not its records do. */
export const recordsOf = (book: Book, { from, bytes }: XlsSheet): Records =>
  new Records(book.stream, from, from + bytes, book.cipher);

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

const VERSION_8 = 0x0600;
const VERSION_5 = 0x0500;

/** Reads the workbook's own part of the stream named `part`. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta
export async function readBook(
  part: string,
  stream: Stream,
  breathe?: () => Promise<void>,
): Promise<Book | DocumentRefusal> {
  const records = new Records(stream, 0, stream.size, null);
  if (!(await records.more())) return records.lost ?? malformed(part);
  // The version is needed before the first text is read, and the first record states it.
  const version = u16((await peek(stream)) ?? new Uint8Array(6), 4);
  if (version !== VERSION_8 && version !== VERSION_5) return malformed(part);
  const biff8 = version === VERSION_8;
  let texts = new Texts(biff8, 1252);
  let paged = false;
  let date1904 = false;
  let encrypted = false;
  let broken = false;
  const listed: { name: string; state: XlsSheet["state"]; kind: XlsSheet["kind"]; from: number }[] = [];
  let rough = 0;
  const styles: (number | null)[] = [];
  // The font of each style, and the character set of each font.
  const fontOf: number[] = [];
  const charsets: number[] = [];
  // A format or a style's format that its record does not give whole is kept as null.
  const formats = new Map<number, string | null>();
  const names: Lbl[] = [];
  const sheetNames: string[] = [];
  const taken = new Taken();
  let links: Links | null = null;
  const linked = (): Links => {
    links ??= new Links(
      texts,
      () => sheetNames,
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
          texts = new Texts(biff8, u16(data, 0));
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
  if (walked.head.kind !== KIND.globals) return malformed(part);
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
    const id = styles.length === 0 && style === 0 ? 0 : (styles[style] ?? null);
    if (id === null) return null;
    if (id === 0) return false;
    const code = formats.get(id);
    // A file may state again what the built-in formats are, for its own country.
    if (code === undefined) return id < OWN_FORMATS ? BUILTIN_DATE_FORMATS.has(id) : null;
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
    sheets,
    date1904,
    shared,
    links: linked(),
    names,
    encoding: biff8 ? null : encodingIn(texts.codePage, !paged),
    cut: walked.cut || stringsCut,
    rough: rough + linked().outside.rough,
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

async function peek(stream: Stream): Promise<Uint8Array | null> {
  const head = await stream.read(0, 8);
  return head instanceof Uint8Array ? head : null;
}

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
  return book.names.flatMap(({ name, sheet, tokens, extra }) => {
    if (name.startsWith(NEWER_FUNCTION) || taken.refusal !== null) return [];
    const one = {
      name,
      sheet: book.sheets[sheet - 1]?.name ?? null,
      refersTo: tokens.length === 0 ? "" : spell(tokens, extra, { row: 0, column: 0 }, book.links),
    };
    const key = JSON.stringify(one);
    taken.text(key.length);
    if (met.has(key)) return [];
    met.add(key);
    return [one];
  });
}
