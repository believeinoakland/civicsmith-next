// An XLS for analysis: a sheet's cells, and the workbook's formulas, constants, hidden parts, names, macros and links.
// Neither answer has a place to say that something is missing from it, but for a cell's own text. So what `openDocument`
// states as unread refuses here: a cell, a link or a stream that is lost, and a name that cannot be read. A note, a
// drawing or a chart is no part of either answer and is not looked at.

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
import { HEAD_BYTES, openBare, tellCompound } from "../detect.ts";
import { OLE_SIGNATURE, type Ole, openOle, pathOf } from "../ole/index.ts";
import { carries } from "../openings.ts";
import { overLimit } from "../package.ts";
import { isOtherFormat } from "../registry.ts";
import { Taken } from "../rows/held.ts";
import { hiddenParts, type WalkedCell } from "../sheet.ts";
import { addTo } from "../units.ts";
import { linksOf } from "./beside.ts";
import { type Book, definedNames, malformed, type XlsSheet } from "./book.ts";
import { type CellsAsked, type CellsWalked, hiddenRuns, type Survey, survey, walkCells } from "./cells.ts";
import { bookOf, codeOf, objectsOf } from "./file.ts";
import { outsideOf } from "./hyperlink.ts";
import type { Outside } from "./links.ts";

const bareOf = (bytes: Uint8Array): Ole | null => openBare(bytes, bytes.subarray(0, HEAD_BYTES));

/** Whether bytes are a file's from before 2007, by how they begin: a compound file's, or an older Word's or Excel's. */
export const isLegacy = (bytes: Uint8Array): boolean => carries(bytes, OLE_SIGNATURE) || bareOf(bytes) !== null;

type Refusal = PackageRefused | PartRefused | OverLimit;

/** Opens the workbook of such a file whose bytes are in hand. */
async function open(
  bytes: Uint8Array,
): Promise<{ readonly ok: true; readonly ole: Ole; readonly book: Book } | Refusal> {
  const bound = readBounds.workbook.bytes;
  if (bytes.length > bound.standard) return overLimit(bound.key, bound.standard, bytes.length);
  const opened = await openOle(bytes);
  if (!opened.ok && opened.code !== "not-ole") return inHand(opened);
  const ole = opened.ok ? opened : bareOf(bytes);
  if (ole === null) return malformed("header");
  const told = tellCompound(ole);
  const name = "format" in told ? told.format : told.unread;
  if (name !== "xls")
    return { ok: false, code: "not-a-spreadsheet", detail: isOtherFormat(name) ? name : "legacy-office" };
  const book = await bookOf(ole);
  if (!("sheets" in book)) return inHand(book);
  if (book.cut) return malformed(book.part);
  // A stream missing from a damaged directory may be the workbook's later form, or its code.
  // canon:8ghvb1 — Undetermined is a first-class answer
  return ole.partial ? malformed("directory") : { ok: true, ole, book };
}

/** A refusal of bytes in hand, which no source can fail to give. */
function inHand(refusal: { readonly code: string }): PartRefused | OverLimit {
  const known = refusal as PartRefused | OverLimit;
  if (known.code === "over-limit" || "part" in known) return known;
  throw new Error(`a file in hand refused as ${refusal.code}`);
}

/** The refusal of a part whose links, or the names in it, could not all be read, or null. */
function linksRefused(links: Outside, rough: number, part: string): PartRefused | null {
  if (links.lost > 0) return malformed(part);
  return rough > 0 ? { ok: false, code: "part-undecodable", part, detail: null } : null;
}

/** Walks a sheet whose every cell must be told, and tells what of it is hidden. */
async function walkWhole(
  book: Book,
  sheet: XlsSheet,
  asked: CellsAsked,
): Promise<(CellsWalked & { readonly hidden: Survey["hidden"] }) | PartRefused | OverLimit> {
  const surveyed = await survey(book, sheet);
  if (!("parts" in surveyed)) return inHand(surveyed);
  if (surveyed.cut || surveyed.lost > 0) return malformed(sheet.part);
  const walked = await walkCells(book, sheet, surveyed, asked);
  if (!walked.ok) return inHand(walked);
  return walked.again > 0 ? malformed(sheet.part) : { ...walked, hidden: surveyed.hidden };
}

/** Gives the cells of the sheets of these names to `cell`, each until `stop` answers true. Of two sheets of one name the
 * first is the one meant. The answer's `sheets` are all the workbook holds, and `why` tells which could not be read. */
export async function readXlsSheets(
  bytes: Uint8Array,
  names: readonly string[],
  cell: (sheet: string, cell: WalkedCell) => void,
  stop: (sheet: string) => boolean,
): Promise<
  | {
      readonly ok: true;
      readonly sheets: readonly { readonly name: string }[];
      readonly why: ReadonlyMap<string, PartRefused | OverLimit>;
    }
  | Refusal
> {
  const opened = await open(bytes);
  if (!opened.ok) return opened;
  const { book } = opened;
  const sheets = book.sheets.filter((s) => s.kind !== "module");
  const why = new Map<string, PartRefused | OverLimit>();
  for (const name of names) {
    const sheet = sheets.find((s) => s.name === name);
    if (sheet === undefined) continue;
    const walked = await walkWhole(book, sheet, {
      formulas: false,
      cell: (c) => cell(name, c),
      stop: () => stop(name),
    });
    if (!walked.ok) why.set(name, walked);
  }
  return { ok: true, sheets, why };
}

/** Reads a workbook's envelope whole, or refuses. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function readXlsWorkbook(bytes: Uint8Array): Promise<WorkbookRead | WorkbookRefusal> {
  const opened = await open(bytes);
  if (!opened.ok) return opened;
  const { ole, book } = opened;
  const refusal = linksRefused(book.links.outside, book.rough + book.roughSheets, book.part);
  if (refusal !== null) return refusal;
  const sheets = book.sheets.filter((s) => s.kind !== "module");
  const cells = new Cells();
  const hidden: HiddenPart[] = [];
  const externalLinks: ExternalLink[] = [];
  const reach = (targets: readonly string[], part: string): void => {
    for (const target of targets) externalLinks.push({ part, type: "SupBook", target });
  };
  reach(book.links.outside.targets, book.part);
  for (const target of book.elsewhere) externalLinks.push({ part: book.part, type: null, target });
  // A few bytes that name a shared formula, a sheet or a file may stand for much text.
  const taken = new Taken();
  for (const sheet of sheets) {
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
    if (walked.hidden.lost > 0) return malformed(sheet.part);
    addTo(hidden, hiddenParts(sheet, hiddenRuns(walked.hidden)));
    const linked = await linksOf(book, sheet, new Taken());
    if (!("links" in linked)) return inHand(linked);
    const { outside } = linked;
    const lost = linked.linksLost > 0 ? malformed(sheet.part) : linksRefused(outside, outside.rough, sheet.part);
    if (lost !== null) return lost;
    reach(outside.targets, sheet.part);
    for (const link of linked.links) {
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
