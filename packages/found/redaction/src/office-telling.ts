// What a changed paragraph still says of the words that went, though it repeats none of them: into how many runs they were
// parted, which of them a dictionary didn't know, in what language they were taken to be, and how wide they were, by a
// box or a table that a program had fitted to them. By trying the names of a known list against these a reader could tell
// which it was.

import type { Edits, Element, Markup } from "./xml.ts";
import { valueOf } from "./xml.ts";

/** What a width that was fitted to the words is put to: any, but always the same. */
const WIDE = { box: "1828800", cell: "20" } as const;
/** So for a table's columns, which together take no more than a page has beside its margins. */
const [COLUMN, SHEET] = [2000, 9000] as const;

const above = (e: Element | null, test: (e: Element) => boolean): Element | null => {
  for (let x = e; x; x = x.parent) if (test(x)) return x;
  return null;
};
const putAll = (e: Edits, x: Element, isIt: (name: string) => boolean, instead: string): void => {
  for (const a of x.attrs) if (isIt(a.name)) e.put(a.from, a.to, instead);
};
/** Takes out of an element those of its attributes that `isIt` tells of, each with the blank before it. */
export function without(m: Markup, e: Edits, x: Element | null, isIt: (name: string) => boolean): void {
  for (const a of x?.attrs ?? []) {
    const from = a.from - a.name.length - 2;
    if (isIt(a.name)) e.put(m.source[from - 1] === " " ? from - 1 : from, a.to + 1, "");
  }
}

/** A run that is a text and how it looks, and nothing beside: a tab, a picture or a field's part keeps one. */
function isPlainRun(x: Element): boolean {
  if (x.name === "text:span") return x.isLeaf;
  if (x.local !== "r") return false;
  let texts = 0;
  for (const c of x.children()) {
    if (c.local === "t" || c.local === "delText") texts++;
    else if (c.local !== "rPr") return false;
  }
  return texts === 1;
}

/** Takes out what of the changed paragraphs `isOwn` tells of the words that went; `emptied` are the elements whose text
 *  went with no mark in its place. Answers the elements that are gone with it. */
export function clearTelling(
  m: Markup,
  isOwn: (x: Element) => boolean,
  emptied: ReadonlySet<number>,
  e: Edits,
): ReadonlySet<number> {
  const gone = new Set<number>();
  for (const at of emptied) {
    const run = above(m.elements.at(at) ?? null, (x) => x.local === "r" || x.name === "text:span");
    if (!run || !isPlainRun(run) || gone.has(run.index)) continue;
    e.put(run.from, run.to, "");
    for (let i = run.index; i < run.past; i++) gone.add(i);
  }
  const [boxes, tables] = [new Set<number>(), new Set<number>()];
  for (const x of m.elements) {
    if (gone.has(x.index) || !isOwn(x)) continue;
    if (x.name === "w:proofErr") {
      e.put(x.from, x.to, "");
      gone.add(x.index);
    } else if (x.name === "w:lang") {
      e.put(x.from, x.to, "");
      gone.add(x.index);
    } else if (/^(?:rPr|endParaRPr|defRPr)$/.test(x.local))
      without(m, e, x, (name) => /^(?:lang|altLang|err|dirty)$/.test(name));
    if (x.local !== "p") continue;
    const box = above(x, ({ local }) => local === "sp" || local === "wsp");
    if (box) boxes.add(box.index);
    const cell = above(x, ({ name }) => name === "w:tc");
    if (cell) tables.add(cell.index);
  }
  for (const at of boxes) widenBox(m, m.elements.at(at)!, e);
  for (const at of tables) widenColumns(m, m.elements.at(at)!, e);
  return gone;
}

// A box whose lines aren't broken is as wide as its longest.
function widenBox(m: Markup, box: Element, e: Edits): void {
  const own: Element[] = [];
  for (let i = box.index; i < box.past; i++) own.push(m.elements.at(i)!);
  if (!own.some((x) => x.local === "bodyPr" && valueOf(m, x, "wrap") === "none")) return;
  const around = above(box, ({ local }) => local === "anchor" || local === "inline");
  const sizes = own.filter((x) => x.local === "ext" && x.parent?.local === "xfrm");
  for (const x of around?.children() ?? []) if (x.local === "extent") sizes.push(x);
  for (const x of sizes) putAll(e, x, (name) => name === "cx", WIDE.box);
}

// A table whose cells take what width their words ask. A program works its columns out anew.
function widenColumns(m: Markup, cell: Element, e: Edits): void {
  const isFitted = cell
    .child((x) => x.local === "tcPr")
    ?.child((x) => x.local === "tcW" && valueOf(m, x, "w:type") === "auto");
  if (!isFitted) return;
  const grid = above(cell, ({ name }) => name === "w:tbl")?.child((x) => x.local === "tblGrid");
  const columns = [...(grid?.children() ?? [])].filter((x) => x.local === "gridCol");
  const wide = String(Math.min(COLUMN, Math.floor(SHEET / columns.length)));
  for (const x of columns) putAll(e, x, (name) => name === "w:w", wide);
}

/** Widens a sheet's columns that a program fitted to their longest words, where some of those went. */
export function widenFitted(m: Markup, isCut: (left: number, right: number) => boolean, e: Edits): void {
  for (const x of m.elements) {
    if (x.local !== "col" || !/^(?:1|true)$/.test(valueOf(m, x, "bestFit") ?? "")) continue;
    if (isCut(Number(valueOf(m, x, "min")), Number(valueOf(m, x, "max"))))
      putAll(e, x, (name) => name === "width", WIDE.cell);
  }
}
