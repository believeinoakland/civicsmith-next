// The cells of a workbook, found by their address in its markup and taken out with their formulas, their stored strings
// and what a chart kept of them.

import { readSheets, readWorkbook } from "@civicsmith/found-formats";
import type { SheetCellExtent, SheetRangeExtent } from "@civicsmith/found-passages";
import { boundOf } from "@civicsmith/found-runtime-limits";
import { type Area, columnOf, keyOf, lettersOf, meets, type Reached, References, reachedFrom } from "./formulas.ts";
import { decoded, isLeftOut, relsOf, targetOf } from "./office-parts.ts";
import { widenFitted, without } from "./office-telling.ts";
import type { OfficeFormat, Parts } from "./package.ts";
import { noPlace, unproven, unreadable } from "./refusal.ts";
import { type LeftOuts, MARK, withoutStretches } from "./words.ts";
import { type Edits, type Element, escapeXml, expand, type Markup, textIn, valueOf } from "./xml.ts";

/** A range of one sheet's cells, 1-based and inclusive, and the place that names it. */
export interface CellRange extends Area {
  readonly place: number;
  /** Of one cell, the characters of its text that are to go; without them all of it goes. */
  readonly chars?: readonly [from: number, to: number];
}

/** What cells of which only a part is to go are to say, by `keyOf` each. */
export type Cuts = ReadonlyMap<string, string>;

/** Where each sheet stands, by its name: its part, and in an OpenDocument sheet the table in it. */
export type Sheets = ReadonlyMap<string, { readonly part: string; readonly table: number | null }>;

const A1 = /^\$?([A-Za-z]{1,3})\$?([0-9]{1,7})(?::\$?([A-Za-z]{1,3})\$?([0-9]{1,7}))?$/;

function box(range: string): Pick<CellRange, "left" | "top" | "right" | "bottom"> | null {
  const m = A1.exec(range.trim());
  if (!m) return null;
  const [a, b] = [columnOf(m[1]!), columnOf(m[3] ?? m[1]!)];
  const [c, d] = [Number(m[2]), Number(m[4] ?? m[2])];
  return { left: Math.min(a, b), right: Math.max(a, b), top: Math.min(c, d), bottom: Math.max(c, d) };
}

/** The range an extent of cells names. */
export function readRange(extent: SheetCellExtent | SheetRangeExtent, place: number): CellRange {
  const b = box(extent.kind === "sheet-cell" ? extent.cell : extent.range);
  if (!b) throw noPlace("place_malformed", place);
  return { place, sheet: extent.sheet, ...b };
}

/** The characters of a cell's text that a place names, or a refusal where it has none of them. */
export function charsIn(text: string, [from, to]: readonly [number, number], place: number): string {
  if (to > text.length) throw noPlace("place_absent", place);
  const says = text.slice(from, to);
  if (says.trim() === "") throw noPlace("place_empty", place);
  return says;
}

const has = (ranges: readonly Area[], sheet: string, row: number, column: number): boolean =>
  ranges.some((r) => r.sheet === sheet && row >= r.top && row <= r.bottom && column >= r.left && column <= r.right);

/** What goes of the cells each range names: every text, or the characters named, and the number a date is stored as; and
 *  what each cell would say of which only characters are named. */
export async function cellsWithin(
  bytes: Uint8Array,
  ranges: readonly CellRange[],
): Promise<{ readonly gone: { readonly place: number; readonly texts: readonly string[] }[]; readonly cuts: Cuts }> {
  const read = await readSheets(
    bytes,
    ranges.map((r) => ({ sheet: r.sheet, range: `${lettersOf(r.left)}${r.top}:${lettersOf(r.right)}${r.bottom}` })),
  );
  const cut = new Map<string, { readonly text: string; readonly taken: (readonly [number, number])[] }>();
  const gone = read.map((r, i) => {
    const { place, chars, sheet, left, top } = ranges[i]!;
    if (!r.ok) {
      if (r.code === "sheet-absent" || r.code === "range-invalid") throw noPlace("place_absent", place);
      throw unproven("part_unread", place);
    }
    const texts = r.rows.flat().filter((t): t is string => t !== null);
    if (!texts.length && !r.undetermined.length) throw noPlace("place_empty", place);
    const stored = r.typed.map((t) => t.stored);
    if (!chars) return { place, texts: [...texts, ...stored] };
    const text = texts[0] ?? "";
    const says = charsIn(text, chars, place);
    const key = keyOf(sheet, `${lettersOf(left)}${top}`);
    const own = cut.get(key);
    if (own) own.taken.push(chars);
    else cut.set(key, { text, taken: [chars] });
    return { place, texts: [says, ...stored] };
  });
  return { gone, cuts: new Map([...cut].map(([key, { text, taken }]) => [key, withoutStretches(text, taken)])) };
}

/** What a workbook can write only by a code, or would read as one. */
const BY_CODE = /_x[0-9a-f]{4}_|[\0-\x08\x0b-\x1f\ufffe\uffff]/i;

/** Whether a cell says more than what is taken out of it. */
const saysMore = (left: string): boolean => /[\p{L}\p{N}]/u.test(left);

/** Where a workbook's sheets stand. */
export async function sheetsOf(format: OfficeFormat, parts: Parts): Promise<Sheets> {
  const out = new Map<string, { part: string; table: number | null }>();
  if (format === "ods") {
    await parts.read("content.xml", (m) => {
      for (const e of m.elements)
        if (e.local === "table" && e.parent?.local === "spreadsheet")
          out.set(valueOf(m, e, "name") ?? "", { part: "content.xml", table: e.index });
    });
    return out;
  }
  for (const name of parts.names()) {
    const rels = relsOf(name);
    if (!parts.isMarkup(rels)) continue;
    await parts.read(name, async (m) => {
      if (m.elements.at(0)?.local !== "workbook") return;
      const target = await parts.read(
        rels,
        (r) => new Map([...r.elements].map((x) => [valueOf(r, x, "Id"), valueOf(r, x, "Target")])),
      );
      for (const e of m.elements) {
        if (e.local !== "sheet") continue;
        const to = target?.get(valueOf(m, e, "r:id") ?? valueOf(m, e, "id"));
        if (to) out.set(valueOf(m, e, "name") ?? "", { part: targetOf(name, to), table: null });
      }
    });
  }
  return out;
}

/** Whether a part is a sheet that its workbook names, so that a reader is shown its cells: any other is left in the file
 *  and shown by nothing. */
export async function readSheetsOf(format: OfficeFormat, parts: Parts): Promise<(part: string) => boolean> {
  const read = new Set([...(await sheetsOf(format, parts)).values()].map(({ part }) => decoded(part).toLowerCase()));
  return (part) => read.has(decoded(part).toLowerCase());
}

/** What of a workbook is asked before anything of it is taken out: what its formulas read, and which of their results
 *  could tell of a covered cell. */
export interface Telling {
  /** Each formula by its cell, `keyOf`, a shared one as it stands there. */
  readonly formulas: ReadonlyMap<string, string>;
  readonly reached: Reached;
  readonly references: References;
}

/** What a formula weighs in memory as it is followed, in bytes about. */
const FORMULA_WEIGHT = 300;

/** Finds the formulas whose results could tell of a cell that `ranges` name. */
export async function tellingOf(
  bytes: Uint8Array,
  format: OfficeFormat,
  parts: Parts,
  ranges: readonly CellRange[],
): Promise<Telling> {
  // An OpenDocument sheet without a formula has none to follow.
  const isPlain =
    format === "ods" && !(await parts.read("content.xml", (m) => /:(?:formula|expression)\s*=/.test(m.source)));
  const book = isPlain ? null : await readWorkbook(bytes);
  if (book === null) {
    const sheets = [...(await sheetsOf(format, parts)).keys()].map((name) => ({ name }));
    const references = new References({ format: "ods", sheets, names: [], macros: { parts: [] } });
    return { formulas: new Map(), reached: { has: () => false, areas: [] }, references };
  }
  if (!book.ok) throw unproven("part_unread");
  // A table of what a formula gives for one input after another says nowhere which cells it reads.
  const tables: Area[] = [];
  if (format !== "ods")
    for (const [sheet, { part }] of await sheetsOf(format, parts))
      await parts.read(part, (m) => {
        if (!m.source.includes("dataTable")) return;
        for (const { el, at } of cellsIn(m, sheet, [])) {
          const f = formulaOf(el);
          const over = f && valueOf(m, f, "t") === "dataTable" ? box(valueOf(m, f, "ref") ?? at) : null;
          if (over) tables.push({ sheet, ...over });
        }
      });
  parts.room.take(FORMULA_WEIGHT * book.formulas.length);
  const references = new References(book);
  return {
    formulas: new Map(book.formulas.map((f) => [keyOf(f.sheet, f.cell), f.formula])),
    reached: reachedFrom(book, references, ranges, tables),
    references,
  };
}

/** The parts of a workbook that a copy with cells removed carries, by their outermost element: of each it is known what
 *  it keeps of what a cell says, and that is taken out or looked for. */
const CARRIED = new Set(
  (
    "Types Relationships Properties coreProperties labelList workbook worksheet chartsheet dialogsheet sst styleSheet " +
    "FeaturePropertyBags theme themeOverride wsDr userShapes xml svg chartSpace chartStyle colorStyle dataModel layoutDef " +
    "styleDef colorsDef drawing table queryTable connections MapInfo singleXmlCells comments ThreadedComments personList " +
    "externalLink metadata rvData rvStructures rvTypesInfo richValueRels webImagesSrd arrayData supportingPropertyBags spbStructures " +
    "richStyleSheet formControlPr slicers slicerCacheDefinition"
  ).split(" "),
);
/** Those that keep cells' words in an order or a form of their own, and that the workbook is damaged without. */
const UNTOLD = /^(?:pivotCacheDefinition|pivotCacheRecords|pivotTableDefinition|macrosheet|ocx)$/;

/** The parts of a workbook that its copy is to be without, since any may keep what a cell said: every one of a kind that
 *  isn't known, and a sheet that the workbook doesn't name. */
export async function strayParts(format: OfficeFormat, parts: Parts): Promise<ReadonlySet<string>> {
  const out = new Set<string>();
  if (format === "ods") return out;
  const isRead = await readSheetsOf(format, parts);
  for (const name of parts.names())
    await parts.read(name, (m) => {
      const root = m.elements.at(0)?.local ?? "";
      if (UNTOLD.test(root)) throw unproven("part_unread");
      if (isLeftOut(format, name)) return;
      if (!CARRIED.has(root) || (root === "worksheet" && !isRead(name))) out.add(name);
    });
  return out;
}

/** Takes the cells out, and what the formulas that read them last gave, and answers what those cells say of which a part
 *  stays. A cell of which only characters are named goes whole all the same where it holds no plain words of its own: a
 *  number, a date, a formula or what one gave, a table's heading. */
export async function removeCells(
  { formulas, reached, references }: Telling,
  format: OfficeFormat,
  parts: Parts,
  sheets: Sheets,
  ranges: readonly CellRange[],
  cuts: Cuts,
  leftOut: LeftOuts,
): Promise<Cuts> {
  // A pivot table's own copy of its data holds the cells again, in an order of its own.
  if (parts.names().some((n) => /pivotCache/i.test(n))) throw unproven("part_unread");
  const gone = [...ranges, ...reached.areas];
  if (reached.areas.length > 0) leftOut.add("whole_cells");
  const whole = ranges.filter((r) => !r.chars);
  const kept = new Map<string, string>();
  // What a cell is to say of which a part may stay, or null where it goes whole.
  const leftIn: LeftIn = (sheet, row, column, isPlain) => {
    const cell = `${lettersOf(column)}${row}`;
    const key = keyOf(sheet, cell);
    const left = cuts.get(key);
    if (left === undefined || has(whole, sheet, row, column)) return null;
    if (isPlain && !formulas.has(key) && !BY_CODE.test(left)) {
      kept.set(key, left);
      return left;
    }
    if (saysMore(left)) leftOut.add("whole_cells");
    return null;
  };
  if (format === "ods") await removeOdsCells(parts, sheets, ranges, reached, references, leftIn, leftOut);
  else {
    for (const sheet of new Set(gone.map((r) => r.sheet))) {
      const part = sheets.get(sheet)?.part ?? "";
      if (!parts.isMarkup(part)) throw unproven("part_unread");
      const own = gone.filter((r) => r.sheet === sheet);
      const heads = await tableHeads(parts, part, sheet, own, leftOut);
      await parts.read(part, async (m) => {
        const e = parts.edits();
        withoutCells(m, sheet, ranges, formulas, reached, heads, leftIn, e);
        withoutLinks(
          m,
          ranges.filter((r) => r.sheet === sheet),
          e,
          leftOut,
        );
        withoutFilters(m, own, e, leftOut);
        withoutTrials(m, own, e, leftOut);
        widenFitted(m, (left, right) => own.some((r) => r.left <= right && left <= r.right), e);
        await parts.write(part, m, e);
      });
    }
    await forgetUnused(format, parts);
  }
  await emptyCharts(format, parts, (reference) => references.isDrawnFrom(reference, gone), leftOut);
  return kept;
}

/** Tells what of a cell stays, by whether it holds plain words and nothing else. */
type LeftIn = (sheet: string, row: number, column: number, isPlain: boolean) => string | null;

/** A cell of a sheet, where it is, and whether it is to go. */
interface SheetCell {
  readonly el: Element;
  readonly at: string;
  readonly row: number;
  readonly column: number;
  readonly removed: boolean;
}

const formulaOf = (el: Element): Element | undefined => el.child((x) => x.local === "f");

function* cellsIn(m: Markup, sheet: string, ranges: readonly Area[]): Generator<SheetCell> {
  let row = 0;
  let column = 0;
  for (const c of m.elements) {
    if (c.local === "row") {
      row = Number(valueOf(m, c, "r") ?? row + 1);
      column = 0;
    }
    if (c.local !== "c" || c.parent?.local !== "row") continue;
    const stated = /^([A-Z]+)([0-9]+)$/.exec(valueOf(m, c, "r") ?? "");
    column = stated ? columnOf(stated[1]!) : column + 1;
    const removed = has(ranges, sheet, row, column) && !c.isLeaf;
    yield { el: c, at: `${lettersOf(column)}${row}`, row, column, removed };
  }
}

// Makes each named cell of the sheet a mark of its own. The formula a removed cell shares with others is written out in
// each of them; an array it is one of keeps its values and loses its formula. A formula that is reached keeps itself and
// has a mark for what it gave, which a program works out anew. A row as high as its longest cell asked says no height.
function withoutCells(
  m: Markup,
  sheet: string,
  ranges: readonly CellRange[],
  formulas: ReadonlyMap<string, string>,
  reached: Reached,
  heads: ReadonlyMap<string, string>,
  leftIn: LeftIn,
  e: Edits,
): void {
  const shared = new Set<string>();
  const arrays = new Set<number>();
  for (const { el, at, removed } of cellsIn(m, sheet, ranges)) {
    const f = formulaOf(el);
    if (!f) continue;
    const kind = valueOf(m, f, "t");
    if (removed && kind === "shared") shared.add(valueOf(m, f, "si") ?? "");
    const over = kind === "array" || kind === "dataTable" ? box(valueOf(m, f, "ref") ?? at) : null;
    if (over && ranges.some((r) => r.sheet === sheet && meets(r, over))) arrays.add(f.index);
  }
  const heights = new Set<number>();
  const fits = (row: Element): void => {
    if (heights.has(row.index)) return;
    heights.add(row.index);
    if (!/^(?:1|true)$/.test(valueOf(m, row, "customHeight") ?? "")) without(m, e, row, (name) => name === "ht");
  };
  for (const { el, at, row, column, removed } of cellsIn(m, sheet, ranges)) {
    // What a value of several fields says besides its words stands in a part of its own; so does a picture placed in a
    // cell, or fetched by a formula from an address, which is written as an error.
    if (valueOf(m, el, "vm") !== null && (removed || reached.has(sheet, row, column))) throw unproven("part_unread");
    if (removed) {
      fits(el.parent!);
      const style = valueOf(m, el, "s");
      const p = el.name.slice(0, el.name.length - 1);
      const head = heads.get(at);
      const isWords = /^(?:s|inlineStr)$/.test(valueOf(m, el, "t") ?? "");
      const isPlain = isWords && !formulaOf(el) && head === undefined;
      const left = leftIn(sheet, row, column, isPlain);
      const text = left === null ? (head ?? MARK) : escapeXml(left);
      const space = left === null ? "" : ' xml:space="preserve"';
      e.put(
        el.from,
        el.to,
        `<${p}c r="${at}"${style === null ? "" : ` s="${escapeXml(style)}"`} t="inlineStr"><${p}is><${p}t${space}>${text}</${p}t></${p}is></${p}c>`,
      );
      continue;
    }
    const f = formulaOf(el);
    let own = f ? m.source.slice(f.from, f.to) : "";
    if (f && arrays.has(f.index)) own = "";
    else if (f && valueOf(m, f, "t") === "shared" && shared.has(valueOf(m, f, "si") ?? "")) {
      const written = formulas.get(keyOf(sheet, at));
      own = written ? `<${f.name}>${escapeXml(written)}</${f.name}>` : "";
    }
    if (reached.has(sheet, row, column) && el.child((x) => x.local === "v" || x.local === "is")) {
      fits(el.parent!);
      const p = el.name.slice(0, el.name.length - 1);
      const attrs = el.attrs
        .filter(({ name }) => name !== "t" && name !== "vm")
        .map((a) => ` ${a.name}="${m.source.slice(a.from, a.to).replaceAll('"', "&quot;")}"`);
      e.put(
        el.from,
        el.to,
        `<${el.name}${attrs.join("")} t="str">${own}<${p}v>${heads.get(at) ?? MARK}</${p}v></${el.name}>`,
      );
    } else if (f && own !== m.source.slice(f.from, f.to)) e.put(f.from, f.to, own);
  }
}

// Takes out where a link on a cell that went leads.
function withoutLinks(m: Markup, own: readonly CellRange[], e: Edits, leftOut: LeftOuts): void {
  for (const x of m.elements) {
    if (x.local !== "hyperlinks") continue;
    const all = [...x.children()];
    const cut = all.filter((link) => {
      const at = box(valueOf(m, link, "ref") ?? "");
      return at === null || own.some((r) => meets(r, at));
    });
    if (cut.length > 0) leftOut.add("links");
    // A list of links with none in it is no sheet's.
    for (const link of cut.length === all.length && cut.length > 0 ? [x] : cut) e.put(link.from, link.to, "");
  }
}
// Takes out which of a column's values a filter shows.
function withoutFilters(m: Markup, own: readonly Area[], e: Edits, leftOut: LeftOuts): void {
  for (const x of m.elements) {
    if (x.local !== "filterColumn") continue;
    const over = box(valueOf(m, x.parent!, "ref") ?? "");
    const column = (over?.left ?? 0) + Number(valueOf(m, x, "colId") ?? 0);
    if (over && !own.some((r) => meets(r, { ...over, left: column, right: column }))) continue;
    e.put(x.from, x.to, "");
    leftOut.add("hidden_words");
  }
}

// Takes out what a cell that went would say in a scenario.
function withoutTrials(m: Markup, own: readonly Area[], e: Edits, leftOut: LeftOuts): void {
  for (const x of m.elements) {
    if (x.local !== "inputCells") continue;
    const at = box(valueOf(m, x, "r") ?? "");
    if (at && !own.some((r) => meets(r, at))) continue;
    for (const a of x.attrs) if (a.name === "val") e.put(a.from, a.to, "");
    leftOut.add("hidden_words");
  }
}

// A table names its columns by its first row's words over again, each once: a heading removed takes a name of its own,
// in the cell and in the table alike, or a program calls the file damaged.
async function tableHeads(
  parts: Parts,
  sheetPart: string,
  sheet: string,
  own: readonly Area[],
  leftOut: LeftOuts,
): Promise<Map<string, string>> {
  const heads = new Map<string, string>();
  const named = await parts.read(relsOf(sheetPart), (rels) => {
    const targets = new Set<string>();
    for (const r of rels.elements) {
      const to = targetOf(sheetPart, valueOf(rels, r, "Target") ?? "");
      if (parts.isMarkup(to)) targets.add(to);
    }
    return targets;
  });
  for (const part of named ?? [])
    await parts.read(part, async (m) => {
      const root = m.elements.at(0);
      if (root?.local !== "table" || valueOf(m, root, "headerRowCount") === "0") return;
      const at = box(valueOf(m, root, "ref") ?? "");
      if (!at) return;
      const e = parts.edits();
      withoutFilters(m, own, e, leftOut);
      let i = 0;
      for (const x of m.elements) {
        if (x.local !== "tableColumn") continue;
        const column = i++;
        if (!has(own, sheet, at.top, at.left + column)) continue;
        const name = `${MARK}${column + 1}`;
        heads.set(`${lettersOf(at.left + column)}${at.top}`, name);
        for (const a of x.attrs) if (a.name === "name") e.put(a.from, a.to, name);
      }
      if (e.any) await parts.write(part, m, e);
    });
  return heads;
}

/** What the number of a string that a cell shows weighs in memory, in bytes about. */
const USED_WEIGHT = 40;

/** Empties every shared string no cell shows: a program leaves there what cells held before. */
export async function forgetUnused(format: OfficeFormat, parts: Parts): Promise<void> {
  const store = "xl/sharedStrings.xml";
  if (!parts.isMarkup(store)) return;
  const isRead = await readSheetsOf(format, parts);
  const used = new Set<number>();
  for (const name of parts.names()) {
    if (!isRead(name)) continue;
    await parts.read(name, (m) => {
      for (const c of m.elements) {
        if (c.local !== "c" || valueOf(m, c, "t") !== "s") continue;
        const v = c.child((x) => x.local === "v");
        const n = v && Number(m.source.slice(v.open, v.close));
        if (n === undefined || used.has(n)) continue;
        parts.room.take(USED_WEIGHT);
        used.add(n);
      }
    });
  }
  await parts.read(store, async (m) => {
    const e = parts.edits();
    let i = 0;
    for (const x of m.elements) {
      if (x.local !== "si" || used.has(i++) || x.isLeaf) continue;
      const p = x.name.slice(0, x.name.length - 2);
      e.put(x.from, x.to, `<${p}si><${p}t></${p}t></${p}si>`);
    }
    if (e.any) await parts.write(store, m, e);
  });
  parts.room.give(USED_WEIGHT * used.size);
}

// ---- an OpenDocument sheet ----

const repeat = (m: Markup, e: Element, what: string): number => Math.max(1, Number(valueOf(m, e, what) ?? 1) || 1);

/** The most letters one row may be written out to: no part may have more. */
const ROW_MOST = boundOf("document", "part_bytes");

async function removeOdsCells(
  parts: Parts,
  sheets: Sheets,
  ranges: readonly CellRange[],
  reached: Reached,
  references: References,
  leftIn: LeftIn,
  leftOut: LeftOuts,
): Promise<void> {
  const gone = [...ranges, ...reached.areas];
  const isDrawn = (reference: string): boolean => references.isDrawnFrom(reference, gone);
  if (!parts.isMarkup("content.xml")) throw unproven("part_unread");
  await parts.read("content.xml", async (m) => {
    const e = parts.edits();
    // The log of changes keeps what cells said before, by addresses that later changes may have moved.
    for (const x of m.elements)
      if (x.name === "table:tracked-changes") {
        e.put(x.from, x.to, "");
        leftOut.add("tracked_changes");
      }
    // A filter names the values that it shows.
    for (const x of m.elements) {
      if (x.name !== "table:filter") continue;
      const over = valueOf(m, x.parent!, "table:target-range-address");
      if (over !== null && !isDrawn(over)) continue;
      e.put(x.from, x.to, "");
      leftOut.add("hidden_words");
    }
    for (const x of m.elements) {
      // A pivot table's words are written out as any others, and say of these cells what none of them says.
      if (x.name === "table:source-cell-range" && isDrawn(valueOf(m, x, "table:cell-range-address") ?? ""))
        throw unproven("part_unread");
      // A field of a form keeps what its cell says, and a list what the cells do that it offers.
      const linked = [valueOf(m, x, "form:linked-cell"), valueOf(m, x, "form:source-cell-range")];
      if (!linked.some((one) => one !== null && isDrawn(one))) continue;
      leftOut.add("hidden_words");
      for (let i = x.index; i < x.past; i++)
        without(
          m,
          e,
          m.elements.at(i)!,
          (name) => /^form:(?:current-)?(?:value|state|selected)$/.test(name) || (i > x.index && name === "form:label"),
        );
      for (const t of m.textsIn(x.open, x.close)) e.put(t.from, t.to, "");
    }
    // How wide or high the longest text asked a column or a row to be.
    for (const x of m.elements) {
      if (/^(?:1|true)$/.test(valueOf(m, x, "style:use-optimal-row-height") ?? ""))
        without(m, e, x, (name) => name === "style:row-height");
      if (/^(?:1|true)$/.test(valueOf(m, x, "style:use-optimal-column-width") ?? ""))
        without(m, e, x, (name) => name === "style:column-width");
    }
    for (const sheet of new Set(gone.map((r) => r.sheet))) {
      const table = m.elements.at(sheets.get(sheet)?.table ?? -1);
      if (!table) throw unproven("part_unread");
      const own = ranges.filter((x) => x.sheet === sheet);
      const all = gone.filter((x) => x.sheet === sheet);
      const last = all.reduce((n, x) => Math.max(n, x.right), 0);
      let row = 1;
      for (const r of rowsOf(table)) {
        const rows = repeat(m, r, "number-rows-repeated");
        // A run of like rows is cut where the ranges begin and end, and each stretch written with its own count.
        const cuts = new Set([row, row + rows]);
        for (const x of rows > 1 ? all : [])
          for (const at of [x.top, x.bottom + 1]) if (at > row && at < row + rows) cuts.add(at);
        const edges = [...cuts].sort((a, b) => a - b);
        let any = false;
        let text = "";
        for (const [i, from] of edges.slice(0, -1).entries()) {
          const removed = (column: number, isPlain: boolean): Removed =>
            has(own, sheet, from, column)
              ? { left: leftIn(sheet, from, column, isPlain), isResult: false }
              : reached.has(sheet, from, column) && { left: null, isResult: true };
          const cells = cellsOf(m, r, removed, last, leftOut);
          const count = edges[i + 1]! - from;
          const tag = m.source.slice(r.from, r.open).replace(/\s[\w-]+:number-rows-repeated="\d+"/, "");
          const again = count > 1 ? ` ${r.name.split(":")[0]}:number-rows-repeated="${count}"` : "";
          any ||= cells !== null;
          text += `${tag.replace(/^(<[^\s/>]+)/, `$1${again}`)}${cells ?? m.source.slice(r.open, r.close)}</${r.name}>`;
          if (text.length > ROW_MOST) throw unreadable("too_large");
        }
        if (any) e.put(r.from, r.to, text);
        row += rows;
      }
    }
    await parts.write("content.xml", m, e);
  });
}

function* rowsOf(e: Element): Generator<Element> {
  for (const c of e.children()) {
    if (c.local === "table-row") yield c;
    else if (/^table-(?:rows|header-rows|row-group)$/.test(c.local)) yield* rowsOf(c);
  }
}

/** Whether a cell is to go, and what stays of it, null where nothing does; or whether only what its formula gave is. */
type Removed = false | { readonly left: string | null; readonly isResult: boolean };

/** Words as a cell of an OpenDocument sheet holds them: a paragraph for each line, blanks that count written out. */
const inParagraphs = (says: string): string =>
  says
    .split("\n")
    .map((line) => {
      const written = escapeXml(line)
        .replace(/^ | $| {2,}/g, (blanks) => `<text:s text:c="${blanks.length}"/>`)
        .replaceAll("\t", "<text:tab/>");
      return `<text:p>${written}</text:p>`;
    })
    .join("");

const KEPT_BY_A_CELL = /:(?:style-name|number-columns-spanned|number-rows-spanned|content-validation-name)$/;
const KEPT_BY_A_FORMULA =
  /:(?:style-name|number-(?:columns|rows|matrix-columns|matrix-rows)-spanned|content-validation-name|formula)$/;

// A row's cells with those `removed` marked, or null where it holds none with anything in it.
function cellsOf(
  m: Markup,
  row: Element,
  removed: (column: number, isPlain: boolean) => Removed,
  last: number,
  leftOut: LeftOuts,
): string | null {
  let out = "";
  let changed = false;
  let column = 1;
  for (const c of row.children()) {
    const raw = m.source.slice(c.from, c.to);
    if (!/^(?:covered-)?table-cell$/.test(c.local)) {
      out += raw;
      continue;
    }
    const n = repeat(m, c, "number-columns-repeated");
    const filled = !c.isLeaf || c.attrs.some((a) => /:(?:value|formula|string-value|date-value)$/.test(a.name));
    if (!filled || column > last) {
      out += raw;
      column += n;
      continue;
    }
    const isPlain = valueOf(m, c, "office:value-type") === "string" && valueOf(m, c, "table:formula") === null;
    for (let i = 0; i < n; i++, column++) {
      if (out.length > ROW_MOST) throw unreadable("too_large");
      const one = raw.replace(/\s[\w-]+:number-columns-repeated="\d+"/, "");
      const gone = removed(column, isPlain);
      if (!gone) {
        out += one;
        continue;
      }
      changed = true;
      const stays = gone.isResult ? KEPT_BY_A_FORMULA : KEPT_BY_A_CELL;
      const keep = c.attrs
        .filter((a) => stays.test(a.name))
        .map((a) => ` ${a.name}="${m.source.slice(a.from, a.to)}"`)
        .join("");
      // What stands in the cell and is not its text, a note or a picture, is marked by a place of its own.
      const beside = [...c.children()]
        .filter((x) => x.name !== "text:p" && x.local !== "detective")
        .map((x) => m.source.slice(x.from, x.to))
        .join("");
      if (gone.left !== null && /<text:a\b/.test(raw)) leftOut.add("links");
      out += `<${c.name}${keep} office:value-type="string">${beside}${inParagraphs(gone.left ?? MARK)}</${c.name}>`;
    }
  }
  return changed ? out : null;
}

// ---- charts ----

// Empties what each chart kept of the cells removed, and marks a drawing that shows one. A program draws both again from
// the cells.
async function emptyCharts(
  format: OfficeFormat,
  parts: Parts,
  isDrawn: (reference: string) => boolean,
  leftOut: LeftOuts,
): Promise<void> {
  for (const name of parts.names()) {
    if (format === "ods" && !name.endsWith("/content.xml")) continue;
    await parts.read(name, async (m) => {
      const e = parts.edits();
      // A part is told by what it is, whatever it is called.
      const root = m.elements.at(0)?.local ?? "";
      if (format === "ods") emptyOdsChart(m, isDrawn, e);
      else if (root === "chartSpace") emptyChart(m, isDrawn, e);
      else if (/^(?:wsDr|userShapes|xml)$/.test(root)) markDrawings(m, isDrawn, e);
      else if (root === "formControlPr") forgetState(m, isDrawn, e);
      if (!e.any) return;
      leftOut.add(/^(?:xml|formControlPr)$/.test(root) ? "hidden_words" : "chart_values");
      await parts.write(name, m, e);
    });
  }
}

function emptyChart(m: Markup, isDrawn: (reference: string) => boolean, e: Edits): void {
  let any = false;
  for (const f of m.elements) {
    // A series that a filter hides says where it is drawn from in an extension, further in than what it kept.
    if (!/^(?:f|sqref)$/.test(f.local) || !isDrawn(textIn(m, f))) continue;
    any = true;
    let of = f.parent;
    if (f.local === "sqref") while (of && !/^(?:str|num|multiLvlStr)Ref$/.test(of.local)) of = of.parent;
    for (const c of of?.children() ?? []) if (/Cache$|^(?:lvl|v)$/.test(c.local)) e.put(c.from, c.to, "");
  }
  // A map keeps the places it asked for, in a form of its own.
  for (const x of any ? m.elements : []) if (x.local === "geoCache") e.put(x.from, x.to, "");
  // A label may say what a cell does.
  for (const x of any ? m.elements : [])
    if (x.local === "fld") for (const t of m.textsIn(x.open, x.close)) if (t.in?.local === "t") e.put(t.from, t.to, "");
}

function emptyOdsChart(m: Markup, isDrawn: (reference: string) => boolean, e: Edits): void {
  // A sheet within the sheet has cells of its own.
  if (!m.elements.some((x) => x.name === "chart:chart")) return;
  const drawn = m.elements.some((x) =>
    x.attrs.some(
      (a) => /cell-range-address$|cell-address$/.test(a.name) && isDrawn(expand(m.source.slice(a.from, a.to))),
    ),
  );
  for (const x of drawn ? m.elements : [])
    if (/^(?:table-cell|data-label)$/.test(x.local)) e.put(x.from, x.to, `<${x.name}></${x.name}>`);
}

/** What a control of a form keeps of the cell that it is linked to. */
const STATE = /^(?:val|sel|multiSel|checked)$/i;

function forgetState(m: Markup, isDrawn: (reference: string) => boolean, e: Edits): void {
  const root = m.elements.at(0)!;
  if ([valueOf(m, root, "fmlaLink"), valueOf(m, root, "fmlaRange")].some((one) => one !== null && isDrawn(one)))
    without(m, e, root, (name) => STATE.test(name));
}

function markDrawings(m: Markup, isDrawn: (reference: string) => boolean, e: Edits): void {
  for (const x of m.elements) {
    // A picture of cells shows them, and so does what an older drawing says of one.
    const pictured = /^Fmla(?:Pict|Txbx)$/.test(x.local) ? textIn(m, x) : valueOf(m, x, "cellRange");
    if (pictured?.trim() && isDrawn(pictured)) throw unproven("picture_unread");
    if (/^Fmla(?:Link|Range)$/.test(x.local) && isDrawn(textIn(m, x)))
      for (const c of x.parent?.children() ?? []) if (STATE.test(c.local)) e.put(c.from, c.to, "");
    const shows = valueOf(m, x, "textlink");
    if (!shows || !isDrawn(shows)) continue;
    [...m.textsIn(x.open, x.close)]
      .filter((t) => t.in?.local === "t")
      .forEach((t, i) => {
        e.put(t.from, t.to, i === 0 ? MARK : "");
      });
  }
}
