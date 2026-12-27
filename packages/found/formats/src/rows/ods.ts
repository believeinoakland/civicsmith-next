// An ODS as a document: the rows of every sheet, then the notes on cells and the words of shapes, then the headers and
// footers its pages print with; and its structure. Its sheets stand in one part, scanned as it comes and never held
// whole: a window of its text is all that is kept (`held.ts`), and its markup is held only to the archive's limits. A
// cell's text is what `readCells` gives for it. What the package holds beside its sheets is read as for every
// OpenDocument file, by `src/odf/package.ts`.

import type { Extent, SheetFacts } from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DocumentLink,
  DocumentRefusal,
  DocumentStructure,
  EnvelopeRead,
  HiddenPart,
  Unread,
} from "../../contract.ts";
import { GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { readObject } from "../odf/chart.ts";
import { Backgrounds, HidingStyles } from "../odf/hidden.ts";
import {
  activeOf,
  embeddedOf,
  encrypted,
  memberLinks,
  memberNamed,
  objectsOf,
  picturesOf,
  readManifest,
  readMeta,
  STYLES_PART,
} from "../odf/package.ts";
import { PREFIXES } from "../odf/tree.ts";
import { Acts, Frames, leadsOut, memberOf } from "../odf/walk.ts";
import { cellOf, OdsHidden, repeats, valueOf } from "../ods.ts";
import { outsideLink } from "../office/links.ts";
import { bytesInFile, hasPart, partNames, scanPart } from "../office/parts.ts";
import { titleOf } from "../office/properties.ts";
import type { Attributes, PartReader } from "../office/scan.ts";
import { stretchBy } from "../office/stretch.ts";
import type { OfficeFile, OfficeOpened, SectionRead } from "../reader.ts";
import { type HiddenRun, hiddenParts } from "../sheet.ts";
import type { StructureStretch } from "../structure.ts";
import { type Element, isVisible, PartPlaces, refused, STATED, stating, unread } from "../units.ts";
import { attr, qattr } from "../xml.ts";
import type { SheetNote } from "./beside.ts";
import { type Block, cellPlace, RowBlocks, type RowCell, usedRange } from "./blocks.ts";
import { AGAIN, Hand, isPassed, kept, type RowsWalked, rowSections, scanSide, symbolsOf, Taken } from "./held.ts";
import { placeOfAddress, SheetNames } from "./names.ts";
import { hiddenOfEnvelope, noteOfEnvelope, sheetFacts } from "./structure.ts";

const KNOWN: ReadonlySet<string> = new Set(PREFIXES.values());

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
        if (name.startsWith("xmlns:")) this.bound.set(name.slice(6), PREFIXES.get(value) ?? null);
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

/** Words of a sheet outside its cells: a note, a shape's, or what is said of a picture. */
type Beside = {
  readonly kind: "cell-note" | "text-box" | "picture-text";
  readonly sheet: Sheet;
  readonly words: SheetNote;
  /** Whether the file hides the drawing it is of. */
  readonly hidden: boolean;
};

/** What a walk of the content told; `links` is each address with the cell it is made from. */
type Content = {
  /** How many hidden parts, notes, shapes, sayings, links and named ranges there are, by which a reach is counted,
   * and how many notes stand before those kept. */
  readonly items: number;
  readonly notesBefore: number;
  readonly sheets: readonly Sheet[];
  /** What of the sheets is hidden. */
  readonly hidden: readonly HiddenPart[];
  readonly beside: readonly Beside[];
  readonly links: readonly { readonly url: string; readonly from: Extent | null }[];
  readonly named: readonly { readonly name: string; readonly address: string }[];
  /** What it names to be fetched or run. */
  readonly acts: Acts;
  /** The sheet and the cell each embedded object is drawn at, by its member's name. */
  readonly objects: ReadonlyMap<
    string,
    { readonly sheet: Sheet; readonly at: Extent | null; readonly hidden: boolean }
  >;
  readonly unread: readonly Unread[];
};

type Cell = Parameters<typeof cellOf>[0] & { readonly copies: number; readonly paragraphs: string[] };
/** Words being gathered, and the shape element they stand in. */
type Open = {
  local: string;
  depth: number;
  author: string | null;
  date: string | null;
  readonly lines: string[];
  readonly hidden: boolean;
};

/** Which of what stands beside the rows a walk keeps: what is hidden, the notes, the words of shapes, what is said of
 * pictures, the links and the named ranges, by their number among them all, from `from` up to `to` and without it. A
 * workbook may hold more than can be kept at once, and is then walked again for each stretch of them. `passes` is told of
 * each note, shape and saying that is not kept and stands before, `linked` of the address of every link, and `defines` of
 * every name. */
// canon:8gthb9 — A document's structure is given in pieces, so that how many changes, links or tables it holds never stops its reading
type Reach = {
  readonly from: number;
  readonly to: number;
  readonly passes?: (name: string) => void;
  readonly linked?: (url: string) => void;
  readonly defines?: (name: string) => void;
};
const ALL: Reach = { from: 0, to: Number.POSITIVE_INFINITY };
const NONE: Reach = { from: 0, to: 0 };

/** What names something beside the rows in its part. */
const nameOf = ({
  kind,
  sheet,
  at,
}: Pick<Beside, "kind"> & { readonly sheet: string; readonly at: Extent | null }): string =>
  kind === "cell-note" ? (at?.ref ?? `${sheet} note`) : `${sheet} ${kind === "text-box" ? "text box" : "picture"}`;

/** Walks the content part, giving each sheet's blocks to `take` as each is whole. `progress` is kept as it goes. */
// canon:66ax1y — What an OpenDocument reader does not open, stated
async function walkContent(
  file: OfficeFile,
  taken: Taken,
  take: (block: Block) => void,
  reach: Reach,
  progress: { items: number } = { items: 0 },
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
  progress.items = 0;
  const keeps = (): boolean => progress.items >= reach.from && progress.items < reach.to;
  // Each hidden run may still grow, so what is hidden is told of the sheets once all is walked.
  const hidden: { readonly sheet: Sheet; readonly own: boolean; readonly runs: readonly HiddenRun[] }[] = [];
  const hides = (on: Sheet, run: HiddenRun | null): void => {
    const asked = keeps();
    progress.items++;
    if (!asked) return;
    taken.keep();
    hidden.push({ sheet: on, own: run === null, runs: run === null ? [] : [run] });
  };
  let hiding = new OdsHidden(() => {});
  let notesBefore = 0;
  const acts = new Acts(part, taken, keeps);
  const objects = new Map<string, { sheet: Sheet; at: Extent | null; hidden: boolean }>();
  const notes: Unread[] = [];
  let spreadsheet = false;
  let malformed = false;
  let changes = 0;
  // The objects written in the markup itself.
  let within = 0;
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
  // What is being said of a drawing, and a title that waits for its description.
  let saying: string | null = null;
  let titled: string | null = null;
  const frames = new Frames();
  const styles = new HidingStyles();
  const backgrounds = new Backgrounds([styles]);
  // How many there are, and the first of them: every walk tells them all, however few of the other things it keeps.
  const pictures: { count: number; readonly first: Partial<Unread>[] } = { count: 0, first: [] };
  // A paragraph may hold a note or a shape, which has paragraphs of its own; each keeps its words and where they go.
  const paragraphs: { text: string; readonly to: string[] | null }[] = [];

  // What a row's cells say, and what is said by all that is open and not yet given its place.
  const rowInHand = new Hand(taken);
  const hand = new Hand(taken);
  const settle = (): void => {
    if (cell === null && note === null && shape === null && paragraphs.length === 0) hand.empty();
  };

  const opened = (local: string, hidden = false): Open => ({
    local,
    depth: 1,
    author: null,
    date: null,
    lines: [],
    hidden,
  });
  const here = (on: Sheet): SheetNote["at"] =>
    cell === null || rowAt > GRID_ROWS || cell.column > GRID_COLUMNS ? null : cellPlace(on.name, rowAt, cell.column);
  /** A picture is shown here. */
  const shows = (on: Sheet): void => {
    if (pictures.count++ >= STATED) return;
    taken.keep();
    pictures.first.push({ part, at: here(on) });
  };
  const words = (kind: Beside["kind"], { author, date, lines }: Pick<Open, "author" | "date" | "lines">): void => {
    const text = kept(lines.join("\n"));
    if (sheet === null || !/\S/.test(text)) return;
    const at = here(sheet);
    const asked = keeps();
    const before = progress.items++ < reach.from;
    if (before) {
      if (kind === "cell-note") notesBefore++;
      reach.passes?.(nameOf({ kind, sheet: sheet.name, at }));
    }
    if (!asked) return;
    taken.keep(text, author, date);
    const hidden = kind !== "cell-note" && shape?.hidden === true;
    beside.push({ kind, sheet, words: { at, author, date, text }, hidden });
  };
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  const says = (text: string | null): void => {
    const lines = [titled, text].filter((s) => s !== null && isVisible(s)) as string[];
    titled = null;
    if (lines.length > 0) words("picture-text", { author: null, date: null, lines });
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
        // The link to another program stands among the values it last gave.
        if (local === "dde-source") acts.see("office:dde-source", attrs);
        return;
      }
      const name = names.open(local, attrs, empty);
      if (name === null) return;
      acts.see(name, attrs);
      if (titled !== null && name !== "svg:desc") says(null);
      if (shape !== null && local === shape.local && !empty) shape.depth++;
      if (sheet === null) styles.see(name, attrs, (chars) => taken.text(chars));
      const behind = backgrounds.behind(name, attrs);
      if (!empty || name !== "draw:frame") frames.enter(name, behind);
      if (behind && sheet !== null && name.startsWith("draw:") && (empty || name !== "draw:frame")) shows(sheet);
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
          if (sheet !== null) {
            if (!empty) nested++;
            return;
          }
          const stated = attr(all, "name");
          const key = (stated ?? "").toLowerCase();
          if (stated === null || sheetNames.has(key)) malformed = true;
          sheetNames.add(key);
          const display = attr(all, "display") ?? (hiddenStyles.has(attr(all, "style-name") ?? "") ? "false" : "true");
          const unseen = display === "false";
          const on: Sheet = { name: stated ?? "", hidden: unseen, rows: new RowBlocks(stated ?? "", unseen, taken) };
          sheet = on;
          if (unseen) hides(on, null);
          hiding = new OdsHidden((run) => hides(on, run));
          if (behind) shows(sheet);
          sheets.push(sheet);
          const { key: limit, standard } = readBounds.sheet.sheets;
          if (sheets.length > standard)
            taken.refusal ??= { ok: false, code: "over-limit", key: limit, limit: standard, size: sheets.length };
          rowAt = 0;
          if (empty) sheet = null;
          return;
        }
        case "table:table-column":
        case "table:table-column-group":
        case "table:table-row-group":
          if (sheet === null || nested > 0) return;
          hiding.open(name, all);
          if (empty && name !== "table:table-column") hiding.closeGroup();
          return;
        case "table:table-row":
          if (sheet === null || nested > 0) return;
          // A row its markup never closed ends where the next begins.
          if (inRow) endRow();
          hiding.open(name, all);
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
          if (behind) shows(sheet);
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
          reach.linked?.(url);
          const asked = keeps();
          progress.items++;
          if (!asked) return;
          taken.keep(url);
          const at = sheet !== null && cell !== null && rowAt <= GRID_ROWS && cell.column <= GRID_COLUMNS;
          links.push({ url: kept(url), from: at ? cellPlace(sheet?.name ?? "", rowAt, cell?.column ?? 1) : null });
          return;
        }
        case "table:named-range":
        case "table:database-range": {
          const called = attr(all, "name");
          const address = attr(all, name === "table:named-range" ? "cell-range-address" : "target-range-address");
          if (called === null || address === null) return;
          reach.defines?.(called);
          const asked = keeps();
          progress.items++;
          if (!asked) return;
          taken.keep(called, address);
          named.push({ name: kept(called), address: kept(address) });
          return;
        }
        case "table:table-source": {
          const target = attr(all, "href");
          // A linked sheet's source is another file, however its address is written.
          if (target !== null && !leadsOut(target)) acts.names("table-source", target);
          return;
        }
        case "svg:title":
        case "svg:desc":
          if (!empty) saying = "";
          return;
        case "draw:object":
        case "draw:object-ole": {
          const href = attr(all, "href");
          if (href === null) within++;
          const drawn = memberOf(href ?? "").replace(/\/+$/, "");
          if (sheet === null || drawn === "" || objects.has(drawn)) return;
          taken.keep(drawn);
          objects.set(drawn, { sheet, at: here(sheet), hidden: shape?.hidden === true });
          return;
        }
        default:
          if (name.startsWith("draw:") && !empty && sheet !== null && shape === null)
            shape = opened(local, attr(all, "display") === "none");
      }
    },
    close(local) {
      if (skip.close(local) || !names.close(local)) return;
      if (local === "frame" && frames.leave("draw:frame") && sheet !== null) shows(sheet);
      if (saying !== null) {
        if (local === "title") titled = saying;
        else says(saying);
        saying = null;
        return;
      }
      if (titled !== null) says(null);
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
        case "table-column-group":
        case "table-row-group":
          if (nested === 0) hiding.closeGroup();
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
      if (saying !== null) {
        hand.add(t.length);
        saying += t;
      } else if (field !== null) {
        hand.add(t.length);
        field.text += t;
      } else append(t);
    },
  };
  const scan = await scanPart(file, part, reader, taken);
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
  if (misplaced > 0) notes.push(unread("part-malformed", true, { part, count: misplaced }));
  if (within > 0) notes.push(unread("part-not-opened", true, { part, count: within }));
  if (changes > 0) notes.push(unread("part-not-opened", true, { part, count: changes }));
  notes.push(...stating("picture-unread", true, pictures.first, pictures.count));
  const parts = hidden.flatMap(({ sheet: { name }, own, runs }) =>
    hiddenParts({ name, state: own ? "hidden" : "visible" }, runs),
  );
  const { items } = progress;
  return { items, notesBefore, sheets, hidden: parts, beside, links, named, acts, objects, unread: notes };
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
  // The pictures in the headers and footers, and behind the pages.
  let pictures = 0;
  const frames = new Frames();
  const styles = new HidingStyles();
  const backgrounds = new Backgrounds([styles]);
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
      if (open === null) styles.see(name, attrs, (chars) => taken.text(chars));
      const behind = backgrounds.behind(name, attrs);
      if (behind && (name === "style:master-page" || (open !== null && (empty || name !== "draw:frame")))) pictures++;
      if (open !== null && !(empty && name === "draw:frame")) frames.enter(name, behind);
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
      if (local === "frame" && frames.leave("draw:frame")) pictures++;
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
        elements.push({ kind, place: places.place(STYLES_PART, `${page} ${kind}`.trim()), text });
      }
    },
    text(t) {
      if (open === null || printed.on) return;
      hand.add(t.length);
      line += t;
    },
  };
  if (!hasPart(file, STYLES_PART)) return { elements };
  const read = await scanSide(file, STYLES_PART, reader, notes, taken);
  if (typeof read !== "boolean") return read;
  if (!read) return { elements: [] };
  if (pictures > 0) notes.push(unread("picture-unread", true, { part: STYLES_PART, count: pictures }));
  return { elements };
}

/** Opens an ODS. */
export async function openOds(file: OfficeFile): Promise<OfficeOpened | DocumentRefusal> {
  const manifest = await readManifest(file, new Taken());
  if ("code" in manifest) return manifest;
  const locked = encrypted(manifest, file.mainPart);
  if (locked !== null) return locked;
  const meta = await readMeta(file, manifest, new Taken());
  if ("code" in meta) return meta;
  const markup = file.container.byName.get(file.mainPart)?.uncompressedSize ?? 0;
  const bytes = bytesInFile(file, file.mainPart);
  // What the content holds beside its rows, once it was walked to its end.
  let known: Pick<Content, "beside" | "objects"> | null = null;
  // Whether it is more than is held at once, once that is known: `known` then has none of what a reach counts.
  let many = false;
  const besideRows = async (): Promise<Pick<Content, "beside" | "objects"> | DocumentRefusal> => {
    if (known !== null) return known;
    const content = await contentOf();
    if (!("ok" in content)) known = content;
    return content;
  };
  /** The whole content but for its rows; one of too many things to hold has none of them. */
  const contentOf = async (reach: Reach = NONE): Promise<Content | DocumentRefusal> => {
    if (!many) {
      const taken = new Taken(markup);
      const content = await walkContent(file, taken, () => {}, { ...reach, ...ALL });
      if (!("ok" in content) || taken.refusal === null) return content;
      many = true;
    }
    return walkContent(file, new Taken(markup), () => {}, { ...reach, ...NONE });
  };

  /** What stands beside the rows from its `from`th on, as much as is held at once, and where the rest begins; and how
   * many of each name stand before. */
  const stretchAt = async (from: number, linked?: Reach["linked"]) => {
    const read = await stretchBy<Content, Taken>(
      from,
      async (to, taken) => {
        const progress = { items: 0 };
        const reach = { from, to, ...(linked === undefined ? {} : { linked }) };
        const content = await walkContent(file, taken, () => {}, reach, progress);
        return { read: content, reached: Math.max(0, progress.items - 1), total: "ok" in content ? 0 : content.items };
      },
      (share) => new Taken(markup, share),
    );
    if (!read.ok) return read;
    const { read: content, next } = read;
    const names = new Map(content.beside.map((b) => [besideName(b), 0]));
    if (from > 0 && names.size > 0) {
      const passes = (name: string): void => {
        const count = names.get(name);
        if (count !== undefined) names.set(name, count + 1);
      };
      const before = await walkContent(file, new Taken(markup), () => {}, { from, to: from, passes });
      if ("ok" in before) return before;
    }
    return { ok: true as const, content, next, names };
  };
  const namedOf = (content: Content): DocumentStructure["named"] => {
    const names = new SheetNames(content.sheets.map((s) => s.name));
    return content.named.flatMap(({ name, address }) => {
      const place = placeOfAddress(address, names);
      return place === null || place === "absent" ? [] : [{ name, place }];
    });
  };
  const besideName = ({ kind, sheet, words }: Beside): string => nameOf({ kind, sheet: sheet.name, at: words.at });
  const besideElements = (beside: Content["beside"], before: ReadonlyMap<string, number>): Element[] => {
    const places = new PartPlaces();
    for (const [name, count] of before) places.begins(file.mainPart, name, count);
    return beside.map((b) => ({
      kind: b.kind,
      place: places.place(file.mainPart, besideName(b)),
      text: b.words.text,
      hidden: b.sheet.hidden || b.hidden,
      anchor: b.words.at,
    }));
  };

  /** The words of the charts drawn on its sheets, and what of them and of its other objects was not read. */
  const chartsOf = async (drawings: Content["objects"]): Promise<SectionRead | DocumentRefusal> => {
    const elements: Element[] = [];
    const notes: Unread[] = [];
    for (const [name, part] of objectsOf(file, drawings.keys()).parts) {
      const drawn = drawings.get(name);
      const lost: Unread[] = [];
      const read = await readObject(file, manifest, name, part, lost);
      if (!read.ok) return read;
      const at = drawn?.at ?? null;
      for (const u of lost) notes.push({ ...u, at });
      if (read.text !== null)
        elements.push({
          kind: "graphic-text",
          place: new PartPlaces().place(part, null),
          text: read.text,
          hidden: drawn !== undefined && (drawn.sheet.hidden || drawn.hidden),
          anchor: at,
        });
    }
    return { ok: true, elements, unread: notes };
  };

  const envelopeOf = ({ hidden, beside, notesBefore }: Content): readonly EnvelopeRead[] => [
    ...hidden.map(hiddenOfEnvelope),
    ...beside
      .filter((b) => b.kind === "cell-note")
      .map(({ sheet, words }, n) => noteOfEnvelope(words, sheet.name, file.mainPart, notesBefore + n)),
  ];

  // The files links name, each made a link once, however many stretches name it.
  const files = new Map<string, DocumentLink>();
  /** The links of a walk; `whole` says that it kept every named range one may go to, which are else looked for. */
  const linksOf = async (content: Content, whole: boolean): Promise<readonly DocumentLink[] | DocumentRefusal> => {
    const names = new SheetNames(content.sheets.map((s) => s.name));
    const defined = new Set(whole ? content.named.map((n) => n.name.toLowerCase()) : []);
    const wanted = new Set(
      whole ? [] : content.links.flatMap(({ url }) => (url.startsWith("#") ? [url.slice(1).toLowerCase()] : [])),
    );
    if (wanted.size > 0) {
      const defines = (name: string): void => {
        const folded = name.toLowerCase();
        if (wanted.has(folded)) defined.add(kept(folded));
      };
      const walked = await walkContent(file, new Taken(markup), () => {}, { ...NONE, defines });
      if ("ok" in walked) return walked;
    }
    const members = content.links.map((l) => memberNamed(file, l.url));
    const missing = new Set(members.flatMap((n) => (n === null || files.has(n) ? [] : [n])));
    const others = await memberLinks(file, manifest, [...missing], () => null);
    if (!others.ok) return others;
    for (const [n, link] of others.links) files.set(n, link);
    return content.links.map(({ url, from }, k) => {
      const member = files.get(members[k] ?? "");
      return member === undefined ? linkOf(url, from, names, defined) : { ...member, from };
    });
  };

  // canon:2j973e — A container's extents have three states, and are never zero
  // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
  const structure = async (stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> => {
    if (!(stretch === null || isCount(stretch) || stretch === "end")) return refused("cursor-differs");
    // The files of the package that links name, told of every link whatever is kept.
    const linked = new Set<string>();
    const tells = (url: string): void => {
      const member = memberNamed(file, url);
      if (member !== null) linked.add(member);
    };
    const wasMany = many;
    let content: Content | DocumentRefusal | null = null;
    if (stretch === "end" || !wasMany) content = await contentOf({ ...NONE, linked: tells });
    if (content !== null && "ok" in content) return content;
    if (many && stretch !== "end") {
      const from = stretch ?? 0;
      const read = await stretchAt(from);
      if (!("content" in read)) return read;
      const links = await linksOf(read.content, from === 0 && read.next === null);
      if ("ok" in links) return links;
      return {
        ok: true,
        lists: {
          named: namedOf(read.content),
          links,
          envelope: envelopeOf(read.content),
          active: read.content.acts.external.map((link) => ({ kind: "external", link })),
        },
        next: read.next ?? "end",
      };
    }
    if (content === null) return refused("cursor-differs");
    const charts = await chartsOf(content.objects);
    if (!charts.ok) return charts;
    const missing: Unread[] = [...content.unread, ...charts.unread, ...manifest.unread, ...meta.unread];
    const facts = new Map<string, SheetFacts>(
      content.sheets.map((s) => [s.name, { formatRows: null, formatColumns: null, usedRange: usedRange(s.rows.used) }]),
    );
    const { acts } = content;
    const objects = objectsOf(file, content.objects.keys());
    const drawn = content.objects;
    const fonts = new Set([...acts.fonts, ...partNames(file).filter((n) => n.startsWith("Fonts/"))]);
    const embedded = await embeddedOf(file, manifest, fonts, (part) => {
      const object = objects.of(part);
      return object === null ? null : (drawn.get(object)?.at ?? null);
    });
    if (!embedded.ok) return embedded;
    const own = await linksOf(content, true);
    if ("ok" in own) return own;
    // A link to a file of the package is that file, by its hash; one that is embedded besides is listed once.
    const links: DocumentLink[] = [
      ...own,
      ...[...embedded.links].flatMap(([name, link]) => (link.from === null && linked.has(name) ? [] : [link])),
    ];
    const pictures = await picturesOf(file);
    if ("code" in pictures) return pictures;
    const { images, imagesWhy } = pictures;
    return {
      ok: true,
      facts: sheetFacts(facts, file, images),
      tables: [],
      named: namedOf(content),
      images,
      imagesWhy,
      links,
      properties: meta.properties,
      envelope: envelopeOf(content),
      active: activeOf(
        file,
        objects,
        [acts, ...(meta.acts instanceof Acts ? [meta.acts] : [])],
        meta.acts === null || meta.acts instanceof Acts ? [] : [meta.acts],
      ),
      unread: missing,
    };
  };

  return {
    ok: true,
    title: titleOf(meta.properties?.title ?? null),
    sections: [
      ...rowSections(
        { name: file.mainPart, markup, bytes },
        async (taken, take): Promise<RowsWalked | DocumentRefusal | typeof AGAIN> => {
          const content = await walkContent(file, taken, take, many ? NONE : ALL);
          if ("ok" in content) {
            if (many || taken.refusal === null || isPassed(taken.refusal)) return content;
            many = true;
            return AGAIN;
          }
          known = content;
          return { unread: content.unread, lost: false };
        },
      ),
      {
        bytes: bytesInFile(file, STYLES_PART),
        async read(_, stretch) {
          const notes: Unread[] = [];
          let elements: Element[];
          if (stretch === null) {
            const content = await besideRows();
            if ("ok" in content) return content;
          }
          if (many || stretch !== null) {
            const from = stretch ?? 0;
            if (!isCount(from)) return refused("cursor-differs");
            const read = await stretchAt(from);
            if (!("content" in read)) return read;
            elements = besideElements(read.content.beside, read.names);
            if (read.next !== null)
              return { ok: true, elements, unread: symbolsOf(file.mainPart, elements), next: read.next };
          } else elements = besideElements(known?.beside ?? [], new Map());
          const headers = await readHeaders(file, notes);
          if ("ok" in headers) return headers;
          notes.push(...symbolsOf(file.mainPart, elements), ...symbolsOf(STYLES_PART, headers.elements));
          elements.push(...headers.elements);
          return { ok: true, elements, unread: notes };
        },
      },
      {
        bytes: 0,
        async read() {
          const content = await besideRows();
          if ("ok" in content) return content;
          return chartsOf(content.objects);
        },
      },
    ],
    unread: [],
    structure,
  };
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
