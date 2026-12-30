// What a workbook keeps beside its cells, once any of them is covered: charts, controls, pictures of cells, queries,
// other workbooks' cells, a program's own notes. One list says what may stay, each thing on it harmless whatever the
// workbook holds, or with what is to be taken out of it named beside it. What isn't on it goes where the file is sound
// without it; else no copy is made. A new thing stays only by being added here, once it is known what it keeps.

import { readSheetsOf } from "./cells.ts";
import { decoded, isLeftOut, quotedIn, relationships, targetOf } from "./office-parts.ts";
import { without } from "./office-telling.ts";
import type { OfficeFormat, Parts } from "./package.ts";
import { unproven } from "./refusal.ts";
import { type LeftOuts, MARK } from "./words.ts";
import { type Edits, type Element, expand, type Markup, textIn, valueOf } from "./xml.ts";

/** Takes out of a part what it may not keep, and answers what a copy that lost any of it says; `isClean` tells whether
 *  all that is drawn from a reference is plain areas in which nothing is covered. */
type Clear = (m: Markup, e: Edits, isClean: (reference: string) => boolean) => Parameters<LeftOuts["add"]>[0];

const words = (all: string): ReadonlySet<string> => new Set(all.split(" "));

/** Takes out the outermost of the elements that `goes` tells of. */
function takeOut(m: Markup, e: Edits, goes: (x: Element) => boolean): void {
  let past = 0;
  for (const x of m.elements) {
    if (x.index < past || !goes(x)) continue;
    past = x.past;
    e.put(x.from, x.to, "");
  }
}

// ---- an Excel workbook ----

/** What a sheet holds. Its scenarios say what a cell would be, its ignored errors what is odd about one. */
const OF_SHEET = words(
  "sheetPr dimension sheetViews sheetFormatPr cols sheetData sheetCalcPr sheetProtection protectedRanges autoFilter " +
    "sortState customSheetViews mergeCells phoneticPr conditionalFormatting dataValidations hyperlinks printOptions " +
    "pageMargins pageSetup headerFooter rowBreaks colBreaks drawing legacyDrawing legacyDrawingHF drawingHF picture " +
    "oleObjects controls tableParts extLst AlternateContent",
);
/** What later programs add to a sheet or a workbook, or to a thing in one: a condition's number (`id`). */
const ADDED = words(
  "conditionalFormattings dataValidations sparklineGroups slicerList slicerCaches workbookPr calcFeatures extCalcPr id",
);
const isAdded = (x: Element): boolean => x.local !== "ext" || ADDED.has([...x.children()][0]?.local ?? "");

const clearSheet: Clear = (m, e) => {
  takeOut(m, e, (x) => (x.parent !== null && x.parent.parent === null && !OF_SHEET.has(x.local)) || !isAdded(x));
  // What a cell keeps beside its words, the fields of a value or a picture, stands in parts that go: these name it. A
  // link says what its cell said when it was made.
  for (const x of m.elements)
    if (x.local === "c") without(m, e, x, (name) => name === "vm" || name === "cm");
    else if (x.local === "hyperlink") without(m, e, x, (name) => name === "display");
  return "program_data";
};

const clearBook: Clear = (m, e) => {
  takeOut(m, e, (x) => !isAdded(x));
  return "program_data";
};

/** Of another workbook its sheets and its names, without the cells that this one keeps of it. */
const OF_LINK = words(
  "externalLink externalBook alternateUrls absoluteUrl relativeUrl sheetNames sheetName definedNames definedName ddeLink " +
    "ddeItems ddeItem oleLink oleItems oleItem AlternateContent Choice Fallback",
);
const clearLink: Clear = (m, e) => {
  takeOut(m, e, (x) => !OF_LINK.has(x.local));
  return "program_data";
};

/** A table that a query filled, or a map of data, is one without them. */
const clearTable: Clear = (m, e) => {
  takeOut(m, e, (x) => x.local === "xmlColumnPr");
  for (const x of m.elements)
    without(m, e, x, (name) => /^(?:tableType|connectionId|queryTableFieldId|uniqueName)$/.test(name));
  return "program_data";
};

/** A property that is linked to a cell says what that does. */
const clearProperties: Clear = (m, e) => {
  takeOut(m, e, (x) => valueOf(m, x, "linkTarget") !== null);
  return "hidden_words";
};

/** One of a table keeps nothing; one of a pivot table or a cube keeps what it offers. */
const clearSlicer: Clear = (m) => {
  if (m.elements.some((x) => !/^(?:slicerCacheDefinition|extLst|ext|tableSlicerCache)$/.test(x.local)))
    throw unproven("part_unread");
  return "program_data";
};

/** What a control is, without what it was set to. */
const OF_CONTROL =
  /^(?:xmlns.*|objectType|fmla\w+|dropStyle|dropLines|dx|inc|min|max|page|horiz|colored|firstButton|noThreeD2?|lockText|textHAlign|textVAlign)$/;
const clearControl: Clear = (m, e) => {
  takeOut(m, e, (x) => x.parent !== null);
  without(m, e, m.elements.at(0)!, (name) => !OF_CONTROL.test(name));
  return "hidden_words";
};
/** The same as an older drawing has it, and of a comment where it stands. */
const OF_OBJECT = words(
  "Anchor MoveWithCells SizeWithCells Locked LockText DefaultSize PrintObject Disabled AutoFill AutoLine AutoPict " +
    "TextHAlign TextVAlign Row Column Visible RowHidden ColHidden FmlaMacro FmlaLink FmlaRange FmlaGroup FmlaPict FmlaTxbx " +
    "Min Max Inc Page Dx Horiz NoThreeD NoThreeD2 DropStyle DropLines FirstButton Colored Camera CF UIObj Accel Accel2 " +
    "Default Help Cancel Dismiss MultiLine VScroll VTEdit WidthMin SelType JustLastX MapOCX RecalcAlways AutoScale",
);

/** A picture of cells refuses the copy unless they are clean, and so does a shape as large as the words of one that it
 *  shows; those of any other shape become a mark. */
const clearDrawing: Clear = (m, e, isClean) => {
  for (const x of m.elements) {
    const pictured = /^Fmla(?:Pict|Txbx)$/.test(x.local) ? textIn(m, x) : valueOf(m, x, "cellRange");
    if (pictured?.trim() && !isClean(pictured)) throw unproven("picture_unread");
    const shows = valueOf(m, x, "textlink");
    if (!shows || isClean(shows)) continue;
    for (let i = x.index; i < x.past; i++) if (m.elements.at(i)!.local === "spAutoFit") throw unproven("part_unread");
    [...m.textsIn(x.open, x.close)]
      .filter((t) => t.in?.local === "t")
      .forEach((t, i) => {
        e.put(t.from, t.to, i === 0 ? MARK : "");
      });
  }
  const isOlder = m.elements.at(0)!.local === "xml";
  if (isOlder) takeOut(m, e, (x) => x.parent?.local === "ClientData" && !OF_OBJECT.has(x.local));
  return isOlder ? "hidden_words" : "chart_values";
};

/** A chart keeps its figures and words where every reference in it is clean and it has no figures of its own; else no
 *  word of it stays but its references, from which a program draws it again. */
const clearChart: Clear = (m, e, isClean) => {
  const from = m.elements.filter((x) => /^(?:f|nf|sqref)$/.test(x.local));
  const isOwn = (x: Element): boolean => /Lit$/.test(x.local);
  const stays = from.length > 0 && from.every((x) => isClean(textIn(m, x))) && !m.elements.some(isOwn);
  // A map keeps the places it asked for, of whatever cells; and where a legend stands may tell how wide its words were.
  const goes = (x: Element): boolean =>
    x.local === "geoCache" ||
    (!stays &&
      (/Cache$|^(?:lvl|extLst|layout)$/.test(x.local) ||
        (x.parent !== null && isOwn(x.parent) && x.local !== "ptCount")));
  const isIn = (x: Element | null): boolean => x !== null && (goes(x) || isIn(x.parent));
  takeOut(m, e, goes);
  for (const t of stays ? [] : m.texts)
    if (t.in?.local !== "f" && !isIn(t.in) && m.source.slice(t.from, t.to).trim() !== "") e.put(t.from, t.to, "");
  return "chart_values";
};

const nothing: Clear = () => "program_data";

/** The parts of an Excel workbook that may stay, by their outermost element, each with what goes of it. Those with
 *  nothing to go hold what somebody wrote, which is looked through as all else is, or how things look. */
const STAYS: ReadonlyMap<string, Clear> = new Map([
  ...[
    ..."coreProperties labelList sst styleSheet FeaturePropertyBags theme themeOverride chartStyle colorStyle".split(
      " ",
    ),
    ..."dataModel layoutDef styleDef colorsDef drawing svg comments ThreadedComments personList slicers".split(" "),
  ].map((name) => [name, nothing] as const),
  ["workbook", clearBook],
  ["worksheet", clearSheet],
  ["chartsheet", clearSheet],
  ["externalLink", clearLink],
  ["table", clearTable],
  ["Properties", clearProperties],
  ["slicerCacheDefinition", clearSlicer],
  ["formControlPr", clearControl],
  ["wsDr", clearDrawing],
  ["userShapes", clearDrawing],
  ["xml", clearDrawing],
  ["chartSpace", clearChart],
]);

// ---- an OpenDocument workbook ----

const ODS_PARTS =
  /^(?:META-INF\/manifest\.xml|manifest\.rdf|(?:Configurations2|Pictures)\/.*|(?:[^/]+\/)*(?:content|styles|meta|settings)\.xml)$/;
/** What stands beside its sheets. A table that another program feeds keeps what that last gave. */
const OF_ODS = words(
  "calculation-settings content-validations label-ranges table named-expressions database-ranges forms variable-decls " +
    "sequence-decls user-field-decls dde-connection-decls",
);
/** What one of those holds. */
const OF_ODS_SHEET = words(
  "title desc table-source dde-source table-protection forms shapes table-column-group table-header-columns " +
    "table-columns table-column table-row-group table-header-rows table-rows table-row soft-page-break " +
    "named-expressions conditional-formats sparkline-groups",
);
const isOdsStray = ({ local, parent }: Element): boolean =>
  (parent?.local === "spreadsheet" && !OF_ODS.has(local)) ||
  (parent?.local === "table" && parent.parent?.local === "spreadsheet" && !OF_ODS_SHEET.has(local));

const clearOdsBook: Clear = (m, e) => {
  // The words of a pivot table stand in cells as any others; a scenario is a sheet that says what cells would be.
  if (m.elements.some((x) => /^(?:data-pilot-tables?|scenario)$/.test(x.local))) throw unproven("part_unread");
  takeOut(m, e, isOdsStray);
  // A field of a form that is linked to a cell keeps what that says, and a list what the cells do that it offers.
  for (const x of m.elements) {
    if (!valueOf(m, x, "form:linked-cell") && !valueOf(m, x, "form:source-cell-range")) continue;
    for (let i = x.index; i < x.past; i++) {
      const of = m.elements.at(i)!;
      // Whatever else a program notes of it, by names of its own.
      if (of.name === "form:properties") e.put(of.from, of.to, "");
      without(
        m,
        e,
        of,
        (name) => /^form:(?:current-)?(?:value|state|selected)$/.test(name) || (i > x.index && name === "form:label"),
      );
    }
    for (const t of m.textsIn(x.open, x.close)) e.put(t.from, t.to, "");
  }
  return "hidden_words";
};

/** By the same rule as `clearChart`; what it kept stands in a table of its own, and where its legend, its title and its
 *  axes stand was reckoned from how wide their words were. */
const clearOdsChart: Clear = (m, e, isClean) => {
  const from: string[] = [];
  for (const x of m.elements)
    for (const a of x.attrs)
      if (/cell-(?:range|(?:range-)?address)$/.test(a.name)) from.push(expand(m.source.slice(a.from, a.to)));
  if (from.length > 0 && from.every((one) => isClean(one))) return "chart_values";
  for (const t of m.texts) if (m.source.slice(t.from, t.to).trim() !== "") e.put(t.from, t.to, "");
  takeOut(m, e, (x) => x.local === "coordinate-region");
  for (const x of m.elements)
    if (x.local === "table-cell") without(m, e, x, (name) => !/(?:-repeated|-spanned|:style-name)$/.test(name));
    else if (/^chart:(?!chart$)/.test(x.name)) without(m, e, x, (name) => /:(?:x|y|width|height)$/.test(name));
  return "chart_values";
};

/** What goes of a part of an OpenDocument workbook; an object in it that is neither a chart nor a formula is not read. */
function clearOds(name: string, m: Markup): Clear {
  const root = m.elements.at(0);
  if (!/(?:^|\/)content\.xml$/.test(name) || root?.local === "math") return nothing;
  if (name === "content.xml") return clearOdsBook;
  if (root?.child((x) => x.local === "body")?.child((x) => x.local === "chart")) return clearOdsChart;
  throw unproven("part_unread");
}

// ---- both ----

/** The parts of a workbook that its copy is to be without: all but those on the list that its own parts lead to. */
export async function strayParts(format: OfficeFormat, parts: Parts): Promise<ReadonlySet<string>> {
  const all = parts.names().filter((name) => !isLeftOut(format, name));
  if (format === "ods") return new Set(all.filter((name) => parts.isMarkup(name) && !ODS_PARTS.test(name)));

  const isRead = await readSheetsOf(format, parts);
  const byName = new Map<string, { readonly name: string; readonly stays: boolean }>();
  const keyOf = (name: string): string => decoded(name).toLowerCase();
  for (const name of all) {
    const root = await parts.read(name, (m) => m.elements.at(0)?.local ?? "");
    // A pivot table's words stand in cells as any others, and its own copy of the data in an order of its own.
    if (root?.startsWith("pivot")) throw unproven("part_unread");
    // What is no markup is judged by its name (`dropParts`).
    const stays = root === undefined || (STAYS.has(root) && (root !== "worksheet" || isRead(name)));
    byName.set(keyOf(name), { name, stays });
  }
  const leads = new Map<string, { readonly id: string | null; readonly to: string }[]>();
  for await (const { source, target, id, external } of relationships(parts)) {
    if (external) continue;
    const own = leads.get(keyOf(source)) ?? [];
    leads.set(keyOf(source), own);
    own.push({ id, to: keyOf(targetOf(source, target)) });
  }
  const kept = new Set([""]);
  for (const source of kept)
    for (const { id, to } of leads.get(source) ?? []) {
      const one = byName.get(to);
      if (one?.stays) kept.add(to);
      else if (one && id !== null) {
        // One that the markup names by its relationship can't go without damage.
        const isNamed = await parts.read(
          byName.get(source)?.name ?? "",
          (m) => quotedIn(m.source, new Set([id])).size > 0,
        );
        if (isNamed) throw unproven("part_unread");
      }
    }
  return new Set(
    [...byName].flatMap(([key, { name }]) =>
      kept.has(key) || name === "[Content_Types].xml" || name.endsWith(".rels") ? [] : [name],
    ),
  );
}

/** Takes out of each part of a workbook with covered cells what it may not keep beside them. */
export async function clearWorkbook(
  format: OfficeFormat,
  parts: Parts,
  isClean: (reference: string) => boolean,
  leftOut: LeftOuts,
): Promise<void> {
  for (const name of parts.names())
    await parts.read(name, async (m) => {
      const clear = format === "ods" ? clearOds(name, m) : STAYS.get(m.elements.at(0)?.local ?? "");
      const e = parts.edits();
      const as = clear?.(m, e, isClean);
      if (!as || !e.any) return;
      leftOut.add(as);
      await parts.write(name, m, e);
    });
}
