// What an office file holds unseen that its text's reader doesn't tell: the words in hidden rows and columns, what stands
// beside a slide, what a list offers to choose from, and words and pictures of which it can't be told whether they show.

import type { ConstantCell, FormulaCell, HiddenPart } from "@civicsmith/found-formats";
import type { Parts } from "./package.ts";
import { bytesOf, decodeAs } from "./platform.ts";
import { type Element, expand, type Markup, textOf, valueOf } from "./xml.ts";

// ---- hidden rows and columns ----

type Run = Extract<HiddenPart, { readonly what: "rows" | "columns" }>;
export const runKey = ({ sheet, what, first }: Pick<Run, "sheet" | "what" | "first">): string =>
  JSON.stringify([sheet, what, first]);

const columnOf = (letters: string): number => {
  let n = 0;
  for (const c of letters) n = n * 26 + c.charCodeAt(0) - 64;
  return n;
};

/** The run that `at` stands in, of runs in order of which none meets another. */
function runAt(runs: readonly Run[], at: number): Run | null {
  let [lo, hi] = [0, runs.length];
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (runs[mid]!.last < at) lo = mid + 1;
    else hi = mid;
  }
  const one = runs[lo];
  return one !== undefined && one.first <= at ? one : null;
}

/** What the cells of each hidden run of rows or columns say, by `runKey`: a line for each row. */
export function hiddenCells(book: {
  readonly hidden: readonly HiddenPart[];
  readonly constants: readonly ConstantCell[];
  readonly formulas: readonly FormulaCell[];
}): ReadonlyMap<string, string> {
  const sheets = new Map<string, { readonly rows: Run[]; readonly columns: Run[] }>();
  for (const one of book.hidden) {
    if (one.what === "sheet") continue;
    const of = sheets.get(one.sheet) ?? { rows: [], columns: [] };
    sheets.set(one.sheet, of);
    of[one.what].push(one);
  }
  const said = new Map<string, Map<number, (readonly [column: number, says: string])[]>>();
  if (sheets.size === 0) return new Map();
  for (const { rows, columns } of sheets.values())
    for (const runs of [rows, columns]) runs.sort((a, b) => a.first - b.first);
  const take = (sheet: string, cell: string, says: string | null): void => {
    const of = sheets.get(sheet);
    const at = /^([A-Z]+)(\d+)$/.exec(cell);
    if (of === undefined || at === null || says === null || says.trim() === "") return;
    const [column, row] = [columnOf(at[1]!), Number(at[2])];
    for (const run of [runAt(of.rows, row), runAt(of.columns, column)]) {
      if (run === null) continue;
      const lines = said.get(runKey(run)) ?? new Map();
      said.set(runKey(run), lines);
      if (!lines.has(row)) lines.set(row, []);
      lines.get(row)!.push([column, says]);
    }
  };
  for (const { sheet, cell, value } of book.constants) take(sheet, cell, value);
  for (const { sheet, cell, cached } of book.formulas) take(sheet, cell, cached);
  const words = new Map<string, string>();
  for (const [key, lines] of said)
    words.set(
      key,
      [...lines]
        .sort(([a], [b]) => a - b)
        .map(([, cells]) =>
          cells
            .sort(([a], [b]) => a - b)
            .map(([, says]) => says)
            .join("\t"),
        )
        .join("\n"),
    );
  return words;
}

// ---- what a sheet offers to choose from ----

const SHEET_ENDS = bytesOf("sheetData");
/** Where what follows a sheet's cells begins: after the last tag that names them. */
function pastCells(bytes: Uint8Array): number {
  for (let i = bytes.length - SHEET_ENDS.length; i >= 0; i--)
    if (bytes[i] === SHEET_ENDS[0] && SHEET_ENDS.every((c, k) => bytes[i + k] === c)) return i;
  return 0;
}
/** A list that is written out where the cells that it is for are told, and no cell of another sheet. */
const WRITTEN_LIST = /<(?:\w+:)?formula1>\s*(?:&quot;|")([^<]*?)(?:&quot;|")\s*<\//g;

/** What stands after a sheet's cells and no page shows: the lists written out that its cells are chosen from, and whether
 *  it keeps other figures for some of its cells, as a scenario does. */
export const besideCells = (
  parts: Parts,
  part: string,
): Promise<{ readonly choices: readonly string[]; readonly hasScenarios: boolean }> =>
  parts.withBytes(part, (bytes) => {
    const tail = decodeAs(bytes.subarray(pastCells(bytes)), "utf-8");
    return {
      choices: [...tail.matchAll(WRITTEN_LIST)].map(([, says]) => expand(says!)).filter((says) => says.trim() !== ""),
      hasScenarios: /<(?:\w+:)?scenario\s/.test(tail),
    };
  });

/** What one element offers to choose from, in a document's form. */
export function choiceOf(m: Markup, e: Element): string | null {
  if (e.local === "listItem") return valueOf(m, e, "displayText") ?? valueOf(m, e, "value");
  return e.local === "listEntry" ? valueOf(m, e, "val") : null;
}

// ---- beside a slide ----

export interface Slides {
  readonly wide: number;
  readonly high: number;
  /** Each slide's number, by its part. */
  readonly numbers: ReadonlyMap<string, number>;
}

/** How large a deck's slides are, and which part is which; `null` where the deck doesn't say. */
export async function slidesOf(parts: Parts): Promise<Slides | null> {
  const targets = new Map<string, string>();
  await parts.read("ppt/_rels/presentation.xml.rels", (m) => {
    for (const e of m.elements)
      if (e.local === "Relationship")
        targets.set(valueOf(m, e, "Id") ?? "", (valueOf(m, e, "Target") ?? "").replace(/^\/?(?:ppt\/)?/, "ppt/"));
  });
  const told = await parts.read("ppt/presentation.xml", (m) => {
    const numbers = new Map<string, number>();
    let size: readonly [number, number] | null = null;
    for (const e of m.elements)
      if (e.local === "sldSz") size = [Number(valueOf(m, e, "cx")), Number(valueOf(m, e, "cy"))];
      else if (e.local === "sldId") {
        // A section lists its slides once more, by another number.
        const by = valueOf(m, e, "r:id");
        if (by !== null) numbers.set(targets.get(by) ?? by, numbers.size + 1);
      }
    return size === null ? null : { wide: size[0], high: size[1], numbers };
  });
  return told ?? null;
}

/** What a shape says where all of it stands beside its slide, `null` where it doesn't. Of one that turns, or that is a part
 *  of a group or takes its place from a layout, nothing is told. */
export function besideSlide(m: Markup, e: Element, { wide, high }: Slides): string | null {
  if (e.parent?.local !== "spTree" || !/^(?:sp|pic|grpSp|graphicFrame|cxnSp)$/.test(e.local)) return null;
  const holder = e.local === "graphicFrame" ? e : e.child((one) => /^(?:sp|grpSp)Pr$/.test(one.local));
  const at = holder?.child((one) => one.local === "xfrm");
  const [off, ext] = ["off", "ext"].map((name) => at?.child((one) => one.local === name));
  if (at === undefined || off === undefined || ext === undefined || Number(valueOf(m, at, "rot") ?? 0) !== 0)
    return null;
  const [x, y, w, h] = [valueOf(m, off, "x"), valueOf(m, off, "y"), valueOf(m, ext, "cx"), valueOf(m, ext, "cy")].map(
    (one) => (one === null ? Number.NaN : Number(one)),
  ) as [number, number, number, number];
  if (!(x >= wide || y >= high || x + w <= 0 || y + h <= 0)) return null;
  return [...m.textsIn(e.open, e.close)]
    .map((one) => textOf(m, one).trim())
    .filter((one) => one !== "")
    .join(" ");
}

// ---- what can't be told ----

/** Whether an element shows a picture cut, all of which the file holds. */
export function isCut(m: Markup, e: Element): boolean {
  if (e.local === "srcRect")
    return ["l", "t", "r", "b"].some((side) => Number.parseFloat(valueOf(m, e, side) ?? "0") > 0);
  if (e.local !== "graphic-properties") return false;
  return /[1-9]/.test((valueOf(m, e, "clip") ?? "").replace(/^rect|auto/g, ""));
}

const WHITE = /^(?:ff|#)?f{6}$/i;
/** Whether an element has words written in white, which show or don't by what lies beneath them. */
export function isWhite(m: Markup, e: Element, part: string): boolean {
  switch (e.local) {
    case "color": {
      // A table's style colours its head, over a ground of its own.
      const style = e.parent?.local === "rPr" && /^word\//.test(part) ? e.parent.parent : null;
      if (style === null || !WHITE.test(valueOf(m, e, "val") ?? "")) return false;
      // What a paragraph's end or a list's number is written in colours no word.
      if (/^(?:tblStylePr|pPr|lvl)$/.test(style.local)) return false;
      return !(style.local === "style" && valueOf(m, style, "type") === "table");
    }
    case "srgbClr":
    case "schemeClr": {
      const of = e.parent?.local === "solidFill" ? e.parent.parent?.local : null;
      if (of !== "rPr" || !/^ppt\/slides\//.test(part)) return false;
      const val = valueOf(m, e, "val") ?? "";
      return WHITE.test(val) || val === "bg1";
    }
    case "text-properties":
      return WHITE.test(valueOf(m, e, "fo:color") ?? "");
    default:
      return false;
  }
}

/** Whether a workbook's cells are written in white, or in a format by which they show nothing. */
export function hasFaintCells(m: Markup): boolean {
  const white = new Set<number>();
  const blank = new Set<string>();
  const used: (readonly [font: number, format: string | null])[] = [];
  let fonts = 0;
  for (const e of m.elements) {
    const within = e.parent?.local;
    if (e.local === "font" && within === "fonts") {
      const ink = e.child((one) => one.local === "color");
      if (ink && (WHITE.test(valueOf(m, ink, "rgb") ?? "") || valueOf(m, ink, "theme") === "0")) white.add(fonts);
      fonts++;
    } else if (e.local === "numFmt" && /^"?\s*"?;;/.test(valueOf(m, e, "formatCode") ?? ""))
      blank.add(valueOf(m, e, "numFmtId") ?? "");
    else if (e.local === "xf" && within === "cellXfs")
      used.push([Number(valueOf(m, e, "fontId") ?? 0), valueOf(m, e, "numFmtId")]);
  }
  return used.some(([font, format]) => white.has(font) || (format !== null && blank.has(format)));
}

/** A name as a program gives one by itself: what the shape is, and a number. */
export const OWN_SHAPE: RegExp = /^(?:[\p{L}\p{M} ,:()-]*\d+|Google Shape;.*)?$/u;
/** What a shape, a slide, or a part of a deck or a text is called. */
export function shapeCalled(m: Markup, e: Element, part: string, isOpen: boolean): string | null {
  // The layouts that every deck has are named by its program.
  if (e.local === "cSld" && !/^ppt\/slides\//i.test(part)) return null;
  const isNamed = isOpen
    ? /^(?:section|frame|custom-shape|rect|line|g|page)$/.test(e.local)
    : /^(?:cNvPr|docPr|cSld|section|custShow)$/.test(e.local);
  return isNamed ? valueOf(m, e, isOpen && e.local !== "section" ? "draw:name" : "name") : null;
}
