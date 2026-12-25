// An XLSX as a document: each sheet's rows, then what each sheet carries beside them; and its structure. The parts are
// scanned as they come and never held whole: a window of a sheet's text and the shared strings are all that is kept
// (`held.ts`). A sheet's markup is held only to the archive's limits, since a sheet of a million rows, which is within
// the published one, declares more than an office document's text may. A cell's text is what `readCells` gives for it.

import { containerImages, type Relationship } from "@civicsmith/found-formats-container";
import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type { DocumentLink, DocumentRefusal, DocumentStructure, EnvelopeRead, Unread } from "../../contract.ts";
import { cellName, corner, GRID_COLUMNS, GRID_ROWS, range } from "../address.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { activeParts } from "../office/active.ts";
import { draws, graphicParts, readGraphic } from "../office/graphics.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import {
  bytesInFile,
  hasPart,
  linksFrom,
  linksOf,
  linksUnread,
  partNames,
  type Relationships,
  readRelationships,
  resolveTarget,
  sameName,
  scanPart,
} from "../office/parts.ts";
import { readProperties, titleOf } from "../office/properties.ts";
import { stretchBy } from "../office/stretch.ts";
import { malformed } from "../package.ts";
import type { OfficeFile, OfficeOpened, Section, SectionRead } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { type HiddenRun, hiddenParts } from "../sheet.ts";
import type { StructureStretch } from "../structure.ts";
import {
  addTo,
  type Element,
  ofNoText,
  PartPlaces,
  refused,
  restedOn,
  rowsPlace,
  STATED,
  stating,
  unread,
} from "../units.ts";
import {
  bookReader,
  isSheetRoot,
  type RawCell,
  resolveCell,
  richTextReader,
  sheetReader,
  stylesReader,
  XlsxHidden,
  type XlsxSheet,
  type XlsxSupport,
} from "../xlsx.ts";
import { type Attr, attr } from "../xml.ts";
import { type DrawnAt, headerPictured, headerText, notesReader, type SheetNote, shapesReader } from "./beside.ts";
import { type Block, cellPlace, RowBlocks, type RowCell, usedRange } from "./blocks.ts";
import {
  Hand,
  kept,
  lostPart,
  PagedStrings,
  type RowsWalked,
  refusesPart,
  rowSections,
  StringTable,
  scanSide,
  symbolsOf,
  Taken,
} from "./held.ts";
import { lenient } from "./lenient.ts";
import { placeOfReference, SheetNames } from "./names.ts";
import { hiddenOfEnvelope, noteOfEnvelope, sheetFacts } from "./structure.ts";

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

const EVERY = { from: 0, to: Number.POSITIVE_INFINITY };
const NONE = { from: 0, to: 0 };

type NamedPlace = DocumentStructure["named"][number];

/** The parts of the values a cell holds that are more than its text. */
const IN_CELLS = /^xl\/richData\//i;

const HYPERLINK = /\/hyperlink$/;

/** A link as a sheet's markup states it. */
type SheetLink = { readonly ref: string | null; readonly id: string | null; readonly location: string | null };

/** Which of a sheet's hidden runs and links a walk keeps, by their number among them all, from `from` up to `to` and
 * without it; `ids` are its relationships', and `progress` counts them as they pass. A sheet, as what
 * stands beside its cells, may hold more than can be kept at once, and is then read again for each stretch. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
type Reach = {
  readonly from: number;
  readonly to: number;
  readonly ids: ReadonlySet<string>;
  readonly progress: { items: number };
};

/** What a walk of a sheet told, beyond its blocks; `lost` is why the sheet could not be read, and then the blocks given
 * are not its rows. */
type Walked = {
  /** The relationships its links are made by. */
  readonly ids: ReadonlySet<string>;
  readonly lost: DocumentRefusal | null;
  readonly used: string | null;
  readonly headers: readonly { readonly kind: "header" | "footer"; readonly text: string }[];
  readonly links: readonly SheetLink[];
  readonly hidden: readonly HiddenRun[];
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

/** Walks a sheet's part, giving its blocks to `take` as each is whole, and telling `ended` of each row after the block it
 * closed; a sheet that could not be read says why. */
async function walkSheet(
  file: OfficeFile,
  sheet: XlsxSheet,
  support: XlsxSupport,
  taken: Taken,
  wants: { readonly take?: (block: Block) => void; readonly ended?: () => void; readonly reach?: Reach },
): Promise<Walked | DocumentRefusal> {
  const unreadable = (lost: DocumentRefusal, part: string): Walked => ({
    lost,
    ids: new Set(),
    used: null,
    headers: [],
    links: [],
    hidden: [],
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
  const ids = new Set<string>();
  let misplaced = 0;
  let rowNo = 0;
  let row: RowOfCells | null = null;
  const { reach } = wants;
  /** Whether the next hidden run or link is one to keep. */
  const asks = ({ from, to, progress }: Reach): boolean => {
    const n = progress.items++;
    return n >= from && n < to;
  };
  const hidden: HiddenRun[] = [];
  const hides =
    reach === undefined
      ? null
      : new XlsxHidden((run) => {
          if (!asks(reach)) return;
          taken.keep();
          hidden.push(run);
        });
  const cellInHand = new Hand(taken);
  const rowInHand = new Hand(taken);
  const endRow = (): void => {
    if (row === null) return;
    const cells = row.ordered();
    if (cells.length > 0) used.row = rowNo;
    used.column = Math.max(used.column, cells.at(-1)?.column ?? 0);
    const closed = rows?.add(rowNo, cells) ?? null;
    if (closed !== null) wants.take?.(closed);
    wants.ended?.();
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
      if (local !== "hyperlink" || reach === undefined) return;
      const own = (text: string | null): string | null => (text === null ? null : kept(text));
      const id = own(relationshipId(attrs));
      if (id !== null && reach.ids.has(id)) ids.add(id);
      if (!asks(reach)) return;
      const link = { ref: own(attr(attrs, "ref")), id, location: own(attr(attrs, "location")) };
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
  let root: string | null = null;
  const reader = lenient({
    open(local, attrs, self, ns) {
      root ??= local;
      if (HEADER.test(local) && !self) header = { name: local, text: "" };
      if (local === "picture") pictures++;
      hides?.open(local, attrs);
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
      hides?.close(local);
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
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (!isSheetRoot(root)) return unreadable(malformed(part), part);
  hides?.end();
  const notes: Unread[] = [...scan.unread];
  // A row the part's end cuts, or that its markup never closes, holds the cells that were whole.
  if (row !== null) {
    endRow();
    if (!notes.some((u) => u.code === "markup-unterminated")) notes.push(unread("markup-unterminated", true, { part }));
  }
  const last = rows?.end() ?? null;
  if (last !== null) wants.take?.(last);
  if (taken.refusal !== null) return taken.refusal;
  if (misplaced > 0) notes.push(unread("part-malformed", true, { part, count: misplaced }));
  if (pictures > 0) notes.push(unread("picture-unread", true, { part, count: pictures }));
  const { lost = 0 } = hides ?? {};
  // canon:8ghvb1 — Undetermined is a first-class answer
  if (lost > 0) notes.push(unread("part-malformed", false, { part, count: lost, misses: ["envelope"] }));
  return { lost: null, used: usedRange(used), headers, links, hidden, ids, unread: notes };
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
  for (const part of notOpened(file, relationships)) opening.push(unread("part-not-opened", true, { part }));
  // A picture placed inside a cell is a value of a newer form, whose own part lists the pictures by relationship.
  for (const [part, list] of relationships.of) {
    const pictures = IN_CELLS.test(part) ? list.filter((r) => /\/image$/.test(r.type ?? "")).length : 0;
    if (pictures > 0) opening.push(unread("picture-unread", true, { part, count: pictures }));
  }

  /** Gives each shared string to `add`, and answers whether they could be read. */
  const eachString = (
    add: (text: string) => void,
    taken: Taken,
    into: Unread[],
  ): Promise<boolean | DocumentRefusal> => {
    const hand = new Hand(taken);
    const take = (text: string): void => {
      hand.empty();
      add(text);
    };
    const reader = lenient(richTextReader("si", take, (chars) => hand.add(chars)));
    return scanSide(file, stringsPart, reader, into, taken);
  };
  /** The strings, all of them held; null for a part that could not be read; `over` where they are more than are held. */
  const allStrings = async (): Promise<StringTable | DocumentRefusal | "over" | null> => {
    const taken = new Taken();
    const strings = new StringTable(taken);
    const notes: Unread[] = [];
    const read = await eachString((text) => strings.add(text), taken, notes);
    if (taken.refusal !== null) return "over";
    opening.push(...notes.map(restedOn));
    return typeof read !== "boolean" ? read : read ? strings.end() : null;
  };
  /** The sizes of the strings, whose texts are read as they are needed. */
  const pagedStrings = async (): Promise<PagedStrings | DocumentRefusal | null> => {
    const taken = new Taken();
    const strings = new PagedStrings(taken);
    const notes: Unread[] = [];
    const read = await eachString((text) => strings.add(text), taken, notes);
    opening.push(...notes.map(restedOn));
    return typeof read !== "boolean" ? read : read ? strings : null;
  };
  let shared: StringTable | PagedStrings | null = null;
  let paged: Parameters<typeof rowSections>[2] = null;
  if (hasPart(file, stringsPart)) {
    const all = await allStrings();
    const strings = all === "over" ? await pagedStrings() : all;
    if (strings !== null && isRefusal(strings)) return strings;
    shared = strings;
    if (strings instanceof PagedStrings)
      paged = {
        strings,
        fill: async () => {
          const read = await eachString(strings.filling(), new Taken(), []);
          return typeof read === "boolean" ? null : read;
        },
      };
  }
  // Without its styles a date is given as its number, which is not what the sheet shows.
  const formats = stylesReader();
  let dateStyle: XlsxSupport["dateStyle"] = () => false;
  if (overStructural(file, stylesPart) !== null)
    opening.push(restedOn(unread("part-unreadable", true, { part: stylesPart, detail: "over-limit" })));
  else if (hasPart(file, stylesPart)) {
    const notes: Unread[] = [];
    const read = await scanSide(file, stylesPart, lenient(formats.reader), notes);
    if (typeof read !== "boolean") return read;
    opening.push(...notes.map(restedOn));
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
    const walk = async (taken: Taken, take: (block: Block) => void): Promise<RowsWalked | DocumentRefusal> => {
      const ended = (): void => paged?.strings.rowEnds();
      const walked = await walkSheet(file, sheet, support, taken, { take, ended });
      if (isRefusal(walked)) return walked;
      if (walked.lost !== null) {
        const none = await noneRead();
        if (none !== null) return none;
      } else someRead = true;
      headers.set(sheet, walked.headers);
      return { unread: walked.unread, lost: walked.lost !== null };
    };
    const strings = shared === null ? 0 : declaredBytes(file, stringsPart);
    return rowSections({ name: part, ...sizes, strings }, walk, paged);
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
      async read(_, stretch) {
        const from = stretch ?? 0;
        if (!isCount(from)) return refused("cursor-differs");
        const read = await stretchBy<BesideRead, Taken>(
          from,
          async (to, taken) => {
            const progress = { items: 0 };
            const read = await besideIn(sheet, comments, drawings, { from, to, progress, taken });
            return { read, reached: Math.max(0, progress.items - 1), total: "ok" in read ? 0 : progress.items };
          },
          (share) => new Taken(0, share),
        );
        if (!read.ok) return read;
        const { next } = read;
        const { found, notes } = read.read;
        const named = new Map(found.map(({ part, name }) => [`${part}\u0000${name}`, 0]));
        if (from > 0 && named.size > 0) {
          // How many of each name the stretches before gave.
          const passes = (part: string, name: string): void => {
            const count = named.get(`${part}\u0000${name}`);
            if (count !== undefined) named.set(`${part}\u0000${name}`, count + 1);
          };
          const progress = { items: 0 };
          const asked = { from, to: from, progress, taken: new Taken(), passes };
          const before = await besideIn(sheet, comments, drawings, asked);
          if ("ok" in before) return before;
        }
        const places = new PartPlaces();
        for (const [key, count] of named) {
          const [part = "", name = ""] = key.split("\u0000");
          places.begins(part, name, count);
        }
        const elements = found.map(
          ({ element, part, name }): Element => ({
            ...element,
            place: places.place(part, name),
          }),
        );
        if (next === null) {
          if (!headers.has(sheet)) {
            const walked = await walkSheet(file, sheet, NO_SUPPORT, new Taken(), {});
            if (isRefusal(walked)) return walked;
            headers.set(sheet, walked.headers);
          }
          const hidden = sheet.state !== "visible";
          for (const { kind, text } of headers.get(sheet) ?? [])
            elements.push({
              kind,
              place: places.place(sheet.part ?? sheet.name, `${sheet.name} ${kind}`),
              text,
              hidden,
            });
        }
        // What of a part was not read is told with the first stretch.
        const unread = [...(from === 0 ? notes : []), ...symbolsOf(sheet.part, elements)];
        return { ok: true, elements, unread, ...(next === null ? {} : { next }) };
      },
    };
  };

  /** What stands beside a sheet's rows, from an item on and before another, each with the part and the name its place is
   * made of; `passes` is told of those before. */
  type BesideRead = {
    readonly found: readonly {
      readonly element: Omit<Element, "place">;
      readonly part: string;
      readonly name: string;
    }[];
    readonly notes: readonly Unread[];
  };
  const besideIn = async (
    sheet: XlsxSheet,
    comments: readonly string[],
    drawings: readonly string[],
    asked: {
      readonly from: number;
      readonly to: number;
      readonly progress: { items: number };
      readonly taken: Taken;
      readonly passes?: (part: string, name: string) => void;
    },
  ): Promise<BesideRead | DocumentRefusal> => {
    const { from, to, progress, taken, passes } = asked;
    const notes: Unread[] = [];
    const found: BesideRead["found"][number][] = [];
    const hidden = sheet.state !== "visible";
    /** Whether the item of this name, the next, is asked for. */
    const asks = (part: string, name: string): boolean => {
      const n = progress.items++;
      if (n < from) passes?.(part, name);
      return n >= from && n < to;
    };
    const noteName = ({ at }: SheetNote): string => at?.ref ?? `${sheet.name} note`;
    for (const part of comments) {
      const read = await commentsOf(file, sheet.name, part, notes, taken, (note) => asks(part, noteName(note)));
      if ("ok" in read) return read;
      for (const note of read.comments)
        found.push({
          element: { kind: "cell-note", text: note.text, hidden, anchor: note.at },
          part,
          name: noteName(note),
        });
    }
    for (const part of drawings) {
      const pictures: Partial<Unread>[] = [];
      let pictured = 0;
      const shapes = shapesReader(
        taken,
        (kind, text, at) => {
          const name = `${sheet.name} ${kind === "text-box" ? "text box" : "picture"}`;
          if (!asks(part, name)) return;
          taken.keep(text);
          const element = { kind, text, hidden: hidden || at.hidden, anchor: cellAt(sheet, at) };
          found.push({ element, part, name });
        },
        undefined,
        (at) => {
          // Every stretch meets them all, so no more of them are kept than are stated one by one.
          if (pictured++ >= STATED) return;
          taken.object();
          pictures.push({ part, at: cellAt(sheet, at) });
        },
      );
      const before = found.length;
      const read = await scanSide(file, part, shapes, notes, taken);
      if (typeof read !== "boolean") return read;
      if (!read) found.length = before;
      else notes.push(...stating("picture-unread", true, pictures, pictured));
    }
    return { found, notes };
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
  const named: NamedPlace[] = [];
  const defined = new Set<string>();
  for (const n of book.names) {
    defined.add(n.name.toLowerCase());
    const place = placeOfReference(n.refersTo, names);
    if (place !== null && place !== "absent") named.push({ name: n.name, place });
  }
  // The relationships of each sheet by their ids, the first of each.
  const byId = sheets.map(({ part }) => {
    const all = new Map<string, Relationship>();
    for (const r of relationships.of.get(part ?? "") ?? []) if (r.id !== null && !all.has(r.id)) all.set(r.id, r);
    return all;
  });

  /** What of a sheet is hidden, its links and its notes, in that order, from an item on and before another; what else of
   * the sheet is told once.
   * The links are as the sheet states them, since a table or a name one goes to may stand on a later sheet. */
  type SheetHolds = {
    readonly walked: Walked;
    readonly envelope: readonly EnvelopeRead[];
    readonly unread: readonly Unread[];
  };
  const sheetIn = async (
    i: number,
    { from, to, progress, taken }: { from: number; to: number; progress: { items: number }; taken: Taken },
  ): Promise<SheetHolds | DocumentRefusal> => {
    const sheet = sheets[i] as XlsxSheet;
    const ids = new Set(byId[i]?.keys());
    // The sheet itself, where it is hidden, is the first, though nothing of it could be read.
    const own = sheet.state !== "visible" && progress.items++ >= from && to > from;
    const walked = await walkSheet(file, sheet, NO_SUPPORT, taken, { reach: { from, to, ids, progress } });
    if (isRefusal(walked)) return walked;
    const unread: Unread[] = [];
    const parts = hiddenParts(own ? sheet : { ...sheet, state: "visible" }, walked.hidden);
    const envelope = parts.map(hiddenOfEnvelope);
    for (const part of beside[i]?.comments ?? []) {
      const first = progress.items;
      const read = await commentsOf(file, sheet.name, part, unread, taken, () => {
        const n = progress.items++;
        return n >= from && n < to;
      });
      if ("ok" in read) return read;
      const before = Math.max(0, from - first);
      for (const [n, note] of read.comments.entries())
        envelope.push(noteOfEnvelope(note, sheet.name, part, before + n));
    }
    return { walked, envelope, unread };
  };
  const linksIn = (
    i: number,
    { links }: Walked,
    known: ReadonlySet<string>,
    stated: ReadonlyMap<string, Relationship> = new Map(),
  ): readonly DocumentLink[] =>
    links.map((link) => {
      const r = link.id === null ? undefined : (byId[i]?.get(link.id) ?? stated.get(link.id));
      return linkOf(sheets[i]?.name ?? "", link, r ?? null, names, known);
    });
  const { many: manyLinked } = relationships;
  /** The relationships of a sheet's links, of one that has more than are held with the others. */
  const statedFor = async (
    i: number,
    { links }: Walked,
    taken: Taken,
  ): Promise<ReadonlyMap<string, Relationship> | DocumentRefusal> => {
    const statedIn = manyLinked.get(sheets[i]?.part ?? "");
    if (statedIn === undefined) return new Map();
    const read = await linksOf(file, statedIn, taken, new Set(links.flatMap((l) => l.id ?? [])));
    if (!read.ok) return read;
    const stated = new Map<string, Relationship>();
    for (const r of read.links) if (r.id !== null && !stated.has(r.id)) stated.set(r.id, r);
    return stated;
  };
  /** The links that the `k`th part of very many states and its markup does not use, from the `from`th on. */
  const unusedAt = async (
    k: number,
    from: number,
    known: ReadonlySet<string>,
  ): Promise<StructureStretch | DocumentRefusal> => {
    const [part, statedIn] = [...manyLinked][k] ?? [];
    if (statedIn === undefined) return refused("cursor-differs");
    const stretch = await linksFrom(file, statedIn, from);
    if (!stretch.ok) return stretch;
    const { read: stated, next } = stretch;
    const ids = new Set(stated.flatMap((r) => r.id ?? []));
    const sheet = sheets.find((s) => s.part === part);
    let used: ReadonlySet<string> = new Set();
    if (sheet !== undefined) {
      const reach = { ...NONE, ids, progress: { items: 0 } };
      const walked = await walkSheet(file, sheet, NO_SUPPORT, new Taken(), { reach });
      if (isRefusal(walked)) return walked;
      used = walked.ids;
    }
    const links = stated.flatMap((r) => (r.id !== null && used.has(r.id) ? [] : [unplacedLink(r, names, known)]));
    const at = sheets.length + k;
    return { ok: true, lists: { links }, next: next === null ? [at + 1, 0] : [at, next] };
  };
  /** The tables of every sheet, what of them was not read, and every name a link may go to. */
  const tablesNamed = async (taken: Taken) => {
    const tables: NamedPlace[] = [];
    const unread: Unread[] = [];
    const known = new Set(defined);
    for (const sheet of sheets) {
      const parts = sheet.part === null ? [] : related(sheet.part, /\/table$/);
      const read = await tablesOf(file, sheet, parts, names, unread, taken);
      if ("ok" in read) return read;
      for (const t of read.tables) {
        known.add(t.name.toLowerCase());
        tables.push(t);
      }
    }
    return { tables, unread, known };
  };

  /** All of it at once where it can be held; else the hidden parts, the links and the notes of each sheet, a stretch of
   * them at a time, and then what is told of the whole. `stretch` is null, or a sheet's number and the item of it a stretch begins with. */
  const structure = async (stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    // A sheet that the workbook's own part no longer lists may be hidden, and hold anything.
    const missing: Unread[] = [...scan.unread, ...linksUnread(relationships)];
    if (properties.unread !== null) missing.push(properties.unread);
    const facts = new Map<string, SheetFacts>();
    const links: DocumentLink[] = [];
    const envelope: EnvelopeRead[] = [];
    const linked = new Set<string>();
    const taken = new Taken();
    const tables = await tablesNamed(taken);
    if ("ok" in tables) return tables;
    missing.push(...tables.unread);
    const takes = (i: number, { walked, envelope: own, unread }: SheetHolds): void => {
      const { name } = sheets[i] as XlsxSheet;
      facts.set(name, { formatRows: GRID_ROWS, formatColumns: GRID_COLUMNS, usedRange: walked.used });
      for (const id of walked.ids) linked.add(`${sheets[i]?.part}\u0000${id}`);
      missing.push(...walked.unread, ...unread);
      addTo(links, linksIn(i, walked, tables.known));
      addTo(envelope, own);
    };
    const [at, from] = stretch === null ? [0, 0] : Array.isArray(stretch) ? (stretch as readonly CursorState[]) : [];
    if (!isCount(at) || at > sheets.length + manyLinked.size || !isCount(from)) return refused("cursor-differs");
    let many = stretch !== null || manyLinked.size > 0;
    for (let i = 0; i < sheets.length && !many; i++) {
      const read = await sheetIn(i, { ...EVERY, progress: { items: 0 }, taken });
      if (!("ok" in read)) takes(i, read);
      else if (taken.refusal === null) return read;
      else many = true;
    }
    // What the sheets before gave is told again by their stretches, and is let go before one is read.
    if (many) links.length = envelope.length = 0;
    if (many && at < sheets.length) {
      let stated: ReadonlyMap<string, Relationship> = new Map();
      const read = await stretchBy<SheetHolds, Taken>(
        from,
        async (to, taken) => {
          const progress = { items: 0 };
          let read = await sheetIn(at, { from, to, progress, taken });
          if (!("ok" in read)) {
            const own = await statedFor(at, read.walked, taken);
            if (!isRefusal(own)) stated = own;
            else read = own;
          }
          return { read, reached: Math.max(0, progress.items - 1), total: "ok" in read ? 0 : progress.items };
        },
        (share) => new Taken(0, share),
      );
      if (!read.ok) return read;
      const { walked, envelope, unread } = read.read;
      return {
        ok: true,
        lists: {
          links: linksIn(at, walked, tables.known, stated),
          envelope,
          unread: from === 0 ? [...walked.unread, ...unread] : [],
        },
        next: read.next === null ? [at + 1, 0] : [at, read.next],
      };
    }
    if (at >= sheets.length && at < sheets.length + manyLinked.size)
      return unusedAt(at - sheets.length, from, tables.known);
    if (many) {
      // The sheets are told of by their stretches; what each is judged by, and which links it makes, is of the whole.
      for (const i of sheets.keys()) {
        const read = await sheetIn(i, { from: 0, to: 0, progress: { items: 0 }, taken: new Taken() });
        if ("ok" in read) return read;
        takes(i, { ...read, walked: { ...read.walked, unread: [] }, unread: [] });
      }
    }
    for (const part of graphics) {
      const read = await readDrawing(part);
      if (!read.ok) return read;
      missing.push(...read.unread);
    }
    for (const [from, list] of relationships.of)
      for (const r of list)
        if (HYPERLINK.test(r.type ?? "") && !linked.has(`${from}\u0000${r.id}`))
          links.push(unplacedLink(r, names, tables.known));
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
      named: [...named, ...tables.tables],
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

/** The notes on a sheet's cells, those of them `asks` answers to; a part that could not be read is stated. */
async function commentsOf(
  file: OfficeFile,
  sheet: string,
  part: string,
  notes: Unread[],
  taken: Taken,
  asks: (note: SheetNote) => boolean = () => true,
): Promise<{ readonly comments: readonly SheetNote[] } | DocumentRefusal> {
  const found: SheetNote[] = [];
  const reader = notesReader(sheet, taken, (note) => {
    if (!asks(note)) return;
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
  // The words of a table are its sheet's cells.
  const lost: Unread[] = [];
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
      lost,
      taken,
    );
    if (typeof read !== "boolean") return read;
  }
  notes.push(...ofNoText(lost, ["named"]));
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

/** A link no cell makes, which only a relationship states. */
const unplacedLink = (r: Relationship, names: SheetNames, defined: ReadonlySet<string>): DocumentLink =>
  r.external ? outsideLink(r.target, null) : insideLink(r.target, null, null, names, defined);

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
