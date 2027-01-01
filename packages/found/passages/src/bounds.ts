// Whether an extent lies inside its document, judged against what the record knows of the document.
import type {
  BoundLevel,
  BoundUnchecked,
  ContainerKind,
  DocumentFacts,
  Extent,
  ExtentBounds,
  ExtentKind,
  Rect,
  SheetCellExtent,
  SheetRangeExtent,
} from "../contract.ts";
import { cellAt, rangeCorners } from "./a1.ts";
import { orderedRect, readExtent } from "./extent.ts";

type Container = Exclude<ContainerKind, null>;

/** The kinds that address a place in a document's body, by the documents each is addressed in. An image is judged on its
 *  own; a part outside the body and an envelope item are refused only by the documents that hold none. */
// canon:t6wzfm — A word-processing document is addressed by paragraph, never by page
// canon:1p1nf9 — An extent inside a web page is refused by name while no reader produces one
const HOLDS: { readonly [C in Container]: readonly ExtentKind[] } = {
  pdf: ["pdf-page"],
  "word-processing": ["doc-para", "doc-table"],
  spreadsheet: ["sheet-cell", "sheet-range"],
  presentation: ["slide-shape"],
  "plain-text": ["doc-para"],
  "web-page": ["doc-para"],
  image: ["pdf-page"],
};
const PLACE_KINDS: ReadonlySet<ExtentKind> = new Set(Object.values(HOLDS).flat());

/** The documents with no part outside the body and no envelope: a web page's reader places nothing but paragraphs, and a
 *  plain text and a standalone image are one piece. */
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
const NO_PARTS: ReadonlySet<Container> = new Set(["web-page", "plain-text", "image"]);

/** The documents whose own bytes hold members an image can be. */
const MEMBER_HOLDERS: ReadonlySet<Container> = new Set(["word-processing", "spreadsheet", "presentation"]);

/** How far a rectangle may sit past a page's box, or from a painted image's region, and still be read as on it or as
 *  it: the thousandth of a point a reader writes rectangles to, so a rectangle flush with an edge is never refused for
 *  rounding. */
const TOLERANCE = 0.001 + 1e-9;

/** The first bound left unchecked, kept while the rest are checked: a refusal found later is answered before it. */
interface Unchecked {
  level: BoundLevel;
  why: BoundUnchecked;
}

class Judge {
  first: Unchecked | null = null;
  unchecked(level: BoundLevel, why: BoundUnchecked = "not_held"): void {
    this.first ??= { level, why };
  }
}

const outside = (field: string, value: string | number, figure: number | null): ExtentBounds => ({
  ok: false,
  code: "extent_outside",
  field,
  value,
  figure,
});

const within = (outer: Rect, inner: Rect): boolean => {
  const o = orderedRect(outer);
  const i = orderedRect(inner);
  return i[0] >= o[0] - TOLERANCE && i[1] >= o[1] - TOLERANCE && i[2] <= o[2] + TOLERANCE && i[3] <= o[3] + TOLERANCE;
};

const sameRegion = (a: Rect, b: Rect): boolean => {
  const p = orderedRect(a);
  const q = orderedRect(b);
  return p.every((v, i) => Math.abs(v - (q[i] as number)) <= TOLERANCE);
};

/** The kind, or an envelope item's anchor's, addresses no place in this kind of document, or names a member of a
 *  document that holds none. */
function misfit(extent: Extent, container: ContainerKind): ExtentBounds | null {
  if (container === null || extent.kind === "document") return null;
  if (extent.kind === "envelope" && extent.at !== null) {
    const anchor = misfit(extent.at, container);
    if (anchor !== null) return anchor;
  }
  if (extent.kind === "image") {
    if (extent.part !== undefined)
      return MEMBER_HOLDERS.has(container) ? null : { ok: false, code: "extent_not_a_container" };
    // An image on a page is painted on a page of a PDF; a standalone image is the whole of its one page.
    return container === "pdf" ? null : { ok: false, code: "extent_wrong_container", kind: extent.kind, container };
  }
  const placed = NO_PARTS.has(container) || PLACE_KINDS.has(extent.kind);
  if (placed && !HOLDS[container].includes(extent.kind))
    return { ok: false, code: "extent_wrong_container", kind: extent.kind, container };
  return null;
}

/** A run is a chunk of its unit, and the record holds no count of a unit's runs. */
function run(extent: { readonly run?: number }, judge: Judge): void {
  if (extent.run !== undefined) judge.unchecked("run_count");
}

function page(index: number, facts: DocumentFacts, judge: Judge): ExtentBounds | null {
  // A standalone image is one page by its kind, so its page is bounded whether or not a count is held.
  const pages = facts.container === "image" ? 1 : facts.pages;
  if (pages === null) judge.unchecked("page_count");
  else if (index >= pages) return outside("page", index, pages);
  return null;
}

function heldPart(part: string, facts: DocumentFacts, judge: Judge, fold: boolean): ExtentBounds | null {
  if (facts.parts === null) {
    judge.unchecked("part_list");
    return null;
  }
  const norm = (s: string): string => (fold ? s.trim().toLowerCase() : s.trim());
  const want = norm(part);
  return facts.parts.some((one) => norm(one) === want) ? null : outside("part", part, null);
}

/** A cell, or a range's corner farthest from the first cell. */
function farCorner(extent: SheetCellExtent | SheetRangeExtent): { readonly row: number; readonly col: number } {
  if (extent.kind === "sheet-cell") return cellAt(extent.cell) ?? { row: 0, col: 0 };
  const k = rangeCorners(extent.range);
  return { row: k?.r1 ?? 0, col: k?.c1 ?? 0 };
}

/** The bounds of one extent of a kind that addresses a place, a field's path prefixed where it is an anchor. */
function place(extent: Extent, facts: DocumentFacts, judge: Judge, at: string): ExtentBounds | null {
  switch (extent.kind) {
    case "document":
      return null;
    case "pdf-page": {
      const off = page(extent.page, facts, judge);
      if (off !== null) return off;
      if (extent.rect !== undefined) {
        // A rectangle is in PDF user space, which a standalone image does not have: no fact could ever place it.
        if (facts.container === "image") return outside("rect", JSON.stringify(orderedRect(extent.rect)), null);
        const box = facts.pageBoxes?.get(extent.page);
        if (box === undefined) judge.unchecked("page_box");
        else if (!within(box, extent.rect)) return outside("rect", JSON.stringify(orderedRect(extent.rect)), null);
      }
      run(extent, judge);
      return null;
    }
    case "image": {
      if (extent.part !== undefined) {
        if (facts.container === null) judge.unchecked("container_kind");
        return heldPart(extent.part, facts, judge, true);
      }
      const index = extent.page;
      const off = page(index, facts, judge);
      if (off !== null) return off;
      const painted = facts.pageImages?.get(index);
      if (painted === undefined) {
        judge.unchecked("page_images");
        return null;
      }
      const rect = extent.rect;
      const found = rect === undefined ? painted.length > 0 : painted.some((one) => sameRegion(one, rect));
      return found ? null : { ok: false, code: "extent_no_image_painted", page: index };
    }
    case "sheet-cell":
    case "sheet-range": {
      if (facts.sheets === null) {
        judge.unchecked("sheet_list");
        return null;
      }
      const sheet = facts.sheets.get(extent.sheet.trim()) ?? facts.sheets.get(extent.sheet);
      if (sheet === undefined) return outside(`${at}sheet`, extent.sheet, null);
      const [field, value] = extent.kind === "sheet-cell" ? ["cell", extent.cell] : ["range", extent.range];
      const far = farCorner(extent);
      // canon:7fk8vj — A sheet is bounded by what the format can hold, never by the range the capture uses
      if (sheet.formatRows === null) judge.unchecked("sheet_grid", "format_unbounded");
      else if (far.row > sheet.formatRows) return outside(`${at}${field}`, value, sheet.formatRows);
      if (sheet.formatColumns === null) judge.unchecked("sheet_grid", "format_unbounded");
      else if (far.col > sheet.formatColumns) return outside(`${at}${field}`, value, sheet.formatColumns);
      if (extent.kind === "sheet-range") run(extent, judge);
      return null;
    }
    case "doc-para":
      if (facts.paragraphs === null) judge.unchecked("paragraph_count");
      else if (extent.para >= facts.paragraphs) return outside(`${at}para`, extent.para, facts.paragraphs);
      run(extent, judge);
      return null;
    case "slide-shape": {
      if (facts.slides === null) judge.unchecked("slide_count");
      else if (extent.slide > facts.slides) return outside(`${at}slide`, extent.slide, facts.slides);
      if (extent.shape !== undefined) {
        const shapes = facts.shapes?.get(extent.slide);
        if (shapes === undefined) judge.unchecked("shape_list");
        else if (extent.shape >= shapes) return outside(`${at}shape`, extent.shape, shapes);
      }
      run(extent, judge);
      return null;
    }
    case "doc-table":
      if (facts.tables === null) judge.unchecked("table_count");
      else if (extent.table >= facts.tables) return outside("table", extent.table, facts.tables);
      // The record holds no table's grid, so a cell of a table is never bounded.
      if (extent.cell !== undefined) judge.unchecked("table_grid");
      return null;
    case "doc-part": {
      const off = heldPart(extent.part, facts, judge, false);
      // The record holds no list of a part's elements, so the element itself is never bounded.
      if (off === null) judge.unchecked("part_elements");
      return off;
    }
    case "envelope": {
      if (extent.at !== null) {
        const anchor = place(extent.at, facts, judge, "at.");
        if (anchor !== null) return anchor;
      }
      const off = heldPart(extent.part, facts, judge, false);
      if (off !== null) return off;
      // The record holds no list of a document's envelope items, so the item itself is never bounded.
      judge.unchecked("envelope_items");
      return null;
    }
  }
}

// canon:azfgsa — There is one extent grammar, with one checker and one test of coverage
// canon:fq1zhh — An extent inside its document is accepted, including a cell that exists and is empty
// canon:g89895 — Where a bound cannot be checked, the reference is admitted and says so in one fixed shape
// canon:xcb82e — A count the record does not hold is undetermined, never zero and never an error
// canon:5fyehr — An extent outside its document is refused by name, with the figure in the refusal
export function checkExtentBounds(extent: Extent, facts: DocumentFacts): ExtentBounds {
  // What the grammar cannot place is never admitted, and is refused as the grammar refuses it. Every later read is of
  // the extent as read, never of the value given.
  const read = readExtent(extent);
  if (!read.ok) return read;
  const wrong = misfit(read.extent, facts.container);
  if (wrong !== null) return wrong;
  const judge = new Judge();
  const refused = place(read.extent, facts, judge, "");
  if (refused !== null) return refused;
  return judge.first === null
    ? { ok: true, within: "inside" }
    : { ok: true, within: "undetermined", level: judge.first.level, why: judge.first.why };
}
