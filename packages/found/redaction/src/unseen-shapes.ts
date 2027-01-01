// What stands on a slide where nobody sees it, or may: a shape beside the slide, beneath another, or past its edge; and
// what lies over the words of a text or the cells of a sheet. A shape is measured where it stands, turned, grouped or
// placed by its layout as it is. This is the one place that judges it, for every office format.

import type { ConstantCell, FormulaCell } from "@civicsmith/found-formats";
import { relationships, targetOf } from "./office-parts.ts";
import type { Parts } from "./package.ts";
import { boxOf, type Matrix, type Rect, times } from "./pdf/content.ts";
import { type Element, type Markup, textOf, valueOf } from "./xml.ts";

/** A relationship between two parts of a package: which part states it, under what name, and the part it leads to. */
export interface Lead {
  readonly source: string;
  readonly id: string;
  readonly to: string;
  readonly type: string;
}
/** What one weighs in memory, in bytes about. */
const LEAD_WEIGHT = 300;
/** Every relationship within the package, in its order. */
export async function leadsIn(parts: Parts): Promise<readonly Lead[]> {
  const leads: Lead[] = [];
  const count = (one: Lead): void => {
    parts.room.take(LEAD_WEIGHT);
    leads.push(one);
  };
  for await (const { source, target, id, external, type } of relationships(parts))
    if (!external) count({ source, id: id ?? "", to: targetOf(source, target), type: type ?? "" });
  return leads;
}

// ---- one page's things, held against the page and each other ----

/** One thing on a page: where it stands, `null` where that can't be told; what it says; and whether it hides what lies
 *  beneath it. Only one with words or a picture is looked for; the others may still hide one. */
interface Laid {
  readonly box: Rect | null;
  readonly says: string;
  readonly isPicture: boolean;
  readonly isSolid: boolean;
}

/** What of a page's things stands beside it whole, and whether it can't be told of others. */
export interface Aside {
  readonly words: readonly string[];
  readonly many: number;
  readonly isUntold: boolean;
}

/** What a thing may reach past its page by, of the page's own size: a picture that fills one is seldom cut to a hair. */
const EDGE = 0.02;
/** How often one thing of a page may be held against another. */
const HELD_MOST = 2_000_000;

/** Whether something lies over a thing, or a part of it, by more than two edges that meet share. */
const isOver = ([u0, v0, u1, v1]: Rect, [x0, y0, x1, y1]: Rect, by: number): boolean =>
  Math.min(x1, u1) - Math.max(x0, u0) >= Math.min(by, x1 - x0) &&
  Math.min(y1, v1) - Math.max(y0, v0) >= Math.min(by, y1 - y0);
const isWithin = ([x0, y0, x1, y1]: Rect, [u0, v0, u1, v1]: Rect, by: number): boolean =>
  x0 >= u0 - by && y0 >= v0 - by && x1 <= u1 + by && y1 <= v1 + by;

function judged(all: readonly Laid[], [wide, high]: readonly [number, number]): Aside {
  const words: string[] = [];
  let many = 0;
  let isUntold = false;
  const solid = all.flatMap((one, i) => (one.isSolid && one.box !== null ? [{ i, box: one.box }] : []));
  const isMuch = solid.length * all.length > HELD_MOST;
  const slack = EDGE * Math.min(wide, high);
  for (const [i, { box, says, isPicture }] of all.entries()) {
    if (says === "" && !isPicture) continue;
    if (box === null) isUntold = true;
    else if (box[0] >= wide || box[1] >= high || box[2] <= 0 || box[3] <= 0) {
      many++;
      if (says !== "") words.push(says);
    } else
      isUntold ||=
        isMuch ||
        !isWithin(box, [0, 0, wide, high], slack) ||
        solid.some((over) => over.i > i && isOver(over.box, box, slack));
  }
  return { words, many, isUntold };
}

const wordsOf = (m: Markup, e: Element): string =>
  [...m.textsIn(e.open, e.close)]
    .map((one) => textOf(m, one).trim())
    .filter((one) => one !== "")
    .join(" ");

// ---- PowerPoint ----

const SAME: Matrix = [1, 0, 0, 1, 0, 0];

/** Where a shape says that it stands: its corner, its size, and how it is turned and mirrored about its middle. */
interface Place {
  readonly at: Rect;
  readonly turned: Matrix;
  /** Where the things in a group are counted from, and how large it is by their own measure. */
  readonly within: Rect | null;
}

const num = (m: Markup, e: Element | undefined, name: string): number =>
  e === undefined ? Number.NaN : Number(valueOf(m, e, name) ?? Number.NaN);

function placeOf(m: Markup, holder: Element | undefined): Place | null {
  const by = holder?.child((one) => one.local === "xfrm");
  if (by === undefined) return null;
  const part = (name: string): Element | undefined => by.child((one) => one.local === name);
  const [off, ext, chOff, chExt] = [part("off"), part("ext"), part("chOff"), part("chExt")];
  const [x, y, w, h] = [num(m, off, "x"), num(m, off, "y"), num(m, ext, "cx"), num(m, ext, "cy")] as const;
  if (![x, y, w, h].every(Number.isFinite)) return null;
  const turn = ((Number(valueOf(m, by, "rot") ?? 0) / 60_000) * Math.PI) / 180;
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const [midX, midY] = [x + w / 2, y + h / 2];
  const flip = (name: string): number => (/^(?:1|true)$/.test(valueOf(m, by, name) ?? "") ? -1 : 1);
  const mirrored: Matrix = [flip("flipH"), 0, 0, flip("flipV"), 0, 0];
  const turned = [
    [1, 0, 0, 1, -midX, -midY] as Matrix,
    mirrored,
    [cos, sin, -sin, cos, 0, 0] as Matrix,
    [1, 0, 0, 1, midX, midY] as Matrix,
  ].reduce(times);
  const [u, v, cw, ch] = [num(m, chOff, "x"), num(m, chOff, "y"), num(m, chExt, "cx"), num(m, chExt, "cy")];
  const within: Rect | null = [u, v, cw, ch].every(Number.isFinite) ? [u!, v!, cw!, ch!] : null;
  return { at: [x, y, x + w, y + h], turned, within };
}

/** What a placeholder is by: its kind, and its number. */
type Held = { readonly type: string; readonly idx: string };
/** A kind as a master has it. */
const KINDS: Readonly<Record<string, string>> = { ctrTitle: "title", subTitle: "body", obj: "body" };
const kindOf = (type: string): string => KINDS[type] ?? type;

function heldOf(m: Markup, shape: Element): Held | null {
  const ph = shape
    .child((one) => /^nv/.test(one.local))
    ?.child((one) => one.local === "nvPr")
    ?.child((one) => one.local === "ph");
  return ph === undefined ? null : { type: valueOf(m, ph, "type") ?? "obj", idx: valueOf(m, ph, "idx") ?? "0" };
}

const ownPlace = (m: Markup, shape: Element): Place | null =>
  placeOf(m, shape.local === "graphicFrame" ? shape : shape.child((one) => /^(?:sp|grpSp)Pr$/.test(one.local)));

/** Where a layout or a master puts what a slide gives no place of its own. */
type Places = (held: Held) => Place | null;
const NOWHERE: Places = () => null;

/** The places that a layout gives, or else the master behind it. */
async function placesIn(parts: Parts, part: string, behind: Places): Promise<Places> {
  const by = new Map<string, Place>();
  await parts.read(part, (m) => {
    for (const e of m.elements) {
      if (!/^(?:sp|pic|graphicFrame)$/.test(e.local)) continue;
      const held = heldOf(m, e);
      if (held === null) continue;
      const place = ownPlace(m, e) ?? behind(held);
      if (place === null) continue;
      for (const key of [`#${held.idx}`, kindOf(held.type)]) if (!by.has(key)) by.set(key, place);
    }
  });
  return ({ type, idx }) => {
    const kind = kindOf(type);
    // A title has no number of its own, and another thing's may be the same.
    const own = kind === "title" ? undefined : by.get(`#${idx}`);
    return own ?? by.get(kind) ?? behind({ type, idx });
  };
}

export interface Slides {
  readonly size: readonly [wide: number, high: number];
  /** Each slide's number, by its part. */
  readonly numbers: ReadonlyMap<string, number>;
  /** Where its layout puts what each slide gives no place, by the slide's part. */
  readonly places: ReadonlyMap<string, Places>;
  /** The layouts that slides have. */
  readonly layouts: ReadonlySet<string>;
}

/** How large a deck's slides are, which part is which, and what their layouts place; `null` where the deck doesn't say. */
export async function slidesOf(parts: Parts, leads: readonly Lead[]): Promise<Slides | null> {
  const main = "ppt/presentation.xml";
  const targets = new Map<string, string>();
  /** The layout of each slide, and the master of each layout. */
  const behind = new Map<string, string>();
  for (const { source, id, to, type } of leads)
    if (source === main) targets.set(id, to);
    else if (/\/slideLayout$/.test(type) ? /\/slides\//.test(source) : /\/slideMaster$/.test(type))
      behind.set(source, to);
  const told = await parts.read(main, (m) => {
    const numbers = new Map<string, number>();
    let size: readonly [number, number] | null = null;
    for (const e of m.elements)
      if (e.local === "sldSz") size = [num(m, e, "cx"), num(m, e, "cy")];
      else if (e.local === "sldId") {
        // A section lists its slides once more, by another number.
        const by = valueOf(m, e, "r:id");
        if (by !== null) numbers.set(targets.get(by) ?? by, numbers.size + 1);
      }
    return size === null || !size.every((one) => one > 0) ? null : { size, numbers };
  });
  if (told == null) return null;
  const read = new Map<string, Places>();
  const placesOf = async (part: string | undefined, above: string | undefined): Promise<Places> => {
    if (part === undefined) return NOWHERE;
    const known = read.get(part);
    if (known !== undefined) return known;
    const made = await placesIn(parts, part, above === undefined ? NOWHERE : await placesOf(above, undefined));
    read.set(part, made);
    return made;
  };
  const places = new Map<string, Places>();
  const layouts = new Set<string>();
  for (const slide of told.numbers.keys()) {
    const layout = behind.get(slide);
    if (layout === undefined) continue;
    layouts.add(layout);
    places.set(slide, await placesOf(layout, behind.get(layout)));
  }
  return { ...told, places, layouts };
}

const isYes = (s: string | null): boolean => /^(?:1|true|on)$/.test(s ?? "");

/** Whether a shape of Office's is filled, or is a picture, so that nothing shows through it, as far as it says itself. */
function isFilled(shape: Element, m: Markup): boolean {
  if (/^(?:pic|graphicFrame)$/.test(shape.local)) return true;
  const own = shape.child((one) => one.local === "spPr");
  if (own?.child((one) => one.local === "noFill") !== undefined) return false;
  if (own?.child((one) => /^(?:solid|grad|blip|patt)Fill$/.test(one.local)) !== undefined) return true;
  const ref = shape.child((one) => one.local === "style")?.child((one) => one.local === "fillRef");
  return ref !== undefined && valueOf(m, ref, "idx") !== "0";
}

/** What of a slide stands beside it, or may not show. */
export function besideSlide(m: Markup, part: string, { size, places }: Slides): Aside {
  const all: Laid[] = [];
  const lay = (holder: Element, by: Matrix | null): void => {
    for (const e of holder.children()) {
      if (e.local === "AlternateContent") {
        const first = e.child((one) => one.local === "Choice");
        if (first !== undefined) lay(first, by);
        continue;
      }
      if (!/^(?:sp|pic|grpSp|graphicFrame|cxnSp|contentPart)$/.test(e.local)) continue;
      const called = e.child((one) => /^nv/.test(one.local))?.child((one) => one.local === "cNvPr");
      // What is hidden is told as that.
      if (called !== undefined && isYes(valueOf(m, called, "hidden"))) continue;
      const held = heldOf(m, e);
      const place = ownPlace(m, e) ?? (held === null ? null : (places.get(part) ?? NOWHERE)(held));
      if (e.local === "grpSp") {
        // One that says no place has its things where they say themselves.
        lay(e, place === null ? by : groupBy(place, by));
        continue;
      }
      const says = wordsOf(m, e);
      all.push({
        box: place === null || by === null ? null : boxOf(times(place.turned, by), place.at),
        says,
        isPicture: e.local === "pic" || e.local === "contentPart" || (e.local === "graphicFrame" && says === ""),
        isSolid: isFilled(e, m),
      });
    }
  };
  // All of a slide that is hidden is told as that.
  const root = m.elements.at(0);
  if (root === undefined || /^(?:0|false)$/.test(valueOf(m, root, "show") ?? "")) return judged([], size);
  const tree = root.child((one) => one.local === "cSld")?.child((one) => one.local === "spTree");
  if (tree !== undefined) lay(tree, SAME);
  return judged(all, size);
}

/** How what stands in a group is measured on the slide; `null` where that can't be told. */
function groupBy({ at, turned, within }: Place, by: Matrix | null): Matrix | null {
  if (by === null) return null;
  if (within === null) return times(turned, by);
  const [u, v, wide, high] = within;
  if (wide === 0 || high === 0) return null;
  const [sx, sy] = [(at[2] - at[0]) / wide, (at[3] - at[1]) / high];
  return times(times([sx, 0, 0, sy, at[0] - u * sx, at[1] - v * sy], turned), by);
}

// ---- OpenDocument ----

/** How many points each measure has. */
const POINTS: Readonly<Record<string, number>> = { cm: 72 / 2.54, mm: 7.2 / 2.54, in: 72, pt: 1, pc: 12, px: 0.75 };
function lengthOf(s: string | null): number {
  const at = /^\s*(-?[\d.]+)\s*(cm|mm|in|pt|pc|px)?\s*$/.exec(s ?? "");
  return at === null || (at[2] === undefined && Number(at[1]) !== 0)
    ? Number.NaN
    : Number(at[1]) * (POINTS[at[2] ?? "pt"] ?? 1);
}

/** The pages of an OpenDocument slide show: how large each is, by what its master page is called. */
export async function pageSizes(parts: Parts): Promise<ReadonlyMap<string, readonly [number, number]>> {
  const sizes = new Map<string, readonly [number, number]>();
  await parts.read("styles.xml", (m) => {
    const layouts = new Map<string, readonly [number, number]>();
    for (const e of m.elements)
      if (e.local === "page-layout-properties" && e.parent !== null)
        layouts.set(valueOf(m, e.parent, "style:name") ?? "", [
          lengthOf(valueOf(m, e, "fo:page-width")),
          lengthOf(valueOf(m, e, "fo:page-height")),
        ]);
    for (const e of m.elements) {
      if (e.local !== "master-page") continue;
      const size = layouts.get(valueOf(m, e, "style:page-layout-name") ?? "");
      if (size?.every((one) => one > 0)) sizes.set(valueOf(m, e, "style:name") ?? "", size);
    }
  });
  return sizes;
}

/** What a drawing of OpenDocument's is, by its element. */
const DRAWN =
  /^(?:frame|custom-shape|rect|ellipse|circle|line|connector|path|polygon|polyline|regular-polygon|caption)$/;
const SHOWS = /^(?:image|object|object-ole|plugin|table)$/;

/** Which styles of a part say that what has them is filled, and which that it isn't. */
function fillsOf(m: Markup): ReadonlyMap<string, boolean> {
  const fills = new Map<string, boolean>();
  for (const e of m.elements) {
    const fill = e.local === "graphic-properties" && e.parent?.local === "style" ? valueOf(m, e, "draw:fill") : null;
    if (fill !== null) fills.set(valueOf(m, e.parent!, "style:name") ?? "", fill !== "none");
  }
  return fills;
}

/** How a shape is moved and turned by what it says, in points; `null` where that can't be told. How a turn is counted
 *  isn't the same in all programs, so each way is given. */
function movedBy(says: string): readonly [Matrix, Matrix] | null {
  let [one, other] = [SAME, SAME];
  for (const [, name, given] of says.matchAll(/([a-z]+)\s*\(([^)]*)\)/gi)) {
    const args = given!.trim().split(/[\s,]+/);
    if (name === "translate") {
      const [x, y] = [lengthOf(args[0] ?? null), lengthOf(args[1] ?? "0")];
      if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
      one = times(one, [1, 0, 0, 1, x, y]);
      other = times(other, [1, 0, 0, 1, x, y]);
    } else if (name === "rotate") {
      const by = Number(args[0]);
      if (!Number.isFinite(by)) return null;
      const [cos, sin] = [Math.cos(by), Math.sin(by)];
      one = times(one, [cos, -sin, sin, cos, 0, 0]);
      other = times(other, [cos, sin, -sin, cos, 0, 0]);
    } else return null;
  }
  return [one, other];
}

function laidOpen(m: Markup, e: Element): Rect | null {
  const at = (name: string): number => lengthOf(valueOf(m, e, `svg:${name}`));
  if (/^(?:line|connector)$/.test(e.local)) {
    const [x1, y1, x2, y2] = [at("x1"), at("y1"), at("x2"), at("y2")] as const;
    const ends = [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)] as const;
    return ends.every(Number.isFinite) ? ends : null;
  }
  const [wide, high] = [at("width"), at("height")];
  const moves = valueOf(m, e, "draw:transform");
  const [x, y] = [at("x"), at("y")];
  if (!Number.isFinite(wide)) return null;
  // A box that grows with its words may say no height.
  const tall = Number.isFinite(high) ? high : 0;
  if (moves === null) return Number.isFinite(x) && Number.isFinite(y) ? [x, y, x + wide, y + tall] : null;
  const by = movedBy(moves);
  if (by === null) return null;
  const from: Rect = [x || 0, y || 0, (x || 0) + wide, (y || 0) + tall];
  const [one, other] = [boxOf(by[0], from), boxOf(by[1], from)];
  return [
    Math.min(one[0], other[0]),
    Math.min(one[1], other[1]),
    Math.max(one[2], other[2]),
    Math.max(one[3], other[3]),
  ];
}

/** What of each page of an OpenDocument slide show stands beside it, or may not show, in the pages' order. */
export function* besidePages(m: Markup, sizes: ReadonlyMap<string, readonly [number, number]>): Generator<Aside> {
  const fills = fillsOf(m);
  for (const page of m.elements) {
    if (page.local !== "page" || page.parent?.local !== "presentation") continue;
    const all: Laid[] = [];
    const lay = (holder: Element): void => {
      for (const e of holder.children()) {
        if (e.local === "g" || e.local === "a") lay(e);
        if (!DRAWN.test(e.local) || valueOf(m, e, "visibility") === "hidden") continue;
        const isPicture = e.child((one) => SHOWS.test(one.local)) !== undefined;
        const style = valueOf(m, e, "draw:style-name") ?? valueOf(m, e, "presentation:style-name") ?? "";
        all.push({
          box: laidOpen(m, e),
          says: wordsOf(m, e),
          isPicture,
          isSolid: isPicture || (fills.get(style) ?? /^(?:custom-shape|rect|ellipse|circle)$/.test(e.local)),
        });
      }
    };
    lay(page);
    const size = sizes.get(valueOf(m, page, "draw:master-page-name") ?? "");
    yield size === undefined
      ? { words: [], many: 0, isUntold: all.some((one) => one.says !== "" || one.isPicture) }
      : judged(all, size);
  }
}

// ---- over words and cells ----

/** Whether an element is something that lies over the words of a text, so that it may hide some: a filled shape or a
 *  picture that the words don't go around and that isn't behind them. */
export function liesOver(m: Markup, e: Element, part: string): boolean {
  switch (e.local) {
    case "anchor": {
      if (!/^word\//i.test(part) || isYes(valueOf(m, e, "behindDoc"))) return false;
      if (e.child((one) => one.local === "wrapNone") === undefined) return false;
      for (let i = e.index + 1; i < e.past; i++) {
        const one = m.elements.at(i)!;
        if (/^(?:pic|wsp|sp)$/.test(one.local) && isFilled(one, m)) return true;
      }
      return false;
    }
    case "graphic-properties":
      return valueOf(m, e, "style:wrap") === "run-through" && valueOf(m, e, "style:run-through") === "foreground";
    case "frame":
    case "custom-shape":
    case "rect":
    case "ellipse": {
      // On a sheet of OpenDocument's, whatever is drawn lies over its cells.
      if (valueOf(m, e, "svg:width") === null) return false;
      const on = e.parent?.local;
      return on === "shapes" || on === "table-cell";
    }
    default:
      return false;
  }
}

type Cells = {
  readonly constants: readonly ConstantCell[];
  readonly formulas: readonly FormulaCell[];
};
type Over = readonly [left: number, top: number, right: number, bottom: number];

export const columnOf = (letters: string): number => {
  let n = 0;
  for (const c of letters) n = n * 26 + c.charCodeAt(0) - 64;
  return n;
};

/** The sheets of a workbook some cells of which lie beneath a picture, a chart or a filled shape, each with the first of
 *  those cells. */
export async function cellsBeneath(
  parts: Parts,
  leads: readonly Lead[],
  book: Cells,
): Promise<ReadonlyMap<string, string>> {
  const main = "xl/workbook.xml";
  const sheets = new Map<string, string>();
  const drawings = new Map<string, string>();
  const drawn: (readonly [source: string, part: string])[] = [];
  const targets = new Map<string, string>();
  for (const { source, id, to, type } of leads)
    if (source === main) targets.set(id, to);
    else if (/\/drawing$/.test(type)) drawn.push([source, to]);
  if (drawn.length === 0) return new Map();
  await parts.read(main, (m) => {
    for (const e of m.elements)
      if (e.local === "sheet") sheets.set(targets.get(valueOf(m, e, "r:id") ?? "") ?? "", valueOf(m, e, "name") ?? "");
  });
  for (const [source, part] of drawn) {
    const sheet = sheets.get(source);
    if (sheet !== undefined) drawings.set(sheet, part);
  }
  const over = new Map<string, readonly Over[]>();
  for (const [sheet, part] of drawings) {
    const boxes = (await parts.read(part, (m) => [...m.elements].flatMap((e) => anchoredAt(m, e)))) ?? [];
    if (boxes.length > 0) over.set(sheet, boxes);
  }
  const beneath = new Map<string, string>();
  let steps = 0;
  const look = (sheet: string, cell: string, says: string | null): void => {
    const boxes = beneath.has(sheet) ? undefined : over.get(sheet);
    if (boxes === undefined || says === null || says.trim() === "") return;
    const at = /^([A-Z]+)(\d+)$/.exec(cell);
    if (at === null) return;
    const [column, row] = [columnOf(at[1]!), Number(at[2])];
    // Past what is gone through it can't be told of a sheet, which is said as if one lay there.
    steps += boxes.length;
    if (steps > HELD_MOST) beneath.set(sheet, cell);
    else if (boxes.some(([x0, y0, x1, y1]) => column >= x0 && column <= x1 && row >= y0 && row <= y1))
      beneath.set(sheet, cell);
  };
  for (const { sheet, cell, value } of book.constants) look(sheet, cell, value);
  for (const { sheet, cell, cached } of book.formulas) look(sheet, cell, cached);
  return beneath;
}

/** The cells that something filled lies over, where it stands between two of them or says where it begins. */
function anchoredAt(m: Markup, e: Element): readonly Over[] {
  if (!/^(?:twoCell|oneCell)Anchor$/.test(e.local)) return [];
  if (
    e.child((one) => one.local === "grpSp" || (/^(?:pic|sp|graphicFrame)$/.test(one.local) && isFilled(one, m))) ===
    undefined
  )
    return [];
  const corner = (name: string): readonly number[] | null => {
    const by = e.child((one) => one.local === name);
    if (by === undefined) return null;
    return ["col", "colOff", "row", "rowOff"].map((of) => {
      const one = by.child((x) => x.local === of);
      return one === undefined ? 0 : Number(m.source.slice(one.open, one.close).trim());
    });
  };
  const [from, to] = [corner("from"), corner("to")];
  if (from === null) return [];
  const [x0, y0] = [from[0]! + 1, from[2]! + 1];
  // One that says its size alone lies over the cell it begins in, and over others that aren't reckoned.
  if (to === null) return [[x0, y0, x0, y0]];
  // It ends within a cell, or at the edge of the one before.
  return [[x0, y0, Math.max(x0, to[1]! > 0 ? to[0]! + 1 : to[0]!), Math.max(y0, to[3]! > 0 ? to[2]! + 1 : to[2]!)]];
}
