// An ODS as a document: the rows of every sheet, then the notes on cells and the words of shapes, then the headers and
// footers its pages print with; and its structure. Its sheets stand in one part, scanned as it comes and never held
// whole: a window of its text is all that is kept (`held.ts`), and its markup is held only to the archive's limits. A
// cell's text is what `readCells` gives for it; one that a merge covers has its text here, which that reading leaves out.

import { containerImages, odfManifestPart } from "@civicsmith/found-formats-container";
import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  ActivePart,
  DocumentLink,
  DocumentProperties,
  DocumentRefusal,
  DocumentStructure,
  Unread,
} from "../../contract.ts";
import { GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import { cellOf, repeats, valueOf } from "../ods.ts";
import { embeddedLinks, outsideLink } from "../office/links.ts";
import { bytesInFile, hasPart, partNames, resolveTarget } from "../office/parts.ts";
import { titleOf } from "../office/properties.ts";
import type { Attributes, PartReader } from "../office/scan.ts";
import type { OfficeFile, OfficeOpened } from "../reader.ts";
import { IMAGE_TYPES } from "../registry.ts";
import { type Element, PartPlaces, refused, unread } from "../units.ts";
import { attr, qattr } from "../xml.ts";
import type { SheetNote } from "./beside.ts";
import { type Block, cellPlace, RowBlocks, type RowCell, usedRange } from "./blocks.ts";
import { Hand, kept, type RowsWalked, rowSections, scanSide, scanWhole, Taken } from "./held.ts";
import { placeOfAddress, SheetNames } from "./names.ts";
import { noteOfEnvelope, sheetFacts } from "./structure.ts";

const STYLES = "styles.xml";
const META = "meta.xml";
// The package's own parts, which are not files embedded in it. Its scripts are listed as what can act.
const OWN = /^(?:mimetype|(?:content|styles|meta|settings)\.xml|manifest\.rdf|layout-cache)$/;
const OWN_FOLDER = /^(?:META-INF|Thumbnails|Configurations2|Fonts|Basic|Scripts|Dialogs)\//;
const SCRIPTS = /^(?:Basic|Scripts)\/.+/;
// What an object embedded in the document says: a document of its own, or the file another program keeps.
const OBJECT = /^Object [^/]+(?:\/content\.xml)?$/;

// The namespaces whose elements are read here, by the prefix each is known by.
const NAMESPACES: ReadonlyMap<string, string> = new Map([
  ...["table", "text", "office", "style", "script", "meta"].map(
    (p) => [`urn:oasis:names:tc:opendocument:xmlns:${p}:1.0`, p] as const,
  ),
  ["urn:oasis:names:tc:opendocument:xmlns:drawing:1.0", "draw"],
  ["http://purl.org/dc/elements/1.1/", "dc"],
]);
const KNOWN: ReadonlySet<string> = new Set(NAMESPACES.values());

/** Names elements by the known prefix of their namespace, whatever prefix the file writes, as its root states them. */
class Names {
  private bound: Map<string, string | null> | null = null;
  private readonly others = new Map<string, number>();
  private readonly taken: Taken;
  constructor(taken: Taken) {
    this.taken = taken;
  }
  /** An element's name as it opens, or null for another namespace's. */
  open(local: string, attrs: Attributes, empty: boolean): string | null {
    if (this.bound === null) {
      this.bound = new Map();
      for (const { name, value } of attrs.all())
        if (name.startsWith("xmlns:")) this.bound.set(name.slice(6), NAMESPACES.get(value) ?? null);
    }
    const written = attrs.element.slice(0, Math.max(0, attrs.element.indexOf(":")));
    const prefix = this.bound.has(written) ? this.bound.get(written) : written;
    if (prefix !== undefined && prefix !== null && KNOWN.has(prefix)) return `${prefix}:${local}`;
    if (!empty) {
      const open = this.others.get(local);
      if (open === undefined) this.taken.keep(local);
      this.others.set(local, (open ?? 0) + 1);
    }
    return null;
  }
  /** Whether an element that closes is one read here: a close is told by its local name alone. */
  close(local: string): boolean {
    const open = this.others.get(local) ?? 0;
    if (open > 0) this.others.set(local, open - 1);
    return open === 0;
  }
}

/** Passes over an element and all in it. */
class Skip {
  private local: string | null = null;
  private depth = 0;
  /** Whether an element that opens is passed over; `begins` says that it is one to pass. */
  open(local: string, empty: boolean, begins: boolean): boolean {
    if (this.local === null) {
      if (begins && !empty) {
        this.local = local;
        this.depth = 1;
      }
      return begins;
    }
    if (local === this.local && !empty) this.depth++;
    return true;
  }
  close(local: string): boolean {
    if (this.local === null) return false;
    if (local === this.local && --this.depth === 0) this.local = null;
    return true;
  }
  get on(): boolean {
    return this.local !== null;
  }
}

/** A sheet as it is walked. */
type Sheet = { readonly name: string; readonly hidden: boolean; readonly rows: RowBlocks };

/** Words of a sheet outside its cells: a note, or a shape's. */
type Beside = { readonly kind: "cell-note" | "text-box"; readonly sheet: Sheet; readonly words: SheetNote };

/** What a walk of the content told; `links` is each address with the cell it is made from. */
type Content = {
  readonly sheets: readonly Sheet[];
  readonly beside: readonly Beside[];
  readonly links: readonly { readonly url: string; readonly from: Extent | null }[];
  readonly named: readonly { readonly name: string; readonly address: string }[];
  readonly sources: readonly string[];
  readonly listens: boolean;
  readonly unread: readonly Unread[];
};

type Cell = Parameters<typeof cellOf>[0] & { readonly copies: number; readonly paragraphs: string[] };
/** Words being gathered, and the shape element they stand in. */
type Open = { local: string; depth: number; author: string | null; date: string | null; readonly lines: string[] };

/** Walks the content part, giving each sheet's blocks to `take` as each is whole. */
// canon:66ax1y — What an OpenDocument reader does not open, stated
async function walkContent(
  file: OfficeFile,
  taken: Taken,
  take: (block: Block) => void,
): Promise<Content | DocumentRefusal> {
  const part = file.mainPart;
  const names = new Names(taken);
  const skip = new Skip();
  const hiddenStyles = new Set<string>();
  const sheetNames = new Set<string>();
  const sheets: Sheet[] = [];
  const beside: Beside[] = [];
  const links: { url: string; from: Extent | null }[] = [];
  const named: { name: string; address: string }[] = [];
  const sources: string[] = [];
  const notes: Unread[] = [];
  let listens = false;
  let spreadsheet = false;
  let malformed = false;
  let changes = 0;
  let misplaced = 0;
  let styleName: string | null = null;
  let sheet: Sheet | null = null;
  // Tables inside a sheet's cell; their words are the cell's.
  let nested = 0;
  let inRow = false;
  let rowAt = 0;
  let copies = 1;
  let columnAt = 0;
  let cells: RowCell[] = [];
  let cell: Cell | null = null;
  let note: Open | null = null;
  let shape: Open | null = null;
  let field: { readonly name: "author" | "date"; text: string } | null = null;
  // A paragraph may hold a note or a shape, which has paragraphs of its own; each keeps its words and where they go.
  const paragraphs: { text: string; readonly to: string[] | null }[] = [];

  // What a row's cells say, and what is said by all that is open and not yet given its place.
  const rowInHand = new Hand(taken);
  const hand = new Hand(taken);
  const settle = (): void => {
    if (cell === null && note === null && shape === null && paragraphs.length === 0) hand.empty();
  };

  const opened = (local: string): Open => ({ local, depth: 1, author: null, date: null, lines: [] });
  const words = (kind: Beside["kind"], { author, date, lines }: Open): void => {
    const text = kept(lines.join("\n"));
    if (sheet === null || !/\S/.test(text)) return;
    taken.keep(text, author, date);
    const at = cell === null || rowAt > GRID_ROWS || cell.column > GRID_COLUMNS ? null : cell.column;
    const place = at === null ? null : cellPlace(sheet.name, rowAt, at);
    beside.push({ kind, sheet, words: { at: place, author, date, text } });
  };
  const endCell = (): void => {
    const c = cell;
    // A paragraph its markup never closed ends with its cell.
    if (note === null && shape === null) for (const p of paragraphs.splice(0).reverse()) p.to?.push(p.text);
    cell = null;
    settle();
    if (c === null || (c.value === null && c.formula === null && c.paragraphs.length === 0)) return;
    const last = c.column + c.copies - 1;
    if (last > GRID_COLUMNS) {
      const { key } = readBounds.sheet.columns;
      taken.refusal ??= { ok: false, code: "over-limit", key, limit: GRID_COLUMNS, size: last };
      return;
    }
    const { text: said, undetermined } = cellOf(c, c.paragraphs.join("\n"));
    const text = said === null ? null : kept(said);
    rowInHand.add((text?.length ?? 0) * c.copies);
    for (let k = 0; k < c.copies; k++) cells.push({ column: c.column + k, text, undetermined });
  };
  const endRow = (): void => {
    if (cell !== null) endCell();
    inRow = false;
    rowInHand.empty();
    if (sheet === null) return;
    if (cells.length > 0)
      for (let k = 0; k < copies && taken.refusal === null; k++) {
        if (rowAt + k > GRID_ROWS) {
          misplaced += cells.length;
          taken.text(cells.length);
          break;
        }
        const closed = sheet.rows.add(rowAt + k, cells);
        if (closed !== null) take(closed);
      }
    rowAt += copies - 1;
    cells = [];
  };
  const append = (text: string): void => {
    const p = paragraphs.at(-1);
    if (p === undefined || p.to === null) return;
    hand.add(text.length);
    p.text += text;
  };

  const reader: PartReader = {
    open(local, attrs, empty) {
      if (skip.on) {
        skip.open(local, empty, false);
        return;
      }
      const name = names.open(local, attrs, empty);
      if (name === null) return;
      if (shape !== null && local === shape.local && !empty) shape.depth++;
      const all = attrs.all();
      switch (name) {
        case "office:spreadsheet":
          spreadsheet = true;
          return;
        // The log of tracked changes keeps what cells held before, and a link to another program the last it was given.
        case "table:tracked-changes":
        case "table:dde-links":
          changes++;
          skip.open(local, empty, true);
          return;
        case "style:style":
          styleName = empty ? null : attr(all, "name");
          return;
        case "style:table-properties":
          if (styleName !== null && attr(all, "display") === "false" && !hiddenStyles.has(styleName)) {
            taken.keep(styleName);
            hiddenStyles.add(styleName);
          }
          return;
        case "table:table": {
          if (empty) return;
          if (sheet !== null) {
            nested++;
            return;
          }
          const stated = attr(all, "name");
          const key = (stated ?? "").toLowerCase();
          if (stated === null || sheetNames.has(key)) malformed = true;
          sheetNames.add(key);
          const display = attr(all, "display") ?? (hiddenStyles.has(attr(all, "style-name") ?? "") ? "false" : "true");
          const hidden = display === "false";
          sheet = { name: stated ?? "", hidden, rows: new RowBlocks(stated ?? "", hidden, taken) };
          sheets.push(sheet);
          const { key: limit, standard } = readBounds.sheet.sheets;
          if (sheets.length > standard)
            taken.refusal ??= { ok: false, code: "over-limit", key: limit, limit: standard, size: sheets.length };
          rowAt = 0;
          return;
        }
        case "table:table-row":
          if (sheet === null || nested > 0) return;
          // A row its markup never closed ends where the next begins.
          if (inRow) endRow();
          inRow = true;
          rowAt += 1;
          copies = repeats(attr(all, "number-rows-repeated"));
          columnAt = 0;
          if (empty) endRow();
          return;
        case "table:table-cell":
        case "table:covered-table-cell": {
          if (sheet === null || nested > 0) return;
          const n = repeats(attr(all, "number-columns-repeated"));
          const type = attr(all, "value-type");
          if (cell !== null) endCell();
          // A cell that a merge covers keeps what it held, at its own place.
          // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
          cell = {
            column: columnAt + 1,
            copies: n,
            type,
            error: qattr(all, "calcext:value-type") === "error",
            value: valueOf(all, type),
            formula: attr(all, "formula"),
            paragraphs: [],
          };
          if (empty) endCell();
          columnAt += n;
          return;
        }
        case "office:annotation":
          if (!empty) note = opened(local);
          return;
        case "dc:creator":
        case "dc:date":
          if (note !== null && !empty) field = { name: name === "dc:creator" ? "author" : "date", text: "" };
          return;
        case "text:p":
        case "text:h": {
          const to = note?.lines ?? shape?.lines ?? cell?.paragraphs ?? null;
          hand.add();
          if (empty) to?.push("");
          else paragraphs.push({ text: "", to });
          return;
        }
        case "text:s": {
          const n = repeats(attr(all, "c"));
          if ((paragraphs.at(-1)?.to ?? null) === null) return;
          taken.text(n);
          if (taken.refusal === null) append(" ".repeat(n));
          return;
        }
        case "text:tab":
          append("\t");
          return;
        case "text:line-break":
          append("\n");
          return;
        case "text:a":
        case "draw:a": {
          const url = attr(all, "href");
          if (url === null || url === "") return;
          taken.keep(url);
          const at = sheet !== null && cell !== null && rowAt <= GRID_ROWS && cell.column <= GRID_COLUMNS;
          links.push({ url, from: at ? cellPlace(sheet?.name ?? "", rowAt, cell?.column ?? 1) : null });
          return;
        }
        case "table:named-range":
        case "table:database-range": {
          const called = attr(all, "name");
          const address = attr(all, name === "table:named-range" ? "cell-range-address" : "target-range-address");
          if (called === null || address === null) return;
          taken.keep(called, address);
          named.push({ name: called, address });
          return;
        }
        case "table:table-source": {
          const target = attr(all, "href");
          if (target === null) return;
          taken.keep(target);
          sources.push(target);
          return;
        }
        case "script:event-listener":
          listens = true;
          return;
        default:
          if (name.startsWith("draw:") && !empty && sheet !== null && shape === null) shape = opened(local);
      }
    },
    close(local) {
      if (skip.close(local) || !names.close(local)) return;
      if (shape !== null && local === shape.local && --shape.depth === 0) {
        words("text-box", shape);
        shape = null;
        settle();
        return;
      }
      switch (local) {
        case "style":
          styleName = null;
          return;
        case "creator":
        case "date":
          if (note !== null && field !== null) note[field.name] ??= field.text;
          field = null;
          return;
        case "p":
        case "h": {
          const p = paragraphs.pop();
          p?.to?.push(p.text);
          settle();
          return;
        }
        case "annotation":
          if (note !== null) words("cell-note", note);
          note = null;
          settle();
          return;
        case "table-cell":
        case "covered-table-cell":
          if (nested === 0) endCell();
          return;
        case "table-row":
          if (nested === 0) endRow();
          return;
        case "table": {
          if (nested > 0) {
            nested--;
            return;
          }
          if (inRow) endRow();
          const last = sheet?.rows.end() ?? null;
          if (last !== null) take(last);
          sheet = null;
        }
      }
    },
    text(t) {
      if (skip.on) return;
      if (field !== null) {
        hand.add(t.length);
        field.text += t;
      } else append(t);
    },
  };
  const scan = await scanWhole(file, part, reader, taken);
  if (!scan.ok) return scan;
  // Two sheets of one name would give their rows one place; and a part with no spreadsheet in it is not a workbook's.
  if (malformed || !spreadsheet) return { ok: false, code: "part-malformed", part, detail: null };
  // Markup cut short leaves the sheet and the row it was in open: the cells of them that were whole are read. A cell
  // that is cut is not given, since half a figure is another figure.
  cell = null;
  if (inRow) endRow();
  const cut = (sheet as Sheet | null)?.rows.end() ?? null;
  if (cut !== null) take(cut);
  if (taken.refusal !== null) return taken.refusal;
  notes.push(...scan.unread);
  if (misplaced > 0) notes.push(unread("part-malformed", { part, count: misplaced }));
  if (changes > 0) notes.push(unread("part-not-opened", { part, count: changes }));
  return { sheets, beside, links, named, sources, listens, unread: notes };
}

/** The headers and footers of the document's pages, each master page's own words: what a program puts in when it prints
 * (a page's number, a sheet's name) is left out, and so is one that is not shown. */
async function readHeaders(
  file: OfficeFile,
  notes: Unread[],
): Promise<{ readonly elements: readonly Element[] } | DocumentRefusal> {
  const elements: Element[] = [];
  const places = new PartPlaces();
  const taken = new Taken();
  const names = new Names(taken);
  const printed = new Skip();
  const hand = new Hand(taken);
  let page = "";
  let open: { readonly kind: "header" | "footer"; readonly local: string; readonly lines: string[] } | null = null;
  let line = "";
  const reader: PartReader = {
    open(local, attrs, empty) {
      if (printed.on) {
        printed.open(local, empty, false);
        return;
      }
      const name = names.open(local, attrs, empty);
      if (name === null) return;
      if (name === "style:master-page") page = attrs.get("name") ?? "";
      const found = /^style:(header|footer)(?:-left|-first)?$/.exec(name)?.[1];
      if (found !== undefined && !empty && attrs.get("display") !== "false")
        open = { kind: found === "header" ? "header" : "footer", local, lines: [] };
      else if (open === null) return;
      else if (name === "text:p" || name === "text:h") line = "";
      else if (name === "text:s" || name === "text:tab" || name === "text:line-break") {
        hand.add(1);
        line += " ";
      } else if (/^text:(?:sheet-name|page-number|page-count|date|time|title|file-name)$/.test(name))
        printed.open(local, empty, true);
    },
    close(local) {
      if (printed.close(local) || !names.close(local) || open === null) return;
      if (local === "p" || local === "h") {
        hand.add();
        if (/[\p{L}\p{N}]/u.test(line)) open.lines.push(line.trim());
        line = "";
      } else if (local === open.local) {
        const { kind, lines } = open;
        open = null;
        line = "";
        hand.empty();
        if (lines.length === 0) return;
        const text = kept(lines.join("\n"));
        taken.keep(text);
        elements.push({ kind, place: places.place(STYLES, `${page} ${kind}`.trim()), text });
      }
    },
    text(t) {
      if (open === null || printed.on) return;
      hand.add(t.length);
      line += t;
    },
  };
  if (!hasPart(file, STYLES)) return { elements };
  const read = await scanSide(file, STYLES, reader, notes, taken);
  return typeof read !== "boolean" ? read : { elements: read ? elements : [] };
}

/** What the file states about itself. */
// canon:k0f1cb — An office document a public body published is a public record, and its envelope is surfaced, not redacted
async function readMeta(
  file: OfficeFile,
): Promise<{ readonly properties: DocumentProperties | null; readonly unread: Unread | null } | DocumentRefusal> {
  if (!hasPart(file, META)) return { properties: null, unread: null };
  const taken = new Taken();
  const names = new Names(taken);
  const stated = new Map<string, string>();
  let field: { readonly name: string; readonly local: string; text: string } | null = null;
  const reader: PartReader = {
    open(local, attrs, empty) {
      const name = names.open(local, attrs, empty);
      if (field === null && name !== null && !empty && /^(?:dc|meta):/.test(name) && !stated.has(name))
        field = { name, local, text: "" };
    },
    close(local) {
      if (!names.close(local) || field?.local !== local) return;
      stated.set(field.name, field.text);
      field = null;
    },
    text(t) {
      if (field !== null) field.text += t;
    },
  };
  const lost: Unread[] = [];
  const declared = file.container.byName.get(META)?.uncompressedSize ?? 0;
  const over = declared > readBounds.office.structural_part_bytes.standard;
  const read = over ? false : await scanSide(file, META, reader, lost, taken);
  if (typeof read !== "boolean") return read;
  if (!read) {
    const detail = over ? "over-limit" : (lost[0]?.detail ?? null);
    return { properties: null, unread: unread("properties-unread", { part: META, detail }) };
  }
  const get = (name: string): string | null => stated.get(name) ?? null;
  return {
    properties: {
      creator: get("meta:initial-creator"),
      lastModifiedBy: get("dc:creator"),
      created: get("meta:creation-date"),
      modified: get("dc:date"),
      title: get("dc:title"),
      revision: get("meta:editing-cycles"),
    },
    unread: lost[0] === undefined ? null : unread("properties-unread", { part: META }),
  };
}

/** The files the package embeds: each member that is not the package's own part, an image or a font, with those its
 * manifest lists and it does not hold, and those it holds encrypted. */
async function readEmbedded(
  file: OfficeFile,
  notes: Unread[],
): Promise<
  | { readonly held: readonly string[]; readonly absent: readonly string[]; readonly encrypted: readonly string[] }
  | DocumentRefusal
> {
  const isImage = (name: string): boolean =>
    /^Pictures\//.test(name) && Object.hasOwn(IMAGE_TYPES, /\.([^./]+)$/.exec(name)?.[1]?.toLowerCase() ?? "");
  const isEmbedded = (name: string): boolean => !OWN.test(name) && !OWN_FOLDER.test(name) && !isImage(name);
  const absent: string[] = [];
  const encrypted = new Set<string>();
  const taken = new Taken();
  let entry = "";
  const reader: PartReader = {
    open(local, attrs) {
      if (local === "encryption-data") encrypted.add(entry);
      if (local !== "file-entry") return;
      const path = attrs.get("full-path") ?? "";
      entry = path === "" || path.endsWith("/") ? "" : resolveTarget("", path);
      if (entry === "" || !isEmbedded(entry) || hasPart(file, entry)) return;
      taken.keep(entry);
      absent.push(entry);
    },
    close() {},
    text() {},
  };
  const lost: Unread[] = [];
  const read = await scanSide(file, odfManifestPart, reader, lost, taken);
  if (typeof read !== "boolean") return read;
  if (lost.length > 0) notes.push(unread("links-unread", { part: odfManifestPart, detail: lost[0]?.detail ?? null }));
  const members = partNames(file).filter(isEmbedded);
  return {
    held: members.filter((name) => !encrypted.has(name)),
    absent: read ? [...new Set(absent)] : [],
    encrypted: read ? members.filter((name) => encrypted.has(name)) : [],
  };
}

/** Opens an ODS. */
export async function openOds(file: OfficeFile): Promise<OfficeOpened | DocumentRefusal> {
  const meta = await readMeta(file);
  if ("ok" in meta) return meta;
  const markup = file.container.byName.get(file.mainPart)?.uncompressedSize ?? 0;
  const bytes = bytesInFile(file, file.mainPart);
  // What the content holds beside its rows, once it was walked to its end.
  let beside: Content["beside"] | null = null;

  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
  const structure = async (): Promise<DocumentStructure | DocumentRefusal> => {
    const content = await walkContent(file, new Taken(markup), () => {});
    if ("ok" in content) return content;
    const missing: Unread[] = [...content.unread];
    if (meta.unread !== null) missing.push(meta.unread);
    const names = new SheetNames(content.sheets.map((s) => s.name));
    const facts = new Map<string, SheetFacts>(
      content.sheets.map((s) => [s.name, { formatRows: null, formatColumns: null, usedRange: usedRange(s.rows.used) }]),
    );
    const named = content.named.flatMap(({ name, address }) => {
      const place = placeOfAddress(address, names);
      return place === null || place === "absent" ? [] : [{ name, place }];
    });
    const defined = new Set(content.named.map((n) => n.name.toLowerCase()));

    const embedded = await readEmbedded(file, missing);
    if ("ok" in embedded) return embedded;
    const found = await embeddedLinks(file, embedded.held, () => null);
    if (!found.ok) return found;
    const links: DocumentLink[] = [
      ...content.links.map(({ url, from }) => linkOf(url, from, names, defined)),
      ...found.links,
      ...embedded.encrypted.map(
        (target) => ({ partition: "undetermined", why: "embedded-unreadable", target, from: null }) as const,
      ),
      ...embedded.absent.map(
        (target) => ({ partition: "undetermined", why: "target-absent", target, from: null }) as const,
      ),
    ];
    const { images, why } = await containerImages(file.source, file.container, "Pictures/", IMAGE_TYPES);
    if (why?.code === "media-part-unreadable" && why.cause === "source-unreadable") return refused("source-unreadable");
    return {
      ok: true,
      facts: sheetFacts(facts, file, images),
      tables: [],
      named,
      images,
      imagesWhy: why,
      links,
      properties: meta.properties,
      envelope: content.beside
        .filter((b) => b.kind === "cell-note")
        .map(({ sheet, words }, n) => noteOfEnvelope(words, sheet.name, file.mainPart, n)),
      active: activeOf(file, content),
      unread: missing,
    };
  };

  return {
    ok: true,
    title: titleOf(meta.properties?.title ?? null),
    sections: [
      ...rowSections(
        { name: file.mainPart, markup, bytes },
        async (taken, take): Promise<RowsWalked | DocumentRefusal> => {
          const content = await walkContent(file, taken, take);
          if ("ok" in content) return content;
          beside = content.beside;
          return { unread: content.unread, lost: false };
        },
      ),
      {
        bytes: bytesInFile(file, STYLES),
        async read() {
          const elements: Element[] = [];
          const notes: Unread[] = [];
          if (beside === null) {
            const content = await walkContent(file, new Taken(markup), () => {});
            if ("ok" in content) return content;
            beside = content.beside;
          }
          const places = new PartPlaces();
          for (const { kind, sheet, words } of beside)
            elements.push({
              kind,
              place: places.place(
                file.mainPart,
                kind === "text-box" ? `${sheet.name} text box` : (words.at?.ref ?? `${sheet.name} note`),
              ),
              text: words.text,
              hidden: sheet.hidden,
              anchor: words.at,
            });
          const headers = await readHeaders(file, notes);
          if ("ok" in headers) return headers;
          elements.push(...headers.elements);
          return { ok: true, elements, unread: notes };
        },
      },
    ],
    unread: partNames(file)
      .filter((name) => OBJECT.test(name))
      .map((part) => unread("part-not-opened", { part })),
    structure,
  };
}

/** What of the package can act when a program opens it, in the package's order. Its Basic and its scripts are listed
 * and not opened, so none of their names are given. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
// canon:m378h9 — No macro in a workbook is run, and no external link is followed
function activeOf(file: OfficeFile, content: Content): ActivePart[] {
  const active: ActivePart[] = [];
  for (const part of partNames(file)) {
    if (SCRIPTS.test(part)) {
      const macros = { parts: [part], modules: [], autoRun: [], suspicious: [], events: [] };
      active.push({ kind: "macros", part, macros: { ...macros, unread: [{ part, code: "macro-not-read" }] } });
    } else if (OBJECT.test(part)) active.push({ kind: "object", part });
    else if (part === file.mainPart) {
      if (content.listens) active.push({ kind: "script-event", part });
      for (const target of content.sources)
        active.push({ kind: "external", link: { part, type: "table-source", target } });
    }
  }
  return active;
}

/** A link a cell or a shape makes: to a place in the document where it begins with `#`, else to an address outside. */
// canon:2c79mb — Every link is put in one of four partitions
function linkOf(url: string, from: Extent | null, names: SheetNames, defined: ReadonlySet<string>): DocumentLink {
  if (!url.startsWith("#")) return outsideLink(url, from);
  const name = url.slice(1);
  const place = placeOfAddress(name, names);
  if (place !== null && place !== "absent") return { partition: "anchor", name: url, to: place, from };
  // A sheet is named alone, or a defined name.
  return names.find(name) !== null || defined.has(name.toLowerCase())
    ? { partition: "anchor", name: url, to: null, from }
    : { partition: "undetermined", why: "place-absent", target: url, from };
}
