// What an office file holds unseen that its text's reader doesn't tell: the words in hidden rows and columns, what a list
// offers to choose from, what stands beside a sheet's cells, and words and pictures of which it can't be told whether they
// show.

import type { ConstantCell, FormulaCell, HiddenPart } from "@civicsmith/found-formats";
import { decoded } from "./office-parts.ts";
import type { Parts } from "./package.ts";
import { bytesOf, decodeAs } from "./platform.ts";
import { columnOf, type Lead } from "./unseen-shapes.ts";
import { type Element, expand, type Markup, valueOf } from "./xml.ts";

// ---- hidden rows and columns ----

type Run = Extract<HiddenPart, { readonly what: "rows" | "columns" }>;
export const runKey = ({ sheet, what, first }: Pick<Run, "sheet" | "what" | "first">): string =>
  JSON.stringify([sheet, what, first]);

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
const WRITTEN_LIST = /<(?:\w+:)?formula1>\s*(?:<(?:\w+:)?f>\s*)?(?:&quot;|")([^<]*?)(?:&quot;|")\s*<\//g;
/** What a sheet says to whoever comes to a cell or a link, and of who may change what in it. */
const SAID_OF_CELLS =
  /\s(?:prompt|promptTitle|error|errorTitle|tooltip|securityDescriptor|destinationFile)=(?:"([^"]*)"|'([^']*)')/g;
/** Other figures that a sheet keeps for some of its cells, with what they are called, whose they are and what is said
 *  of them. */
const SCENARIO = /<(?:\w+:)?scenario\s[^>]*>|<(?:\w+:)?inputCells\s[^>]*>/g;
const ITS_WORDS = /\s(?:name|user|comment|val)=(?:"([^"]*)"|'([^']*)')/g;

const valuesIn = (text: string, by: RegExp): string[] =>
  [...text.matchAll(by)].map(([, one, other]) => expand(one ?? other ?? "").trim()).filter((says) => says !== "");

/** What stands after a sheet's cells and no page shows: the lists written out that its cells are chosen from, and what it
 *  says beside its cells. */
export const besideCells = (
  parts: Parts,
  part: string,
): Promise<{ readonly choices: readonly string[]; readonly says: readonly string[] }> =>
  parts.withBytes(part, (bytes) => {
    const tail = decodeAs(bytes.subarray(pastCells(bytes)), "utf-8");
    const scenarios = (tail.match(SCENARIO) ?? []).join("");
    return {
      choices: valuesIn(tail, WRITTEN_LIST),
      says: [...valuesIn(tail, SAID_OF_CELLS), ...valuesIn(scenarios, ITS_WORDS)],
    };
  });

/** What one element offers to choose from, in a document's form or for a sheet's cell. */
export function choicesOf(m: Markup, e: Element): readonly string[] {
  const one = (...names: readonly string[]): readonly string[] => {
    for (const name of names) {
      const says = valueOf(m, e, name);
      if (says !== null && says.trim() !== "") return [says];
    }
    return [];
  };
  switch (e.local) {
    case "listItem":
      return one("displayText", "value");
    case "listEntry":
      return one("val");
    case "option":
    case "item":
      return /^(?:listbox|combobox)$/.test(e.parent?.local ?? "") ? one("label", "value") : [];
    case "content-validation": {
      const by = valueOf(m, e, "condition") ?? "";
      if (!/in-list\(/.test(by)) return [];
      return [...by.matchAll(/"((?:[^"]|"")*)"/g)].map(([, says]) => says!.replaceAll('""', '"'));
    }
    default:
      return [];
  }
}

// ---- what no page leads to ----

/** The headers and footers of a text that no page has: kept for a first page, or for the even ones, where the text has none
 *  such of its own, or named by no part of it. */
export async function unusedHeads(parts: Parts, leads: readonly Lead[]): Promise<ReadonlySet<string>> {
  const heads = new Map<string, string>();
  const main = "word/document.xml";
  for (const { source, id, to, type } of leads)
    if (source === main && /\/(?:header|footer)$/.test(type)) heads.set(id, to);
  if (heads.size === 0) return new Set();
  const isOn = (m: Markup, of: Element, name: string): boolean => {
    const one = of.child((x) => x.local === name);
    return one !== undefined && !/^(?:0|false|off)$/.test(valueOf(m, one, "val") ?? "");
  };
  const hasEven =
    (await parts.read("word/settings.xml", (m) => isOn(m, m.elements.at(0)!, "evenAndOddHeaders"))) === true;
  const used = new Set<string>();
  await parts.read(main, (m) => {
    // A part of the text that names none of a kind has that of the part before it.
    const now = new Map<string, string>();
    for (const e of m.elements) {
      if (e.local !== "sectPr" || e.parent?.local === "sectPrChange") continue;
      const hasFirst = isOn(m, e, "titlePg");
      for (const one of e.children())
        if (/^(?:header|footer)Reference$/.test(one.local))
          now.set(
            `${one.local} ${valueOf(m, one, "type") ?? "default"}`,
            heads.get(valueOf(m, one, "r:id") ?? "") ?? "",
          );
      for (const [kind, part] of now)
        if (kind.endsWith(" first") ? hasFirst : kind.endsWith(" even") ? hasEven : true) used.add(part);
    }
  });
  return new Set([...heads.values()].filter((one) => !used.has(one)));
}

/** A part that is read here as markup, or that is a picture or a font, of which nothing else is to be told. */
const KNOWN_PART =
  /(?:\.(?:xml|rels|vml|rdf|svg|png|jpe?g|jpe|jfif|gif|bmp|dib|tiff?|webp|ico|odttf|ttf|otf|fntdata)|\/|^mimetype|^layout-cache)$|^Configurations2\//i;
/** Whether a part may hold what nobody here reads: a program's own data, or a drawing made of commands. */
export const isUnreadPart = (name: string): boolean => !KNOWN_PART.test(name);

/** A part's name as others may write it: in any case, and with an address's codes. */
const asNamed = (name: string): string => decoded(name).toLowerCase();
const PICTURE_PART = /^(?:(?:word|xl|ppt)\/media|Pictures)\/[^/]+$/i;
const LED = /\s[\w.-]+:(?:embed|link|id|pict|href)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
/** Gathers which of a package's pictures something in it names, and so which of them nothing does. */
export class Pictures {
  private readonly left: Set<string>;
  /** The pictures that each part leads to, by the name it has for each. */
  private readonly by = new Map<string, Map<string, string>>();
  constructor(names: readonly string[], leads: readonly Lead[]) {
    this.left = new Set(names.filter((one) => PICTURE_PART.test(one)).map(asNamed));
    for (const { source, id, to: target } of leads) {
      const to = asNamed(target);
      if (!this.left.has(to)) continue;
      const its = this.by.get(source) ?? new Map<string, string>();
      this.by.set(source, its.set(id, to));
    }
  }

  /** Looks through a part for the pictures it names. */
  look(part: string, source: string): void {
    const its = this.by.get(part);
    if (this.left.size === 0 || (its === undefined && !source.includes("Pictures/"))) return;
    for (const [, one, other] of source.matchAll(LED)) {
      const name = expand(one ?? other ?? "");
      this.left.delete(its?.get(name) ?? asNamed(name.replace(/^\.\//, "")));
    }
  }

  /** Takes all that a part leads to for named, where it isn't looked through. */
  pass(part: string): void {
    for (const one of this.by.get(part)?.values() ?? []) this.left.delete(one);
  }

  get unnamed(): number {
    return this.left.size;
  }
}

// ---- what can't be told ----

/** Whether an element shows a picture cut, all of which the file holds. */
export function isCut(m: Markup, e: Element): boolean {
  // The picture as it was before its ground was taken out, or it was drawn over.
  if (e.local === "imgLayer") return true;
  if (e.local === "srcRect")
    return ["l", "t", "r", "b"].some((side) => Number.parseFloat(valueOf(m, e, side) ?? "0") > 0);
  if (e.local !== "graphic-properties") return false;
  return /[1-9]/.test((valueOf(m, e, "clip") ?? "").replace(/^rect|auto/g, ""));
}

const WHITE = /^(?:ff|#)?f{6}$/i;
const BLACK = /^(?:black|(?:ff|#)?0{6})$/i;
/** Smaller than this, in points, no words are read. */
const TINY = 3;
const isTiny = (size: string | null, of: number): boolean => size !== null && Number.parseFloat(size) / of < TINY;

/** Whether an element has words written in white, on black, or too small to be read: whether they show rests on what lies
 *  beneath them, or on the ink. */
export function isFaint(m: Markup, e: Element, part: string): boolean {
  const isWord = /^word\//.test(part);
  switch (e.local) {
    case "highlight":
    case "shd":
    case "sz":
    case "color": {
      // A table's style colours its head, over a ground of its own.
      const style = isWord && e.parent?.local === "rPr" ? e.parent.parent : null;
      if (style === null) return false;
      const val = valueOf(m, e, "val");
      const is =
        e.local === "sz"
          ? isTiny(val, 2)
          : e.local === "color"
            ? WHITE.test(val ?? "")
            : BLACK.test((e.local === "shd" ? valueOf(m, e, "fill") : val) ?? "");
      // What a paragraph's end or a list's number is written in colours no word.
      if (!is || /^(?:tblStylePr|pPr|lvl)$/.test(style.local)) return false;
      return !(style.local === "style" && valueOf(m, style, "type") === "table");
    }
    case "rPr":
      return /^ppt\/slides\//.test(part) && isTiny(valueOf(m, e, "sz"), 100);
    case "srgbClr":
    case "schemeClr": {
      if (!/^ppt\/slides\//.test(part)) return false;
      const val = valueOf(m, e, "val") ?? "";
      if (e.parent?.local === "highlight") return BLACK.test(val) || val === "tx1";
      const of = e.parent?.local === "solidFill" ? e.parent.parent?.local : null;
      return of === "rPr" && (WHITE.test(val) || val === "bg1");
    }
    case "text-properties": {
      const size = valueOf(m, e, "fo:font-size");
      return (
        WHITE.test(valueOf(m, e, "fo:color") ?? "") ||
        BLACK.test(valueOf(m, e, "fo:background-color") ?? "") ||
        (size?.endsWith("pt") === true && isTiny(size, 1))
      );
    }
    default:
      return false;
  }
}

/** The styles that something in an OpenDocument file has, by their names, with those that they are made from: a program
 *  brings along many that nothing has. */
export async function stylesHad(parts: Parts): Promise<ReadonlySet<string>> {
  const had = new Set<string>();
  const from = new Map<string, string>();
  const take = (source: string): void => {
    for (const [, name] of source.matchAll(/style-name="([^"]*)"/g)) had.add(expand(name!));
  };
  await parts.read("content.xml", (m) => take(m.source));
  await parts.read("styles.xml", (m) => {
    take(m.source.slice(Math.max(0, m.source.search(/<office:master-styles\b/))));
    for (const e of m.elements) {
      const behind = e.local === "style" ? valueOf(m, e, "style:parent-style-name") : null;
      if (behind !== null) from.set(valueOf(m, e, "style:name") ?? "", behind);
    }
  });
  for (const one of had) {
    const behind = from.get(one);
    if (behind !== undefined) had.add(behind);
  }
  return had;
}

/** Whether a workbook's cells are written in white or on black, too small to be read, or in a format by which they show
 *  nothing; or are, where a rule of the sheet's has it so. */
export function hasFaintCells(m: Markup): boolean {
  const [faint, dark, blank] = [new Set<number>(), new Set<number>(), new Set<string>()];
  const used: (readonly [font: number, fill: number, format: string | null])[] = [];
  let [fonts, fills] = [0, 0];
  const isInk = (ink: Element | undefined): boolean =>
    ink !== undefined && (WHITE.test(valueOf(m, ink, "rgb") ?? "") || valueOf(m, ink, "theme") === "0");
  for (const e of m.elements) {
    const within = e.parent?.local;
    if (e.local === "font" && (within === "fonts" || within === "dxf")) {
      const size = e.child((one) => one.local === "sz");
      const is = isInk(e.child((one) => one.local === "color")) || (size && isTiny(valueOf(m, size, "val"), 1));
      // A rule that colours a cell's ground as well writes on that.
      if (within === "dxf") {
        if (is && e.parent!.child((one) => one.local === "fill") === undefined) return true;
      } else if (is) faint.add(fonts++);
      else fonts++;
    } else if (e.local === "fill" && within === "fills") {
      const by = e.child((one) => one.local === "patternFill" && valueOf(m, one, "patternType") === "solid");
      const ground = by?.child((one) => one.local === "fgColor");
      if (ground && (BLACK.test(valueOf(m, ground, "rgb") ?? "") || valueOf(m, ground, "theme") === "1"))
        dark.add(fills);
      fills++;
    } else if (e.local === "numFmt" && /^"?\s*"?;;/.test(valueOf(m, e, "formatCode") ?? ""))
      blank.add(valueOf(m, e, "numFmtId") ?? "");
    else if (e.local === "xf" && within === "cellXfs")
      used.push([
        Number(valueOf(m, e, "fontId") ?? 0),
        Number(valueOf(m, e, "fillId") ?? 0),
        valueOf(m, e, "numFmtId"),
      ]);
  }
  return used.some(
    ([font, fill, format]) => faint.has(font) || dark.has(fill) || (format !== null && blank.has(format)),
  );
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
