// An XLSX as a document: each sheet's rows, then what each sheet carries beside them; and its structure. The parts are
// scanned as they come and never held whole, so a sheet's text and the shared strings are all that is kept, and it is
// they that are held to a limit: a sheet of a million rows, which is within the published one, declares more markup than
// an office document's text may. A cell's text is what `readCells` gives for it.

import { containerImages, type Relationship } from "@civicsmith/found-formats-container";
import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentLink, DocumentRefusal, DocumentStructure, EnvelopeRead, Unread } from "../../contract.ts";
import { cellName, corner, GRID_COLUMNS, GRID_ROWS, range } from "../address.ts";
import { activeParts } from "../office/active.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import {
  bytesInFile,
  Gathered,
  hasPart,
  linksUnread,
  partNames,
  readRelationships,
  resolveTarget,
  scanPart,
  scanSidePart,
} from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import type { OfficeFile, OfficeOpened, Section } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { type Element, PartPlaces, refused, rowsPlace, unread } from "../units.ts";
import {
  bookReader,
  type RawCell,
  resolveCell,
  richTextReader,
  sheetReader,
  stylesReader,
  type XlsxSheet,
  type XlsxSupport,
} from "../xlsx.ts";
import { type Attr, attr } from "../xml.ts";
import { headerText, notesReader, type SheetNote, shapesReader } from "./beside.ts";
import { type Block, cellPlace, RowBlocks, type RowCell, usedRange } from "./blocks.ts";
import { lenient } from "./lenient.ts";
import { placeOfReference, SheetNames } from "./names.ts";
import { noteOfEnvelope, sheetFacts } from "./structure.ts";

// The parts that may hold text and that are not opened: charts, diagrams, embedded files, and the copies of other data a
// pivot table, a link to another workbook and a shared workbook's log keep. A threaded comment is not among them: the
// comments part repeats it whole.
const NOT_OPENED =
  /^xl\/(?:charts\/chart[^/]*\.xml|charts\/chartex[^/]*\.xml|diagrams\/data[^/]*\.xml|embeddings\/[^/]+|pivotCache\/pivotCacheRecords[^/]*\.xml|externalLinks\/externalLink[^/]*\.xml|revisions\/revisionLog[^/]*\.xml)$/i;

type NamedPlace = DocumentStructure["named"][number];

const HYPERLINK = /\/hyperlink$/;

/** A link as a sheet's markup states it. */
type SheetLink = { readonly ref: string | null; readonly id: string | null; readonly location: string | null };

/** What a walk of a sheet told, beyond its blocks. */
type Walked = {
  readonly used: string | null;
  readonly headers: readonly { readonly kind: "header" | "footer"; readonly text: string }[];
  readonly links: readonly SheetLink[];
  readonly unread: readonly Unread[];
};

const isRefusal = (x: object): x is DocumentRefusal => "ok" in x && x.ok === false;

/** Whether a part declares more than a structural part may. */
const overStructural = (file: OfficeFile, part: string): number | null => {
  const declared = file.container.byName.get(part)?.uncompressedSize ?? 0;
  return declared > readBounds.office.structural_part_bytes.standard ? declared : null;
};

const holds = (raw: RawCell): boolean => raw.v !== null || raw.f !== null || raw.is !== null;

/** The cells of one row as they are met, given in column order: a cell with no reference stands after the one before
 * it. One whose reference is not a cell of the row, or that states a cell again, has no place and is counted. */
class RowOfCells {
  readonly cells: RowCell[] = [];
  misplaced = 0;
  private readonly row: number;
  private last = 0;
  private sorted = true;
  constructor(row: number) {
    this.row = row;
  }
  add(raw: RawCell, support: XlsxSupport): void {
    const at = raw.ref === null ? null : corner(raw.ref);
    const column = at?.column ?? this.last + 1;
    if (raw.ref === null || at !== null) this.last = column;
    if (!holds(raw)) return;
    if ((raw.ref !== null && at?.row !== this.row) || column > GRID_COLUMNS) {
      this.misplaced++;
      return;
    }
    if (column <= (this.cells.at(-1)?.column ?? 0)) this.sorted = false;
    const { text, undetermined } = resolveCell(raw, this.row, column, null, support);
    this.cells.push({ column, text, undetermined });
  }
  ordered(): readonly RowCell[] {
    if (this.sorted) return this.cells;
    const by = this.cells.sort((a, b) => a.column - b.column);
    const once = by.filter((c, i) => i === 0 || c.column !== by[i - 1]?.column);
    this.misplaced += by.length - once.length;
    return once;
  }
}

const NO_SUPPORT: XlsxSupport = { shared: null, dateStyle: () => false, date1904: false };

/** Walks a sheet's part, giving its blocks to `take`; a sheet that could not be read gives none and says why. */
async function walkSheet(
  file: OfficeFile,
  sheet: XlsxSheet,
  support: XlsxSupport,
  gathered: Gathered,
  wants: { readonly take?: (block: Block) => void; readonly links?: boolean },
): Promise<Walked | DocumentRefusal> {
  const notes: Unread[] = [];
  if (sheet.part === null || !hasPart(file, sheet.part)) {
    notes.push(unread("part-unreadable", { part: sheet.part ?? sheet.name, detail: "part-absent" }));
    return { used: null, headers: [], links: [], unread: notes };
  }
  const { part, name } = sheet;
  const blocks: Block[] = [];
  const used = { row: 0, column: 0 };
  // The lines of a sheet whose text is not asked are not made.
  const rows = wants.take === undefined ? null : new RowBlocks(name, sheet.state !== "visible", gathered);
  const headers: { kind: "header" | "footer"; text: string }[] = [];
  const links: SheetLink[] = [];
  let misplaced = 0;
  let rowNo = 0;
  let row: RowOfCells | null = null;
  const ofRow = sheetReader({
    row(attrs) {
      const r = attr(attrs, "r");
      const given = r === null ? rowNo + 1 : /^[1-9]\d*$/.test(r) ? Number(r) : 0;
      // A row that does not come after the one before it would give two rows one place, so its cells have none.
      row = given > rowNo && given <= GRID_ROWS ? new RowOfCells(given) : null;
      if (row !== null) rowNo = given;
    },
    cell(raw) {
      if (row !== null) row.add(raw, support);
      else if (holds(raw)) misplaced++;
    },
    endRow() {
      if (row === null) return;
      const cells = row.ordered();
      if (cells.length > 0) used.row = rowNo;
      used.column = Math.max(used.column, cells.at(-1)?.column ?? 0);
      const closed = rows?.add(rowNo, cells) ?? null;
      if (closed !== null) blocks.push(closed);
      misplaced += row.misplaced;
      row = null;
    },
    other(local, attrs) {
      if (local !== "hyperlink" || wants.links !== true) return;
      gathered.object();
      links.push({ ref: attr(attrs, "ref"), id: relationshipId(attrs), location: attr(attrs, "location") });
    },
  });
  let header: { readonly name: string; text: string } | null = null;
  const reader = lenient({
    open(local, attrs, self, ns) {
      if (HEADER.test(local) && !self) header = { name: local, text: "" };
      ofRow.open(local, attrs, self, ns);
    },
    close(local, ns) {
      if (header !== null && header.name === local) {
        const text = headerText(header.text);
        if (text !== "") headers.push({ kind: local.endsWith("Header") ? "header" : "footer", text });
        header = null;
      }
      ofRow.close(local, ns);
    },
    text(t) {
      if (header !== null) header.text += t;
      ofRow.text(t);
    },
  });
  const read = await scanSidePart(file, part, reader, notes, gathered);
  if (typeof read !== "boolean") return read;
  if (!read) return { used: null, headers: [], links: [], unread: notes };
  const last = rows?.end() ?? null;
  if (last !== null) blocks.push(last);
  if (gathered.refusal !== null) return gathered.refusal;
  if (wants.take !== undefined)
    for (const block of blocks) {
      wants.take(block);
      notes.push(...block.unread.map((u) => ({ ...u, part })));
    }
  if (misplaced > 0) notes.push(unread("part-malformed", { part, count: misplaced }));
  return { used: usedRange(used), headers, links, unread: notes };
}

const HEADER = /^(?:odd|even|first)(?:Header|Footer)$/;

const relationshipId = (attrs: readonly Attr[]): string | null =>
  attrs.find((a) => a.name.endsWith(":id"))?.value ?? null;

/** Opens an XLSX. */
export async function openXlsx(file: OfficeFile): Promise<OfficeOpened | DocumentRefusal> {
  const relationships = await readRelationships(file);
  if (isRefusal(relationships)) return relationships;
  const related = (from: string, type: RegExp): string[] =>
    (relationships.of.get(from) ?? [])
      .filter((r) => !r.external && type.test(r.type ?? ""))
      .map((r) => resolveTarget(from, r.target));

  // ---- the workbook ----
  const over = overStructural(file, file.mainPart);
  if (over !== null) {
    const { key, standard } = readBounds.office.structural_part_bytes;
    return { ok: false, code: "over-limit", key, limit: standard, size: over };
  }
  const { reader, bookOf } = bookReader(file.mainPart);
  const scan = await scanPart(file, file.mainPart, lenient(reader));
  if (!scan.ok) return scan;
  const targets = new Map<string, string>();
  for (const r of relationships.of.get(file.mainPart) ?? [])
    if (r.id !== null && !r.external) targets.set(r.id, resolveTarget(file.mainPart, r.target));
  const book = bookOf(targets);
  if (!("sheets" in book)) return book;
  const { sheets } = book;
  // A workbook holds at least one sheet, so a part that lists none is not a workbook's.
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (sheets.length === 0) return { ok: false, code: "part-malformed", part: file.mainPart, detail: null };
  const names = new SheetNames(sheets.map((s) => s.name));

  // ---- the parts that hold its text ----
  const stringsPart = related(file.mainPart, /\/sharedStrings$/)[0] ?? "xl/sharedStrings.xml";
  const stylesPart = related(file.mainPart, /\/styles$/)[0] ?? "xl/styles.xml";
  const beside = sheets.map(({ part }) => ({
    comments: part === null ? [] : related(part, /\/comments$/),
    drawings: part === null ? [] : related(part, /\/drawing$/),
  }));
  const opening: Unread[] = [...scan.unread, ...linksUnread(relationships)];
  for (const part of partNames(file)) if (NOT_OPENED.test(part)) opening.push(unread("part-not-opened", { part }));

  let shared: string[] | null = null;
  if (hasPart(file, stringsPart)) {
    const strings: string[] = [];
    const gathered = new Gathered();
    const take = (text: string): void => {
      // A string costs its place in the list too.
      gathered.text(text.length + 8);
      strings.push(kept(text));
    };
    const read = await scanSidePart(file, stringsPart, lenient(richTextReader("si", take)), opening, gathered);
    if (typeof read !== "boolean") return read;
    if (read) shared = strings;
  }
  const formats = stylesReader();
  let dateStyle: XlsxSupport["dateStyle"] = () => false;
  if (overStructural(file, stylesPart) !== null)
    opening.push(unread("part-unreadable", { part: stylesPart, detail: "over-limit" }));
  else if (hasPart(file, stylesPart)) {
    const read = await scanSidePart(file, stylesPart, lenient(formats.reader), opening);
    if (typeof read !== "boolean") return read;
    if (read) dateStyle = formats.dateStyle;
  }
  const support: XlsxSupport = { shared, dateStyle, date1904: book.date1904 };
  const properties = await readProperties(file, relationships);
  if (!properties.ok) return properties;

  // ---- its text ----
  // Each section counts what it gathers by itself, so a section read again, or read alone in a later piece, answers the
  // same.
  const headers = new Map<XlsxSheet, Walked["headers"]>();
  const rowsOf = (sheet: XlsxSheet): Section => ({
    bytes: sheet.part === null ? 0 : bytesInFile(file, sheet.part),
    async read() {
      const elements: Element[] = [];
      const walked = await walkSheet(file, sheet, support, new Gathered(), {
        take: (block) => elements.push(block.element),
      });
      if (isRefusal(walked)) return walked;
      headers.set(sheet, walked.headers);
      return { ok: true, elements, unread: walked.unread };
    },
  });
  const besideOf = (sheet: XlsxSheet, index: number): Section => {
    const { comments, drawings } = beside[index] ?? { comments: [], drawings: [] };
    return {
      bytes: [...comments, ...drawings].reduce((n, part) => n + bytesInFile(file, part), 0),
      async read() {
        const notes: Unread[] = [];
        const elements: Element[] = [];
        const places = new PartPlaces();
        const gathered = new Gathered();
        const hidden = sheet.state !== "visible";
        for (const part of comments) {
          const found = await commentsOf(file, sheet.name, part, notes, gathered);
          if ("ok" in found) return found;
          for (const n of found.comments)
            elements.push({
              kind: "cell-note",
              place: places.place(part, n.at === null ? `${sheet.name} note` : n.at.ref),
              text: n.text,
              hidden,
              anchor: n.at,
            });
        }
        for (const part of drawings) {
          const shapes = shapesReader((text, at) => {
            gathered.object();
            gathered.text(text.length);
            elements.push({
              kind: "text-box",
              place: places.place(part, `${sheet.name} text box`),
              text,
              hidden,
              anchor: at === null ? null : cellPlace(sheet.name, at.row, at.column),
            });
          });
          const from = elements.length;
          const read = await scanSidePart(file, part, shapes, notes, gathered);
          if (typeof read !== "boolean") return read;
          if (!read) elements.length = from;
        }
        if (!headers.has(sheet)) {
          const walked = await walkSheet(file, sheet, NO_SUPPORT, gathered, {});
          if (isRefusal(walked)) return walked;
          headers.set(sheet, walked.headers);
        }
        for (const { kind, text } of headers.get(sheet) ?? [])
          elements.push({ kind, place: places.place(sheet.part ?? sheet.name, `${sheet.name} ${kind}`), text, hidden });
        return { ok: true, elements, unread: notes };
      },
    };
  };

  // ---- what it holds beside its text ----
  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
  const structure = async (): Promise<DocumentStructure | DocumentRefusal> => {
    const missing: Unread[] = [...linksUnread(relationships)];
    if (properties.unread !== null) missing.push(properties.unread);
    const gathered = new Gathered();
    const facts = new Map<string, SheetFacts>();
    const links: DocumentLink[] = [];
    const envelope: EnvelopeRead[] = [];
    const named: NamedPlace[] = [];
    const defined = new Set<string>();
    for (const n of book.names) {
      defined.add(n.name.toLowerCase());
      const place = placeOfReference(n.refersTo, names);
      if (place !== null && place !== "absent") named.push({ name: n.name, place });
    }
    const linked = new Set<string>();
    const made: { readonly sheet: XlsxSheet; readonly link: SheetLink }[] = [];
    for (const [i, sheet] of sheets.entries()) {
      const walked = await walkSheet(file, sheet, NO_SUPPORT, gathered, { links: true });
      if (isRefusal(walked)) return walked;
      facts.set(sheet.name, { formatRows: GRID_ROWS, formatColumns: GRID_COLUMNS, usedRange: walked.used });
      missing.push(...walked.unread);
      for (const link of walked.links) made.push({ sheet, link });
      const tables = await tablesOf(
        file,
        sheet,
        sheet.part === null ? [] : related(sheet.part, /\/table$/),
        names,
        missing,
      );
      if ("ok" in tables) return tables;
      for (const t of tables.tables) {
        defined.add(t.name.toLowerCase());
        named.push(t);
      }
      for (const part of beside[i]?.comments ?? []) {
        const found = await commentsOf(file, sheet.name, part, missing, gathered);
        if ("ok" in found) return found;
        for (const [n, note] of found.comments.entries()) envelope.push(noteOfEnvelope(note, sheet.name, part, n));
      }
    }
    // A table or a name may stand on a later sheet than the link to it, so the links are resolved last.
    for (const { sheet, link } of made) {
      const relationship = (relationships.of.get(sheet.part ?? "") ?? []).find(
        (r) => link.id !== null && r.id === link.id,
      );
      if (relationship !== undefined) linked.add(`${sheet.part}\u0000${relationship.id}`);
      links.push(linkOf(sheet.name, link, relationship ?? null, names, defined));
    }
    for (const [from, list] of relationships.of)
      for (const r of list)
        if (HYPERLINK.test(r.type ?? "") && !linked.has(`${from}\u0000${r.id}`))
          links.push(r.external ? outsideLink(r.target, null) : insideLink(r.target, null, null, names, defined));
    const active = await activeParts(file, relationships, "xl/");
    if (!active.ok) return active;
    const embedded = await embeddedLinks(
      file,
      active.active.flatMap((a) => (a.kind === "object" || a.kind === "embedded-file" ? [a.part] : [])),
      () => null,
    );
    if (!embedded.ok) return embedded;
    const { images, why } = await containerImages(file.source, file.container, "xl/media/", IMAGE_TYPES);
    if (why?.code === "media-part-unreadable" && why.cause === "source-unreadable") return refused("source-unreadable");
    return {
      ok: true,
      facts: sheetFacts(facts, file, images),
      tables: [],
      named,
      images,
      imagesWhy: why,
      links: [...links, ...embedded.links],
      properties: properties.properties,
      envelope,
      active: active.active,
      unread: missing,
    };
  };

  return {
    ok: true,
    title: titleOf(properties.properties?.title ?? null),
    sections: [...sheets.map(rowsOf), ...sheets.map(besideOf)],
    unread: opening,
    structure,
  };
}

// A string cut from a longer one keeps the longer one alive, which is here a whole piece of the part.
const kept = (text: string): string => (text.length < 13 ? text : ` ${text}`.slice(1));

/** The notes on a sheet's cells, those of a part that could not be read stated. */
async function commentsOf(
  file: OfficeFile,
  sheet: string,
  part: string,
  notes: Unread[],
  gathered: Gathered,
): Promise<{ readonly comments: readonly SheetNote[] } | DocumentRefusal> {
  const found: SheetNote[] = [];
  const read = await scanSidePart(
    file,
    part,
    lenient(
      notesReader(sheet, (note) => {
        gathered.object();
        gathered.text(note.text.length);
        found.push(note);
      }),
    ),
    notes,
    gathered,
  );
  return typeof read === "boolean" ? { comments: read ? found : [] } : read;
}

/** The tables of a sheet, each the rectangle its part states. */
async function tablesOf(
  file: OfficeFile,
  sheet: XlsxSheet,
  parts: readonly string[],
  names: SheetNames,
  notes: Unread[],
): Promise<{ readonly tables: readonly NamedPlace[] } | DocumentRefusal> {
  const tables: NamedPlace[] = [];
  for (const part of parts) {
    const read = await scanSidePart(
      file,
      part,
      {
        open(local, attrs) {
          if (local !== "table") return;
          const name = attrs.get("displayName") ?? attrs.get("name");
          const place = placeOfReference(attrs.get("ref") ?? "", names, sheet.name);
          if (name !== null && place !== null && place !== "absent") tables.push({ name, place });
        },
        close() {},
        text() {},
      },
      notes,
    );
    if (typeof read !== "boolean") return read;
  }
  return { tables };
}

/** A link to a place in the workbook, written with its `#` or without: a cell or range, of the sheet `home` where it
 * names none, or a defined name or table. */
function insideLink(
  written: string,
  from: Extent | null,
  home: string | null,
  names: SheetNames,
  defined: ReadonlySet<string>,
): DocumentLink {
  const name = written.replace(/^#/, "");
  const place = placeOfReference(name, names, home);
  if (place === "absent" || (place === null && !name.includes("!") && !defined.has(name.toLowerCase())))
    return { partition: "undetermined", why: "place-absent", target: written, from };
  return { partition: "anchor", name: written, to: place, from };
}

/** A sheet's link. Its place is its cell, or the range it covers. */
// canon:2c79mb — Every link is put in one of four partitions
function linkOf(
  sheet: string,
  link: SheetLink,
  relationship: Relationship | null,
  names: SheetNames,
  defined: ReadonlySet<string>,
): DocumentLink {
  const r = link.ref === null ? null : range(link.ref);
  const from =
    r === null
      ? null
      : r.r1 === r.r2 && r.c1 === r.c2
        ? cellPlace(sheet, r.r1, r.c1)
        : rowsPlace(sheet, `${cellName(r.r1, r.c1)}:${cellName(r.r2, r.c2)}`);
  if (relationship?.external === true) {
    // A program keeps what follows the `#` of an address apart from it.
    const { target } = relationship;
    return outsideLink(link.location === null || target.includes("#") ? target : `${target}#${link.location}`, from);
  }
  const written = link.id !== null ? (relationship?.target ?? null) : link.location;
  if (written === null || (link.id !== null && !written.startsWith("#")))
    return { partition: "undetermined", why: "target-absent", target: written ?? link.id, from };
  return insideLink(written, from, sheet, names, defined);
}
