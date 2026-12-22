// An XLS as a document, answered as an XLSX is: each sheet's rows, then what each sheet carries beside them; and its
// structure. The workbook's stream is read a window at a time and its shared strings are all of it that is kept
// (`rows/held.ts`). A cell's text is what `readCells` gives for it.
//
// Every sheet stands in the one stream, so each is a part of its own by its name (`Workbook/Budget`): no storage of a
// compound file holds a `/`, and nor does a sheet's name.

import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import type {
  ActivePart,
  DocumentLink,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  Unread,
} from "../../contract.ts";
import { cellName } from "../address.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { outsideLink } from "../office/links.ts";
import { titleOf } from "../office/properties.ts";
import { embeddedLink } from "../ole/embedded.ts";
import { pathOf } from "../ole/index.ts";
import { readSummary } from "../ole/properties.ts";
import type { CompoundFile, OfficeOpened, Section } from "../reader.ts";
import { cellPlace, RowBlocks, type RowCell, usedRange } from "../rows/blocks.ts";
import { Hand, lostPart, refusesPart, rowSections, symbolsOf, Taken } from "../rows/held.ts";
import { placeOfReference, SheetNames } from "../rows/names.ts";
import { noteOfEnvelope } from "../rows/structure.ts";
import { insideLink } from "../rows/xlsx.ts";
import type { StructureStretch } from "../structure.ts";
import { addTo, type Element, PartPlaces, refused, rowsPlace, stating, unread } from "../units.ts";
import { type Beside, besideOf } from "./beside.ts";
import { definedNames, GRID_COLUMNS, gridRows, malformed, type XlsSheet } from "./book.ts";
import { type Survey, survey, walkCells } from "./cells.ts";
import { bookOf, codeOf, copiesOf, objectsOf, streamsOf } from "./file.ts";
import type { At } from "./formula.ts";
import { outsideOf, type SheetLink } from "./hyperlink.ts";
import { Pictures } from "./pictures.ts";

/** Opens an XLS. */
// canon:xycnc7 — The legacy binary office formats .doc and .xls are read in the beta
export async function openXls({ ole, breathe }: CompoundFile): Promise<OfficeOpened | DocumentRefusal> {
  const book = await bookOf(ole, breathe);
  if (!("sheets" in book)) return book;
  const sheets = book.sheets.filter((s) => s.kind !== "module");
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  if (sheets.length === 0) return malformed(book.part);
  const properties = await readSummary(ole);
  if (!properties.ok) return properties;
  const objects = objectsOf(ole);

  const opening: Unread[] = [];
  if (ole.partial) opening.push(unread("part-malformed", { part: "directory" }));
  if (book.cut) opening.push(unread("markup-unterminated", { part: book.part }));
  if (book.rough > 0) opening.push(unread("part-partly-decoded", { part: book.part, count: book.rough }));
  // canon:8ghvb1 — Undetermined is a first-class answer
  for (const part of [...objects.map((o) => pathOf(o.storage)), ...copiesOf(ole)])
    opening.push(unread("part-not-opened", { part }));
  const { copied, lost: linksLost } = book.links.outside;
  if (copied > 0) opening.push(unread("part-not-opened", { part: book.part, count: copied }));
  if (linksLost > 0) opening.push(unread("part-malformed", { part: book.part, count: linksLost }));

  // A sheet is counted once and walked for each window of its text.
  const surveys = new Map<XlsSheet, Survey>();
  const surveyOf = async (sheet: XlsSheet): Promise<Survey | DocumentRefusal> => {
    const known = surveys.get(sheet);
    if (known !== undefined) return known;
    const made = await survey(book, sheet, breathe);
    if ("parts" in made) surveys.set(sheet, made);
    return made;
  };
  /** The refusal of a workbook none of whose sheets can be read, by what lost its first; else null. */
  // canon:ksyp4z — A reader that cannot run or finds nothing yields a failed reading, never an emptied document
  const noneRead = async (): Promise<DocumentRefusal | null> => {
    let first: DocumentRefusal | null = null;
    for (const sheet of sheets) {
      const made = await surveyOf(sheet);
      if ("parts" in made) return null;
      if (!refusesPart(made)) return made;
      first ??= made;
    }
    return first;
  };

  // ---- its text ----

  const rowsOf = (sheet: XlsSheet): Section[] =>
    rowSections({ name: sheet.part, markup: sheet.bytes, bytes: sheet.bytes }, async (taken, take) => {
      const { name, part } = sheet;
      const surveyed = await surveyOf(sheet);
      if (!("parts" in surveyed)) {
        if (!refusesPart(surveyed)) return surveyed;
        return (await noneRead()) ?? { unread: [lostPart(surveyed, part)], lost: true };
      }
      const rows = new RowBlocks(name, sheet.state !== "visible", taken);
      const inHand = new Hand(taken);
      let row = 0;
      let cells: RowCell[] = [];
      const endRow = (): void => {
        const closed = rows.add(row, cells);
        if (closed !== null) take(closed);
        inHand.empty();
        cells = [];
      };
      const walked = await walkCells(book, sheet, surveyed, {
        formulas: false,
        cell(c) {
          if (c.row !== row) endRow();
          row = c.row;
          inHand.add(c.text?.length);
          cells.push({ column: c.column, text: c.text, undetermined: c.undetermined });
        },
        stop: () => taken.refusal !== null,
        breathe,
      });
      if (!walked.ok) return walked;
      endRow();
      const last = rows.end();
      if (last !== null) take(last);
      if (taken.refusal !== null) return taken.refusal;
      const notes: Unread[] = [];
      if (surveyed.cut) notes.push(unread("markup-unterminated", { part }));
      const lost = surveyed.lost + walked.again;
      if (lost > 0) notes.push(unread("part-malformed", { part, count: lost }));
      return { unread: notes, lost: false };
    });

  const besideSection = (sheet: XlsSheet): Section => ({
    bytes: 0,
    async read() {
      const { name, part } = sheet;
      const surveyed = await surveyOf(sheet);
      // One that cannot be read was said to be so with its rows.
      if (!("parts" in surveyed)) return refusesPart(surveyed) ? { ok: true, elements: [], unread: [] } : surveyed;
      const beside = await besideOf(book, sheet, new Taken(), undefined, breathe);
      if (!("notes" in beside)) return beside;
      const hidden = sheet.state !== "visible";
      const places = new PartPlaces();
      const elements: Element[] = [
        ...beside.notes.map(
          (n): Element => ({
            kind: "cell-note",
            place: places.place(part, n.at === null ? `${name} note` : n.at.ref),
            text: n.text,
            hidden,
            anchor: n.at,
          }),
        ),
        ...beside.shapes.map(
          ({ kind, text, at, hidden: own }): Element => ({
            kind,
            place: places.place(part, `${name} ${kind === "text-box" ? "text box" : "picture"}`),
            text,
            hidden: hidden || own,
            anchor: cellOf(name, at),
          }),
        ),
        ...beside.headers.map(
          ({ kind, text }): Element => ({
            kind,
            place: places.place(part, `${name} ${kind}`),
            text,
            hidden,
          }),
        ),
        ...beside.charts.flatMap(({ text, at, hidden: own }): Element[] => {
          if (text === null) return [];
          const place = places.place(part, `${name} chart`);
          return [{ kind: "graphic-text", place, text, hidden: hidden || own, anchor: cellOf(name, at) }];
        }),
      ];
      return { ok: true, elements, unread: [...unreadBeside(beside, name, part), ...symbolsOf(part, elements)] };
    },
  });

  // ---- what it holds beside its text ----

  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
  type Named = DocumentStructure["named"][number];
  /** What one sheet holds: its facts, what it lists, and the links it makes, which wait for the names of them all. */
  type SheetHolds = {
    readonly facts: SheetFacts;
    readonly named: readonly Named[];
    readonly active: readonly ActivePart[];
    readonly links: readonly SheetLink[];
    readonly envelope: readonly EnvelopeRead[];
    readonly unread: readonly Unread[];
  };
  const names = new SheetNames(sheets.map((s) => s.name));
  const sheetIn = async (
    sheet: XlsSheet,
    taken: Taken,
    picture: Parameters<typeof besideOf>[3],
  ): Promise<SheetHolds | DocumentRefusal> => {
    const { name, part } = sheet;
    const surveyed = await surveyOf(sheet);
    if (!("parts" in surveyed) && !refusesPart(surveyed)) return surveyed;
    const read = "parts" in surveyed ? surveyed : null;
    const facts = {
      formatRows: gridRows(book.texts),
      formatColumns: GRID_COLUMNS,
      usedRange: read === null ? null : usedRange(read.used),
    };
    const none = { facts, named: [], active: [], links: [], envelope: [] };
    if (!("parts" in surveyed)) return { ...none, unread: [lostPart(surveyed, part)] };
    const beside = await besideOf(book, sheet, taken, picture, breathe);
    if (!("notes" in beside)) return beside;
    const { unnamed, tables, outside, links, notes } = beside;
    return {
      facts,
      named: tables.map((table) => ({ name: table.name, place: rowsPlace(name, table.range) })),
      active: reached(outside.targets, part),
      links,
      envelope: notes.map((note, n) => noteOfEnvelope(note, name, part, n)),
      unread: [
        ...unreadBeside(beside, name, part),
        ...(unnamed > 0 ? [unread("part-not-opened", { part, count: unnamed })] : []),
      ],
    };
  };
  const linkOf = (sheet: string, link: SheetLink, defined: ReadonlySet<string>): DocumentLink => {
    const { r1, c1, r2, c2 } = link.on;
    const from =
      r1 === r2 && c1 === c2 ? cellPlace(sheet, r1, c1) : rowsPlace(sheet, `${cellName(r1, c1)}:${cellName(r2, c2)}`);
    const outside = outsideOf(link);
    if (outside !== null) return outsideLink(outside, from);
    if (link.place === null) return { partition: "undetermined", why: "target-absent", target: null, from };
    return insideLink(link.place, from, sheet, names, defined);
  };
  // Every name a link may go to, once every sheet was read for its tables.
  let known: ReadonlySet<string> | null = null;

  /** All of it at once where it can be held; else what each sheet holds, one after another, and then what is told of the
   * whole. `stretch` is null, or the number of the sheet a stretch is. */
  // canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
  const structure = async (stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    if (!(stretch === null || (isCount(stretch) && stretch <= sheets.length))) return refused("cursor-differs");
    const missing: Unread[] = [];
    if (properties.unread !== null) missing.push(properties.unread);
    const facts = new Map<string, SheetFacts>();
    const envelope: EnvelopeRead[] = [];
    const named: Named[] = [];
    const defined = new Set<string>();
    const taken = new Taken();
    for (const n of definedNames(book, taken)) {
      defined.add(n.name.toLowerCase());
      const place = n.refersTo === null ? null : placeOfReference(n.refersTo, names);
      if (place !== null && place !== "absent") named.push({ name: n.name, place });
    }
    if (taken.refusal !== null) return taken.refusal;

    let many = stretch !== null;
    let pictures = new Pictures();
    const links5: ActivePart[] = [];
    const made: { readonly sheet: string; readonly link: SheetLink }[] = [];
    /** Reads every sheet, and keeps what is listed of it, or of a workbook of many things its facts and names alone;
     * false where that is more than is held. */
    const readAll = async (lists: boolean): Promise<DocumentRefusal | boolean> => {
      pictures = new Pictures();
      const lost = await pictures.read(book, breathe);
      if (lost !== null) return lost;
      for (const sheet of sheets) {
        const own = lists ? taken : new Taken();
        const read = await sheetIn(sheet, own, pictures.old);
        if ("ok" in read) return lists && own.refusal !== null ? false : read;
        facts.set(sheet.name, read.facts);
        for (const table of read.named) defined.add(table.name.toLowerCase());
        addTo(named, read.named);
        if (!lists) continue;
        addTo(missing, read.unread);
        addTo(links5, read.active);
        for (const link of read.links) made.push({ sheet: sheet.name, link });
        addTo(envelope, read.envelope);
      }
      return true;
    };
    if (!many) {
      const read = await readAll(true);
      if (typeof read !== "boolean") return read;
      many = !read;
    }
    const at = stretch ?? 0;
    const sheet = sheets[at];
    if (many && sheet !== undefined) {
      if (known === null) {
        const read = await readAll(false);
        if (typeof read !== "boolean") return read;
        known = new Set(defined);
      }
      const names = known;
      const read = await sheetIn(sheet, new Taken(), undefined);
      if ("ok" in read) return read;
      const { links, envelope, active, unread } = read;
      const lists = { links: links.map((link) => linkOf(sheet.name, link, names)), envelope, active, unread };
      return { ok: true, lists, next: at + 1 };
    }
    if (many) {
      const read = await readAll(false);
      if (typeof read !== "boolean") return read;
    }
    // A name or a table may stand on a later sheet than the link to it.
    const links = made.map(({ sheet, link }) => linkOf(sheet, link, defined));

    const code = await codeOf(ole, book);
    if (!("length" in code)) return code;
    const active: ActivePart[] = [
      ...sheets.flatMap((s): ActivePart[] => (s.kind === "macro" ? [{ kind: "macro-sheet", part: s.part }] : [])),
      ...code.map((macros): ActivePart => ({ kind: "macros", part: macros.parts[0] ?? "", macros })),
      ...objects.map(({ storage, kind }): ActivePart => ({ kind, part: pathOf(storage) })),
      ...reached(book.links.outside.targets, book.part),
      ...links5,
    ];
    for (const { storage, kind } of objects) {
      if (kind === "control") continue;
      const embedded = await embeddedLink(ole, storage, null, breathe);
      if (!embedded.ok) return embedded;
      links.push(embedded.link);
    }
    const { images, why } = pictures.told(book.part);
    return {
      ok: true,
      facts: {
        container: "spreadsheet",
        pages: null,
        pageBoxes: null,
        paragraphs: null,
        slides: null,
        shapes: null,
        tables: null,
        sheets: facts,
        parts:
          images === null
            ? null
            : [...streamsOf(ole).map(pathOf), ...book.sheets.map((s) => s.part), ...images.map((i) => i.part)],
        pageImages: null,
      },
      tables: [],
      named,
      images,
      imagesWhy: why,
      links,
      properties: properties.properties,
      envelope,
      active,
      unread: missing,
    };
  };

  return {
    ok: true,
    title: titleOf(properties.properties?.title ?? null),
    sections: [...sheets.flatMap(rowsOf), ...sheets.map(besideSection)],
    unread: opening,
    structure,
  };
}

/** The files and programs a part's links lead to. */
const reached = (targets: readonly string[], part: string): ActivePart[] =>
  targets.map((target) => ({ kind: "external", link: { part, type: "SupBook", target } }));

/** The cell something is drawn at, or null for none. */
const cellOf = (sheet: string, at: At | null): Extent | null =>
  at === null ? null : cellPlace(sheet, at.row + 1, at.column + 1);

/** What of a sheet's shapes, notes and links was not read. */
function unreadBeside(beside: Beside, name: string, part: string): Unread[] {
  const notes: Unread[] = [];
  const { copied, lost, rough } = beside.outside;
  const unopened = beside.unopened + copied;
  if (unopened > 0) notes.push(unread("part-not-opened", { part, count: unopened }));
  if (rough > 0) notes.push(unread("part-partly-decoded", { part, count: rough }));
  const over = beside.charts.filter(({ text }) => text === null);
  notes.push(
    ...stating(
      "part-unreadable",
      over.map(({ at }) => ({ part, at: cellOf(name, at), detail: "over-limit" })),
    ),
  );
  const broken = beside.broken + beside.linksLost + lost;
  if (broken > 0) notes.push(unread("part-malformed", { part, count: broken }));
  return notes;
}
