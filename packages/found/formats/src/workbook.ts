// A workbook's envelope: its formulas beside their cached values, its constants, hidden parts, defined names, macros
// and external links. Nothing is computed, run or followed: a macro project is read for its names, and a link is
// recorded where the file states it.

import {
  contentTypesPart,
  normalizePartName,
  type Relationship,
  readVbaProject,
} from "@civicsmith/found-formats-container";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  CellUndetermined,
  ConstantCell,
  ExternalLink,
  FormulaCell,
  HiddenPart,
  Macros,
  MacroUnread,
  OverLimit,
  PartRefused,
  WorkbookRead,
  WorkbookRefusal,
} from "../contract.ts";
import { cellName } from "./address.ts";
import { walkOds } from "./ods.ts";
import { malformed, type Opened, openWorkbook, overLimit, structuralText } from "./package.ts";
import { isVolatile, type WalkedCell } from "./sheet.ts";
import { readRels, readXlsxBook, readXlsxSupport, resolveTarget, walkXlsxSheet } from "./xlsx.ts";
import { attr, scanXml } from "./xml.ts";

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
        cachedStored: c.stored,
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

// The relationship types and content types of the parts that hold macros: a VBA project, an Excel 4.0 macro sheet
// (and its international twin), and ActiveX controls.
const VBA_REL = /\/vbaProject$/;
const MACRO_REL = /\/(?:vbaProject|xlMacrosheet|xlIntlMacrosheet|activeXControl|activeXControlBinary)$/;
const VBA_TYPE = "application/vnd.ms-office.vbaProject";
const MACRO_TYPES: ReadonlySet<string> = new Set([
  VBA_TYPE,
  "application/vnd.ms-excel.macrosheet+xml",
  "application/vnd.ms-excel.macrosheet",
  "application/vnd.ms-excel.intlmacrosheet+xml",
  "application/vnd.ms-excel.intlmacrosheet",
  "application/vnd.ms-office.activeX+xml",
  "application/vnd.ms-office.activeX",
]);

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
  const macroSheets: string[] = [];
  for (const sheet of book.sheets) {
    if (sheet.state !== "visible") hidden.push({ sheet: sheet.name, what: "sheet", state: sheet.state });
    const walked = await walkXlsxSheet(opened, sheet, support, (c) => cells.add(sheet.name, c));
    if (!("hidden" in walked)) return walked;
    for (const h of walked.hidden) hidden.push({ sheet: sheet.name, ...h });
    if (walked.root === "macrosheet" && sheet.part !== null) macroSheets.push(sheet.part);
    const over = cells.over();
    if (over !== null) return over;
  }
  const rels = await allRels(opened);
  if (!Array.isArray(rels)) return rels as PartRefused | OverLimit;
  const macros = await xlsxMacros(opened, rels, macroSheets);
  if (!("parts" in macros)) return macros;
  const externalLinks: ExternalLink[] = rels.flatMap((from) =>
    from.relationships
      .filter((r) => r.external)
      .map((r) => ({ part: sourceOfRels(from.part), type: r.type, target: r.target })),
  );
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

type PartRels = { readonly part: string; readonly relationships: readonly Relationship[] };

/** Every relationships part of the package, in directory order, each read whole; one that cannot be read or parsed
 * refuses the workbook, so its links are never an incomplete list. */
// canon:8ghvb1 — Undetermined is a first-class answer
async function allRels(opened: Opened): Promise<PartRels[] | PartRefused | OverLimit> {
  const out: PartRels[] = [];
  for (const entry of opened.container.entries) {
    const part = normalizePartName(entry.name);
    if (!/(?:^|\/)_rels\/[^/]*\.rels$/.test(part)) continue;
    const read = await readRels(opened, part);
    if (!("relationships" in read)) return read;
    out.push({ part, relationships: read.relationships });
  }
  return out;
}

/** The content type of each part the content-types part states: its overrides by name, else its defaults by
 * extension; or its refusal. A package with no content-types part states none. */
async function contentTypes(opened: Opened): Promise<((part: string) => string | null) | PartRefused | OverLimit> {
  const overrides = new Map<string, string>();
  const defaults = new Map<string, string>();
  if (opened.container.byName.has(contentTypesPart)) {
    const xml = await structuralText(opened, contentTypesPart);
    if (typeof xml !== "string") return xml;
    const ok = scanXml(xml, {
      open(name, attrs) {
        const type = attr(attrs, "ContentType");
        if (type === null) return;
        const at = attr(attrs, "PartName");
        const ext = attr(attrs, "Extension");
        if (name === "Override" && at !== null) overrides.set(normalizePartName(at), type);
        else if (name === "Default" && ext !== null) defaults.set(ext.toLowerCase(), type);
      },
      close() {},
      text() {},
    });
    if (!ok) return malformed(contentTypesPart);
  }
  return (part) => overrides.get(part) ?? defaults.get(part.slice(part.lastIndexOf(".") + 1).toLowerCase()) ?? null;
}

// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// Every part of an XLSX package that holds macros, and each VBA project's names, read as data. A part is found by its
// conventional name, its content type, a relationship of a macro type that names it, or, for a sheet the walk read,
// its root element; a VBA project by its name, its content type or its relationship.
async function xlsxMacros(
  opened: Opened,
  rels: readonly PartRels[],
  macroSheets: readonly string[],
): Promise<Macros | PartRefused | OverLimit> {
  const typeOf = await contentTypes(opened);
  if (typeof typeOf !== "function") return typeOf;
  const related = new Set<string>(macroSheets);
  const vbaRelated = new Set<string>();
  for (const from of rels)
    for (const r of from.relationships) {
      if (r.external || r.type === null || !MACRO_REL.test(r.type)) continue;
      const target = resolveTarget(sourceOfRels(from.part), r.target);
      related.add(target);
      if (VBA_REL.test(r.type)) vbaRelated.add(target);
    }
  const parts: string[] = [];
  const modules: string[] = [];
  const autoRun: string[] = [];
  const suspicious: string[] = [];
  const unread: MacroUnread[] = [];
  for (const entry of opened.container.entries) {
    const part = normalizePartName(entry.name);
    if (part.endsWith("/")) continue;
    const last = part.slice(part.lastIndexOf("/") + 1).toLowerCase();
    const type = typeOf(part);
    if (last === "vbaproject.bin" || type === VBA_TYPE || vbaRelated.has(part)) {
      parts.push(part);
      const v = await readVbaProject(opened.bytes, opened.container, part);
      if (v.ok) {
        for (const m of v.modules) if (m.name !== null) modules.push(m.name);
        autoRun.push(...v.autoRun);
        suspicious.push(...v.suspicious);
        for (const u of v.undetermined) unread.push({ part, code: u.code });
      } else unread.push({ part, code: v.code });
    } else if (
      (/^xl\/(macrosheets|activeX)\/[^/]+$/i.test(part) && !part.endsWith(".rels")) ||
      (type !== null && MACRO_TYPES.has(type)) ||
      related.has(part)
    )
      parts.push(part);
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
  // canon:66ax1y — What an OpenDocument reader does not open, stated
  const parts: string[] = [];
  const unread: MacroUnread[] = [];
  for (const entry of opened.container.entries) {
    const part = normalizePartName(entry.name);
    if (/^(Basic|Scripts)\/.+[^/]$/.test(part)) {
      parts.push(part);
      unread.push({ part, code: "macro-not-read" });
    }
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
    macros: { parts, modules: [], autoRun: [], suspicious: [], events: walked.events, unread },
    externalLinks: walked.links,
    undetermined: cells.undetermined,
  };
}
