// An XLS for analysis: a sheet's cells, and the workbook's formulas, constants, hidden parts, names, macros and links.
// Nothing here is read in part: a sheet with a record out of its form refuses the reading.

import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ExternalLink,
  HiddenPart,
  Macros,
  OverLimit,
  PackageRefused,
  PartRefused,
  WorkbookRead,
  WorkbookRefusal,
} from "../../contract.ts";
import { Cells } from "../cell-list.ts";
import { tellCompound } from "../detect.ts";
import { OLE_SIGNATURE, type Ole, openOle, pathOf } from "../ole/index.ts";
import { carries } from "../openings.ts";
import { overLimit } from "../package.ts";
import { isOtherFormat } from "../registry.ts";
import { Taken } from "../rows/held.ts";
import type { WalkedCell } from "../sheet.ts";
import { besideOf } from "./beside.ts";
import { type Book, definedNames, malformed, type XlsSheet } from "./book.ts";
import { type CellsAsked, type CellsWalked, survey, walkCells } from "./cells.ts";
import { bookOf, codeOf, objectsOf } from "./file.ts";
import { outsideOf } from "./hyperlink.ts";

/** Whether bytes are a compound file's, by how they begin. */
export const isCompound = (bytes: Uint8Array): boolean => carries(bytes, OLE_SIGNATURE);

type Refusal = PackageRefused | PartRefused | OverLimit;

/** Opens the workbook of a compound file whose bytes are in hand. */
async function open(
  bytes: Uint8Array,
): Promise<{ readonly ok: true; readonly ole: Ole; readonly book: Book } | Refusal> {
  const bound = readBounds.workbook.bytes;
  if (bytes.length > bound.standard) return overLimit(bound.key, bound.standard, bytes.length);
  const ole = await openOle(bytes);
  if (!ole.ok) return ole.code === "not-ole" ? malformed("header") : inHand(ole);
  const told = tellCompound(ole);
  const name = "format" in told ? told.format : told.unread;
  if (name !== "xls")
    return { ok: false, code: "not-a-spreadsheet", detail: isOtherFormat(name) ? name : "legacy-office" };
  const book = await bookOf(ole);
  if (!("sheets" in book)) return inHand(book);
  return book.cut ? malformed(book.part) : { ok: true, ole, book };
}

/** A refusal of bytes in hand, which no source can fail to give. */
function inHand(refusal: { readonly code: string }): PartRefused | OverLimit {
  const known = refusal as PartRefused | OverLimit;
  if (known.code === "over-limit" || "part" in known) return known;
  throw new Error(`a file in hand refused as ${refusal.code}`);
}

/** Walks a sheet whose every cell must be told. */
async function walkWhole(
  book: Book,
  sheet: XlsSheet,
  asked: CellsAsked,
): Promise<CellsWalked | PartRefused | OverLimit> {
  const surveyed = await survey(book, sheet);
  if (!("parts" in surveyed)) return inHand(surveyed);
  if (surveyed.cut || surveyed.misplaced > 0) return malformed(sheet.part);
  const walked = await walkCells(book, sheet, surveyed, asked);
  if (!walked.ok) return inHand(walked);
  return walked.again > 0 ? malformed(sheet.part) : walked;
}

/** Gives the cells of the sheet of this name to `cell` until `stop` answers true. The answer's `sheets` is null, or,
 * where the workbook holds no sheet of the name, how many it holds. */
export async function readXlsSheet(
  bytes: Uint8Array,
  name: string,
  cell: (cell: WalkedCell) => void,
  stop: () => boolean,
): Promise<{ readonly ok: true; readonly sheets: number | null } | Refusal> {
  const opened = await open(bytes);
  if (!opened.ok) return opened;
  const { book } = opened;
  const sheets = book.sheets.filter((s) => s.kind !== "module");
  const sheet = sheets.find((s) => s.name === name);
  if (sheet === undefined) return { ok: true, sheets: sheets.length };
  const walked = await walkWhole(book, sheet, { formulas: false, cell, stop });
  return walked.ok ? { ok: true, sheets: null } : walked;
}

/** Reads a workbook's envelope whole, or refuses. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function readXlsWorkbook(bytes: Uint8Array): Promise<WorkbookRead | WorkbookRefusal> {
  const opened = await open(bytes);
  if (!opened.ok) return opened;
  const { ole, book } = opened;
  const sheets = book.sheets.filter((s) => s.kind !== "module");
  const cells = new Cells();
  const hidden: HiddenPart[] = [];
  const externalLinks: ExternalLink[] = book.links.outside.targets.map((target) => ({
    part: book.part,
    type: "SupBook",
    target,
  }));
  // A few bytes that name a shared formula, a sheet or a file may stand for much text.
  const taken = new Taken();
  for (const sheet of sheets) {
    if (sheet.state !== "visible") hidden.push({ sheet: sheet.name, what: "sheet", state: sheet.state });
    const walked = await walkWhole(book, sheet, {
      formulas: true,
      cell(c) {
        cells.add(sheet.name, c, c.unspelled);
        taken.text((c.formula?.length ?? 0) + (c.text?.length ?? 0));
      },
      stop: () => cells.over() !== null || taken.refusal !== null,
    });
    const over = cells.over() ?? taken.refusal;
    if (over !== null) return over;
    if (!walked.ok) return walked;
    for (const run of walked.hidden) hidden.push({ sheet: sheet.name, ...run });
    const beside = await besideOf(book, sheet, new Taken());
    if (!("links" in beside)) return inHand(beside);
    for (const link of beside.links) {
      const target = outsideOf(link);
      if (target !== null) externalLinks.push({ part: sheet.part, type: "HLink", target });
    }
  }
  const names = definedNames(book, taken).map((n) => ({ ...n, refersTo: n.refersTo ?? "" }));
  if (taken.refusal !== null) return taken.refusal;
  const code = await codeOf(ole, book);
  if (!("length" in code)) return inHand(code);
  const all = <K extends keyof Macros>(key: K): Macros[K][number][] => code.flatMap((m) => [...m[key]]);
  return {
    ok: true,
    format: "xls",
    variant: null,
    sheets: sheets.map(({ name, state }) => ({ name, state })),
    formulas: cells.formulas,
    constants: cells.constants,
    hidden,
    names,
    macros: {
      parts: [
        ...book.sheets.filter((s) => s.kind === "macro").map((s) => s.part),
        ...all("parts"),
        ...objectsOf(ole).flatMap(({ storage, kind }) => (kind === "control" ? [pathOf(storage)] : [])),
      ],
      modules: all("modules"),
      autoRun: all("autoRun"),
      suspicious: all("suspicious"),
      events: [],
      unread: all("unread"),
    },
    externalLinks,
    undetermined: cells.undetermined,
  };
}
