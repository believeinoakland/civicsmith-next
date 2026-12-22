// A workbook's envelope: its formulas beside their cached values, its constants, hidden parts, defined names, macros
// and external links. Nothing is computed, run or followed: a macro project is read for its names, and a link is
// recorded where the file states it.

import { normalizePartName, readVbaProject, walkRels } from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CellUndetermined,
  ConstantCell,
  ExternalLink,
  FormulaCell,
  HiddenPart,
  Macros,
  MacroUnread,
  WorkbookRead,
  WorkbookRefusal,
} from "../contract.ts";
import { cellName } from "./address.ts";
import { walkOds } from "./ods.ts";
import { type Opened, openWorkbook, overLimit } from "./package.ts";
import { isVolatile, type WalkedCell } from "./sheet.ts";
import { readXlsxBook, readXlsxSupport, walkXlsxSheet } from "./xlsx.ts";

/** Gathers a workbook's cells into formulas, constants and undetermined cells, bounded by the workbook's cell limit. */
class Cells {
  readonly formulas: FormulaCell[] = [];
  readonly constants: ConstantCell[] = [];
  readonly undetermined: (CellUndetermined & { readonly sheet: string })[] = [];
  private count = 0;
  add(sheet: string, c: WalkedCell): void {
    this.count++;
    if (this.count > readBounds.workbook.cells.standard) return;
    const cell = cellName(c.row, c.column);
    if (c.formula !== null)
      this.formulas.push({
        sheet,
        cell,
        formula: c.formula,
        cached: c.text,
        cachedKind: c.kind,
        volatile: isVolatile(c.formula),
        array: c.array,
      });
    else if (c.text !== null) this.constants.push({ sheet, cell, value: c.text, kind: c.kind, stored: c.stored });
    if (c.undetermined !== null && c.undetermined !== "formula-uncached")
      this.undetermined.push({ sheet, row: c.row, column: c.column, code: c.undetermined });
  }
  over(): ReturnType<typeof overLimit> | null {
    const bound = readBounds.workbook.cells;
    return this.count > bound.standard ? overLimit(bound.key, bound.standard, this.count) : null;
  }
}

const HYPERLINK = /\/hyperlink$/;

/** The part a relationships part speaks for (`xl/_rels/workbook.xml.rels` → `xl/workbook.xml`); the package root's is
 * the empty name. */
function sourceOfRels(relsPart: string): string {
  const m = /^(.*?)_rels\/(.*)\.rels$/.exec(relsPart);
  return m === null ? relsPart : `${m[1] ?? ""}${m[2] ?? ""}`;
}

/** Reads a workbook's envelope whole, or refuses. */
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
export async function readWorkbook(bytes: Uint8Array): Promise<WorkbookRead | WorkbookRefusal> {
  if (bytes.length === 0) return { ok: false, code: "empty", at: null };
  const opened = await openWorkbook(bytes);
  if (!("container" in opened)) return opened;
  return opened.format === "xlsx" ? readXlsxWorkbook(opened) : readOdsWorkbook(opened);
}

async function readXlsxWorkbook(opened: Opened): Promise<WorkbookRead | WorkbookRefusal> {
  const book = await readXlsxBook(opened);
  if (!("sheets" in book)) return book;
  const parts = book.sheets.flatMap((s) => (s.part === null ? [] : [s.part]));
  const support = await readXlsxSupport(opened, book, parts);
  if (!("dateStyle" in support)) return support;
  const cells = new Cells();
  const hidden: HiddenPart[] = [];
  for (const sheet of book.sheets) {
    if (sheet.state !== "visible") hidden.push({ sheet: sheet.name, what: "sheet", state: sheet.state });
    const walked = await walkXlsxSheet(opened, sheet, support, (c) => cells.add(sheet.name, c));
    if (!("hidden" in walked)) return walked;
    for (const h of walked.hidden) hidden.push({ sheet: sheet.name, ...h });
    const over = cells.over();
    if (over !== null) return over;
  }
  const macros = await xlsxMacros(opened);
  const rels = await walkRels(opened.bytes, opened.container);
  const externalLinks: ExternalLink[] = rels.outbound
    .filter((r) => !HYPERLINK.test(r.type ?? ""))
    .map((r) => ({ part: sourceOfRels(r.part), type: r.type, target: r.target }));
  return {
    ok: true,
    format: "xlsx",
    variant: opened.variant,
    sheets: book.sheets.map((s) => ({ name: s.name, state: s.state })),
    formulas: cells.formulas,
    constants: cells.constants,
    hidden,
    names: book.names,
    macros,
    externalLinks,
    undetermined: cells.undetermined,
  };
}

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// Every part of an XLSX package that holds macros, and each VBA project's names, read as data.
async function xlsxMacros(opened: Opened): Promise<Macros> {
  const parts: string[] = [];
  const modules: string[] = [];
  const autoRun: string[] = [];
  const suspicious: string[] = [];
  const unread: MacroUnread[] = [];
  for (const entry of opened.container.entries) {
    const part = normalizePartName(entry.name);
    if (part.endsWith("/")) continue;
    const last = part.slice(part.lastIndexOf("/") + 1).toLowerCase();
    if (last === "vbaproject.bin") {
      parts.push(part);
      const v = await readVbaProject(opened.bytes, opened.container, part);
      if (v.ok) {
        for (const m of v.modules) if (m.name !== null) modules.push(m.name);
        autoRun.push(...v.autoRun);
        suspicious.push(...v.suspicious);
        for (const u of v.undetermined) unread.push({ part, code: u.code });
      } else unread.push({ part, code: v.code });
    } else if (/^xl\/(macrosheets|activeX)\/[^/]+$/i.test(part) && !part.endsWith(".rels")) parts.push(part);
  }
  return { parts, modules, autoRun, suspicious, events: [], unread };
}

async function readOdsWorkbook(opened: Opened): Promise<WorkbookRead | WorkbookRefusal> {
  const cells = new Cells();
  const walked = await walkOds(opened, (sheet, c) => cells.add(sheet, c));
  if (!("sheets" in walked)) return walked;
  const over = cells.over();
  if (over !== null) return over;
  const hidden: HiddenPart[] = [];
  for (const s of walked.sheets) {
    if (s.state !== "visible") hidden.push({ sheet: s.name, what: "sheet", state: s.state });
    for (const h of walked.hidden.get(s.name) ?? []) hidden.push({ sheet: s.name, ...h });
  }
  const parts: string[] = [];
  for (const entry of opened.container.entries) {
    const part = normalizePartName(entry.name);
    if (/^(Basic|Scripts)\/.+[^/]$/.test(part)) parts.push(part);
  }
  return {
    ok: true,
    format: "ods",
    variant: null,
    sheets: walked.sheets,
    formulas: cells.formulas,
    constants: cells.constants,
    hidden,
    names: walked.names,
    macros: { parts, modules: [], autoRun: [], suspicious: [], events: walked.events, unread: [] },
    externalLinks: walked.links,
    undetermined: cells.undetermined,
  };
}
