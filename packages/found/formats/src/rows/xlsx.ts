// An XLSX as a document: each sheet's rows, then what each sheet carries beside them; and its structure. The parts are
// scanned as they come and never held whole: a window of a sheet's text and the shared strings are all that is kept
// (`held.ts`). A sheet's markup is held only to the archive's limits, since a sheet of a million rows, which is within
// the published one, declares more than an office document's text may. A cell's text is what `readCells` gives for it.

import { containerImages, type Relationship } from "@civicsmith/found-formats-container";
import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentLink, DocumentRefusal, DocumentStructure, EnvelopeRead, Unread } from "../../contract.ts";
import { cellName, corner, GRID_COLUMNS, GRID_ROWS, range } from "../address.ts";
import { activeParts } from "../office/active.ts";
import { draws, graphicParts, readGraphic } from "../office/graphics.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import {
  bytesInFile,
  hasPart,
  linksUnread,
  partNames,
  type Relationships,
  readRelationships,
  resolveTarget,
  sameName,
  scanPart,
} from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import type { OfficeFile, OfficeOpened, Section, SectionRead } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { type Element, PartPlaces, refused, rowsPlace, stating, unread } from "../units.ts";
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
import { type DrawnAt, headerPictured, headerText, notesReader, type SheetNote, shapesReader } from "./beside.ts";
import { type Block, cellPlace, RowBlocks, type RowCell, usedRange } from "./blocks.ts";
import { Hand, kept, lostPart, refusesPart, rowSections, StringTable, scanSide, symbolsOf, Taken } from "./held.ts";
import { lenient } from "./lenient.ts";
import { placeOfReference, SheetNames } from "./names.ts";
import { noteOfEnvelope, sheetFacts } from "./structure.ts";

// The parts that may hold text and that are not opened: embedded files, and the copies of other data a
// pivot table, a link to another workbook and a shared workbook's log keep. A threaded comment is not among them: the
// comments part repeats it whole. Each is known by the relationship that names it, as a program reaches it, wherever it
// stands; and by its place, for one no relationship names.
const NOT_OPENED_BY_RELATIONSHIP = /\/(?:oleObject|package|pivotCacheRecords|externalLink|revisionLog)$/;
const NOT_OPENED =
  /^xl\/(?:embeddings\/[^/]+|pivotCache\/pivotCacheRecords[^/]*\.xml|externalLinks\/externalLink[^/]*\.xml|revisions\/revisionLog[^/]*\.xml)$/i;

/** The parts of the package that may hold text and are not opened, in its order. */
// canon:8ghvb1 — Undetermined is a first-class answer
function notOpened(file: OfficeFile, relationships: Relationships): readonly string[] {
  const named = new Set<string>();
  for (const [from, list] of relationships.of)
    for (const r of list)
      if (!r.external && NOT_OPENED_BY_RELATIONSHIP.test(r.type ?? ""))
        named.add(sameName(resolveTarget(from, r.target)));
  return partNames(file).filter((part) => NOT_OPENED.test(part) || named.has(sameName(part)));
}

type NamedPlace = DocumentStructure["named"][number];

/** The parts of the values a cell holds that are more than its text. */
const IN_CELLS = /^xl\/richData\//i;

const HYPERLINK = /\/hyperlink$/;

/** A link as a sheet's markup states it. */
type SheetLink = { readonly ref: string | null; readonly id: string | null; readonly location: string | null };

/** What a walk of a sheet told, beyond its blocks; `lost` is why the sheet could not be read, and then the blocks given
 * are not its rows. */
type Walked = {
  readonly lost: DocumentRefusal | null;
  readonly used: string | null;
  readonly headers: readonly { readonly kind: "header" | "footer"; readonly text: string }[];
  readonly links: readonly SheetLink[];
  readonly unread: readonly Unread[];
};

const isRefusal = (x: object): x is DocumentRefusal => "ok" in x && x.ok === false;

const declaredBytes = (file: OfficeFile, part: string): number =>
  file.container.byName.get(part)?.uncompressedSize ?? 0;

/** What a part declares, when that is more than a structural part may. */
const overStructural = (file: OfficeFile, part: string): number | null => {
  const declared = declaredBytes(file, part);
  return declared > readBounds.office.structural_part_bytes.standard ? declared : null;
};

const holds = (raw: RawCell): boolean => raw.v !== null || raw.f !== null || raw.is !== null;

/** The cells of one row as they are met, given in column order: a cell with no reference stands after the one before
 * it. One whose reference is not a cell of the row, or that states a cell again, has no place and is counted. */
class RowOfCells {
  readonly cells: RowCell[] = [];
  misplaced = 0;
  private readonly row: number;
  private readonly hand: Hand;
  private last = 0;
  // The columns met, once a cell stands before another.
  private met: Set<number> | null = null;
  constructor(row: number, hand: Hand) {
    this.row = row;
    this.hand = hand;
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
    if (column <= (this.cells.at(-1)?.column ?? 0)) this.met ??= new Set(this.cells.map((c) => c.column));
    if (this.met?.has(column)) {
      this.misplaced++;
      return;
    }
    this.met?.add(column);
    const { text, undetermined } = resolveCell(raw, this.row, column, null, support);
    this.hand.add(text?.length);
    this.cells.push({ column, text: text === null || raw.t === "s" ? text : kept(text), undetermined });
  }
  ordered(): readonly RowCell[] {
    return this.met === null ? this.cells : this.cells.sort((a, b) => a.column - b.column);
  }
}

const NO_SUPPORT: XlsxSupport = { shared: null, dateStyle: () => false, date1904: false };

/** Walks a sheet's part, giving its blocks to `take` as each is whole; a sheet that could not be read says why. */
async function walkSheet(
  file: OfficeFile,
  sheet: XlsxSheet,
  support: XlsxSupport,
  taken: Taken,
  wants: { readonly take?: (block: Block) => void; readonly links?: boolean },
): Promise<Walked | DocumentRefusal> {
  const unreadable = (lost: DocumentRefusal, part: string): Walked => ({
    lost,
    used: null,
    headers: [],
    links: [],
    unread: [lostPart(lost, part)],
  });
  const { part, name } = sheet;
  if (part === null || !hasPart(file, part)) {
    const absent = part ?? name;
    return unreadable({ ok: false, code: "part-unreadable", part: absent, detail: "part-absent" }, absent);
  }
  const used = { row: 0, column: 0 };
  // The lines of a sheet whose text is not asked are not made.
  const rows = wants.take === undefined ? null : new RowBlocks(name, sheet.state !== "visible", taken);
  const headers: { kind: "header" | "footer"; text: string }[] = [];
  const links: SheetLink[] = [];
  let misplaced = 0;
  let rowNo = 0;
  let row: RowOfCells | null = null;
  const cellInHand = new Hand(taken);
  const rowInHand = new Hand(taken);
  const endRow = (): void => {
    if (row === null) return;
    const cells = row.ordered();
    if (cells.length > 0) used.row = rowNo;
    used.column = Math.max(used.column, cells.at(-1)?.column ?? 0);
    const closed = rows?.add(rowNo, cells) ?? null;
    if (closed !== null) wants.take?.(closed);
    misplaced += row.misplaced;
    row = null;
  };
  const ofRow = sheetReader({
    formulas: false,
    hold: (chars) => cellInHand.add(chars),
    row(attrs) {
      const r = attr(attrs, "r");
      const given = r === null ? rowNo + 1 : /^[1-9]\d*$/.test(r) ? Number(r) : 0;
      // A row that does not come after the one before it would give two rows one place, so its cells have none.
      rowInHand.empty();
      row = given > rowNo && given <= GRID_ROWS ? new RowOfCells(given, rowInHand) : null;
      if (row !== null) rowNo = given;
    },
    cell(raw) {
      if (row !== null) row.add(raw, support);
      else if (holds(raw)) misplaced++;
      cellInHand.empty();
    },
    endRow,
    other(local, attrs) {
      if (local !== "hyperlink" || wants.links !== true) return;
      const link = { ref: attr(attrs, "ref"), id: relationshipId(attrs), location: attr(attrs, "location") };
      taken.keep(link.ref, link.id, link.location);
      links.push(link);
    },
  });
  let header: { readonly name: string; text: string } | null = null;
  // The pictures the sheet's headers and footers show, and the one behind its cells.
  let pictures = 0;
  // The headers and footers told, by their kinds and as written: a person's own view of the sheet states them again.
  const stated = new Set<string>();
  const headerInHand = new Hand(taken);
  const reader = lenient({
    open(local, attrs, self, ns) {
      if (HEADER.test(local) && !self) header = { name: local, text: "" };
      if (local === "picture") pictures++;
      ofRow.open(local, attrs, self, ns);
    },
    close(local, ns) {
      if (header !== null && header.name === local) {
        const written = kept(`${local} ${header.text}`);
        const again = stated.has(written);
        const text = again ? "" : headerText(header.text);
        if (!again && headerPictured(header.text)) pictures++;
        headerInHand.empty();
        if (!again) {
          taken.keep(written);
          stated.add(written);
        }
        if (text !== "") {
          taken.keep(text);
          headers.push({ kind: local.endsWith("Header") ? "header" : "footer", text: kept(text) });
        }
        header = null;
      }
      ofRow.close(local, ns);
    },
    text(t) {
      if (header !== null) {
        headerInHand.add(t.length);
        header.text += t;
      }
      ofRow.text(t);
    },
  });
  const scan = await scanPart(file, part, reader, taken);
  if (!scan.ok) {
    if (taken.refusal !== null || !refusesPart(scan)) return scan;
    return unreadable(scan, part);
  }
  const notes: Unread[] = [...scan.unread];
  // A row the part's end cuts, or that its markup never closes, holds the cells that were whole.
  if (row !== null) {
    endRow();
    if (!notes.some((u) => u.code === "markup-unterminated")) notes.push(unread("markup-unterminated", { part }));
  }
  const last = rows?.end() ?? null;
  if (last !== null) wants.take?.(last);
  if (taken.refusal !== null) return taken.refusal;
  if (misplaced > 0) notes.push(unread("part-malformed", { part, count: misplaced }));
  if (pictures > 0) notes.push(unread("picture-unread", { part, count: pictures }));
  return { lost: null, used: usedRange(used), headers, links, unread: notes };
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
  const graphics = graphicParts(file, relationships);
  const opening: Unread[] = [...scan.unread, ...linksUnread(relationships)];
  for (const part of notOpened(file, relationships)) opening.push(unread("part-not-opened", { part }));
  // A picture placed inside a cell is a value of a newer form, whose own part lists the pictures by relationship.
  for (const [part, list] of relationships.of) {
    const pictures = IN_CELLS.test(part) ? list.filter((r) => /\/image$/.test(r.type ?? "")).length : 0;
    if (pictures > 0) opening.push(unread("picture-unread", { part, count: pictures }));
  }

  let shared: StringTable | null = null;
  if (hasPart(file, stringsPart)) {
    const taken = new Taken();
    const strings = new StringTable(taken);
    const hand = new Hand(taken);
    const take = (text: string): void => {
      hand.empty();
      strings.add(text);
    };
    const reader = lenient(richTextReader("si", take, (chars) => hand.add(chars)));
    const read = await scanSide(file, stringsPart, reader, opening, taken);
    if (typeof read !== "boolean") return read;
    if (read) shared = strings.end();
    if (taken.refusal !== null) return taken.refusal;
  }
  const formats = stylesReader();
  let dateStyle: XlsxSupport["dateStyle"] = () => false;
  if (overStructural(file, stylesPart) !== null)
    opening.push(unread("part-unreadable", { part: stylesPart, detail: "over-limit" }));
  else if (hasPart(file, stylesPart)) {
    const read = await scanSide(file, stylesPart, lenient(formats.reader), opening);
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
  const rowsOf = (sheet: XlsxSheet): Section[] => {
    const { part } = sheet;
    const sizes = part === null ? { markup: 0, bytes: 0 } : sizesOf(file, part);
    return rowSections({ name: part, ...sizes }, async (taken, take) => {
      const walked = await walkSheet(file, sheet, support, taken, { take });
      if (isRefusal(walked)) return walked;
      if (walked.lost !== null) {
        const none = await noneRead();
        if (none !== null) return none;
      } else someRead = true;
      headers.set(sheet, walked.headers);
      return { unread: walked.unread, lost: walked.lost !== null };
    });
  };
  // Whether a sheet of the workbook could be read.
  let someRead = false;
  /** The refusal of a workbook none of whose sheets can be read, by what lost its first; else null. */
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  const noneRead = async (): Promise<DocumentRefusal | null> => {
    let first: DocumentRefusal | null = null;
    for (const sheet of sheets) {
      if (someRead) return null;
      const walked = await walkSheet(file, sheet, NO_SUPPORT, new Taken(), {});
      // One whose own reading a limit refuses says so when it is read.
      if (isRefusal(walked) && !refusesPart(walked)) return walked;
      if (isRefusal(walked) || walked.lost === null) someRead = true;
      else first ??= walked.lost;
    }
    return someRead ? null : first;
  };
  const besideOf = (sheet: XlsxSheet, index: number): Section => {
    const { comments, drawings } = beside[index] ?? { comments: [], drawings: [] };
    return {
      bytes: [...comments, ...drawings].reduce((n, part) => n + bytesInFile(file, part), 0),
      async read() {
        const notes: Unread[] = [];
        const elements: Element[] = [];
        const places = new PartPlaces();
        const taken = new Taken();
        const hidden = sheet.state !== "visible";
        for (const part of comments) {
          const found = await commentsOf(file, sheet.name, part, notes, taken);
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
          const pictures: Partial<Unread>[] = [];
          const shapes = shapesReader(
            taken,
            (kind, text, at) => {
              taken.keep(text);
              elements.push({
                kind,
                place: places.place(part, `${sheet.name} ${kind === "text-box" ? "text box" : "picture"}`),
                text,
                hidden: hidden || at.hidden,
                anchor: cellAt(sheet, at),
              });
            },
            undefined,
            (at) => pictures.push({ part, at: cellAt(sheet, at) }),
          );
          const from = elements.length;
          const read = await scanSide(file, part, shapes, notes, taken);
          if (typeof read !== "boolean") return read;
          if (!read) elements.length = from;
          else notes.push(...stating("picture-unread", pictures));
        }
        if (!headers.has(sheet)) {
          const walked = await walkSheet(file, sheet, NO_SUPPORT, taken, {});
          if (isRefusal(walked)) return walked;
          headers.set(sheet, walked.headers);
        }
        for (const { kind, text } of headers.get(sheet) ?? [])
          elements.push({ kind, place: places.place(sheet.part ?? sheet.name, `${sheet.name} ${kind}`), text, hidden });
        notes.push(...symbolsOf(sheet.part, elements));
        return { ok: true, elements, unread: notes };
      },
    };
  };

  type Drawn = { readonly sheet: XlsxSheet; readonly at: DrawnAt };
  // Where each chart and diagram is first drawn, by its part's name, told by the drawings of all the sheets together.
  let drawings: ReadonlyMap<string, Drawn> | null = null;
  const drawnAt = async (): Promise<ReadonlyMap<string, Drawn> | DocumentRefusal> => {
    if (drawings !== null) return drawings;
    const found = new Map<string, Drawn>();
    // What a part draws, at a place told by the id of the relationship that leads there, or at none.
    const leads = (from: string, sheet: XlsxSheet, at: (id: string) => DrawnAt): void => {
      for (const r of relationships.of.get(from) ?? []) {
        if (!draws(r)) continue;
        const target = sameName(resolveTarget(from, r.target));
        if (found.has(target)) continue;
        const drawn = { sheet, at: at(r.id ?? "") };
        found.set(target, drawn);
        // The shapes a chart carries are where it is.
        const own = names.get(target);
        if (own !== undefined) leads(own, sheet, () => drawn.at);
      }
    };
    const names = new Map(graphics.map((part) => [sameName(part), part]));
    for (const [i, sheet] of sheets.entries())
      for (const part of beside[i]?.drawings ?? []) {
        const uses = new Map<string, DrawnAt>();
        const taken = new Taken();
        const reader = shapesReader(
          taken,
          () => {},
          (id, at) => {
            if (uses.has(id)) return;
            taken.keep(id);
            uses.set(kept(id), at);
          },
        );
        // What of the drawing is not read is stated with its sheet.
        const read = await scanSide(file, part, reader, [], taken);
        if (typeof read !== "boolean") return read;
        leads(part, sheet, (id) => uses.get(id) ?? { corner: null, hidden: false });
      }
    drawings = found;
    return found;
  };
  const readDrawing = async (part: string): Promise<SectionRead | DocumentRefusal> => {
    const all = await drawnAt();
    if ("ok" in all) return all;
    const on = all.get(sameName(part));
    const lost: Unread[] = [];
    const read = await readGraphic(file, part, lost);
    if (!read.ok) return read;
    const anchor = on === undefined ? null : cellAt(on.sheet, on.at);
    const hidden = on !== undefined && (on.at.hidden || on.sheet.state !== "visible");
    const place = new PartPlaces().place(part, null);
    return {
      ok: true,
      elements: [{ kind: "graphic-text", place, text: read.text, hidden, anchor }],
      unread: lost.map((u) => ({ ...u, at: anchor })),
    };
  };
  const graphicOf = (part: string): Section => ({ bytes: bytesInFile(file, part), read: () => readDrawing(part) });

  // ---- what it holds beside its text ----
  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
  const structure = async (): Promise<DocumentStructure | DocumentRefusal> => {
    const missing: Unread[] = [...linksUnread(relationships)];
    if (properties.unread !== null) missing.push(properties.unread);
    const taken = new Taken();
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
      const walked = await walkSheet(file, sheet, NO_SUPPORT, taken, { links: true });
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
        taken,
      );
      if ("ok" in tables) return tables;
      for (const t of tables.tables) {
        defined.add(t.name.toLowerCase());
        named.push(t);
      }
      for (const part of beside[i]?.comments ?? []) {
        const found = await commentsOf(file, sheet.name, part, missing, taken);
        if ("ok" in found) return found;
        for (const [n, note] of found.comments.entries()) envelope.push(noteOfEnvelope(note, sheet.name, part, n));
      }
    }
    for (const part of graphics) {
      const read = await readDrawing(part);
      if (!read.ok) return read;
      missing.push(...read.unread);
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
    sections: [...sheets.flatMap(rowsOf), ...sheets.map(besideOf), ...graphics.map(graphicOf)],
    unread: opening,
    structure,
  };
}

/** The cell something is drawn at, or null for none. */
const cellAt = (sheet: XlsxSheet, { corner }: DrawnAt): Extent | null =>
  corner === null ? null : cellPlace(sheet.name, corner.row, corner.column);

/** What a part takes in the file, and the most characters its markup may hold, which is its bytes unpacked. */
const sizesOf = (file: OfficeFile, part: string) => ({
  markup: declaredBytes(file, part),
  bytes: bytesInFile(file, part),
});

/** The notes on a sheet's cells, those of a part that could not be read stated. */
async function commentsOf(
  file: OfficeFile,
  sheet: string,
  part: string,
  notes: Unread[],
  taken: Taken,
): Promise<{ readonly comments: readonly SheetNote[] } | DocumentRefusal> {
  const found: SheetNote[] = [];
  const reader = notesReader(sheet, taken, (note) => {
    taken.keep(note.text);
    found.push(note);
  });
  const read = await scanSide(file, part, lenient(reader), notes, taken);
  return typeof read === "boolean" ? { comments: read ? found : [] } : read;
}

/** The tables of a sheet, each the rectangle its part states. */
async function tablesOf(
  file: OfficeFile,
  sheet: XlsxSheet,
  parts: readonly string[],
  names: SheetNames,
  notes: Unread[],
  taken: Taken,
): Promise<{ readonly tables: readonly NamedPlace[] } | DocumentRefusal> {
  const tables: NamedPlace[] = [];
  for (const part of parts) {
    const read = await scanSide(
      file,
      part,
      {
        open(local, attrs) {
          if (local !== "table") return;
          const name = attrs.get("displayName") ?? attrs.get("name");
          const place = placeOfReference(attrs.get("ref") ?? "", names, sheet.name);
          if (name === null || place === null || place === "absent") return;
          taken.keep(name);
          tables.push({ name, place });
        },
        close() {},
        text() {},
      },
      notes,
      taken,
    );
    if (typeof read !== "boolean") return read;
  }
  return { tables };
}

/** A link to a place in the workbook, written with its `#` or without: a cell or range, of the sheet `home` where it
 * names none, or a defined name or table. */
export function insideLink(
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
