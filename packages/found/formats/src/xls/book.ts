// The workbook's own part of its stream (MS-XLS 2.1.7.20.3): its sheets and where each begins, its texts, the formats
// that make a number a date, its names, and what its formulas' links lead to.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DefinedName, DocumentRefusal, PartRefused } from "../../contract.ts";
import { StringTable, Taken } from "../rows/held.ts";
import { BUILTIN_DATE_FORMATS, formatKind } from "../xlsx.ts";
import { type Cipher, cipherOf } from "./cipher.ts";
import { spell } from "./formula.ts";
import { Links, type OwnName } from "./links.ts";
import { ID, KIND, Records, type Stream, u16, u32, walkSubstream } from "./records.ts";
import { roughly, SharedStrings, Texts } from "./strings.ts";

/** A sheet as the workbook lists it. `kind` is what it holds: cells, a macro's, a chart alone, or a module of an old
 * program's code. `part` names its own stretch of the stream, from `from`, `bytes` long. */
export type XlsSheet = {
  readonly name: string;
  readonly state: "visible" | "hidden" | "very-hidden";
  readonly kind: "cells" | "macro" | "chart" | "module";
  readonly part: string;
  readonly from: number;
  readonly bytes: number;
};

/** A name as its record holds it. */
type Lbl = OwnName & { readonly tokens: Uint8Array; readonly extra: Uint8Array };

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
  /** How many of its sheets' names hold a character that could not be read. */
  readonly rough: number;
  dateStyle(style: number): boolean;
};

/** The grid of a sheet, which is smaller in the older of the two forms. */
export const gridRows = (texts: Texts): number => (texts.biff8 ? 65_536 : 16_384);
export const GRID_COLUMNS = 256;

export const malformed = (part: string): PartRefused => ({ ok: false, code: "part-malformed", part, detail: null });

const STATES = ["visible", "hidden", "very-hidden"] as const;
const KINDS: Readonly<Record<number, XlsSheet["kind"]>> = { 0: "cells", 1: "macro", 2: "chart", 6: "module" };

// The names a program gives a meaning of its own, each written as one character (MS-XLS 2.5.114), under the prefix
// SpreadsheetML gives them.
const BUILTIN_NAMES = [
  "Consolidate_Area",
  "Auto_Open",
  "Auto_Close",
  "Extract",
  "Database",
  "Criteria",
  "Print_Area",
  "Print_Titles",
  "Recorder",
  "Data_Form",
  "Auto_Activate",
  "Auto_Deactivate",
  "Sheet_Title",
  "_FilterDatabase",
];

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
  let date1904 = false;
  let encrypted = false;
  let broken = false;
  const listed: { name: string; state: XlsSheet["state"]; kind: XlsSheet["kind"]; from: number }[] = [];
  let rough = 0;
  const styles: number[] = [];
  const formats = new Map<number, string>();
  const names: Lbl[] = [];
  const sheetNames: string[] = [];
  const taken = new Taken();
  let links: Links | null = null;
  const linked = (): Links => {
    links ??= new Links(
      texts,
      () => sheetNames,
      () => names,
    );
    return links;
  };
  let shared: StringTable | null = null;
  let stringsCut = false;

  const walked = await walkSubstream(
    records,
    (r) => {
      const { data } = r;
      switch (r.id) {
        case ID.filePass:
          r.cipher = cipherOf(data, biff8);
          encrypted = r.cipher === null;
          return encrypted ? false : undefined;
        case ID.codePage:
          texts = new Texts(biff8, u16(data, 0));
          return;
        case ID.date1904:
          date1904 = u16(data, 0) === 1;
          return;
        case ID.xf:
          styles.push(u16(data, 2));
          return;
        case ID.format: {
          const code = biff8 ? texts.long(data, 2) : texts.short(data, 2);
          if (code !== null) formats.set(u16(data, 0), roughly(code));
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
              taken.keep(lbl.name);
              taken.hold(lbl.tokens.length + lbl.extra.length);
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
    return { ...s, part: `${part}/${s.name}`, bytes: Math.max(0, next - s.from) };
  });
  const known = new Map<number, boolean>();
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
    cut: walked.cut || stringsCut,
    rough,
    dateStyle(style) {
      let date = known.get(style);
      if (date === undefined) {
        const id = styles[style] ?? 0;
        const code = formats.get(id);
        // A file may state again what the built-in formats are, for its own country.
        date = id !== 0 && (code === undefined ? BUILTIN_DATE_FORMATS.has(id) : formatKind(code) === "date");
        known.set(style, date);
      }
      return date;
    },
  };
}

async function peek(stream: Stream): Promise<Uint8Array | null> {
  const head = await stream.read(0, 8);
  return head instanceof Uint8Array ? head : null;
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
