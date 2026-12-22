// What a workbook's parts hold, read before the engine sees them: its sizes, the memory the engine will need, its
// references to other workbooks, its settings and its defined names. The carried engine's own look at the container
// (`inspect`) judges a sheet by its content type alone and a formula by its raw text, so these are read here.

import {
  type Container,
  decodeText,
  discriminate,
  type OpcFlavour,
  readContainer,
  readPart,
} from "@civicsmith/found-formats-container";
import type { NotAWorkbook, UnsupportedSetting } from "../contract.ts";
import { columnNumber, type Rectangle, readFormula } from "./formula.ts";
import { attribute, walk } from "./markup.ts";

/** A name the workbook defines: its name in lower case, the index of the sheet it is limited to (`null` for none), and
 *  what it stands for. */
export type Name = { readonly name: string; readonly sheet: number | null; readonly refersTo: string };

/** The cells an array formula fills, by its sheet's name. */
export type Filled = Rectangle & { readonly sheet: string };

/** What a workbook's parts hold. */
export type Survey = {
  readonly cells: number;
  /** The memory the engine and the reading of its answer are estimated to need, in bytes. */
  readonly memory: number;
  readonly externalFormulas: number;
  readonly externalNames: number;
  readonly setting: UnsupportedSetting | null;
  readonly names: readonly Name[];
  readonly filled: readonly Filled[];
};

// canon:pwc60v — A Worker has a 128 MB memory ceiling
/** What each thing in a workbook costs in memory, in bytes. Fitted to the pinned engine's own memory after evaluating
 *  and to what reading its answer takes, over workbooks each made of one thing, and rounded up. The length of a text a
 *  formula makes is not known before it is evaluated, and is not counted. An engine of another version is to be measured
 *  again. */
const COST = {
  /** The engine at rest. */
  base: 3_000_000,
  /** A byte of a part, unzipped. */
  byte: 4,
  /** An element and an attribute the engine holds as a tree: any but a sheet's rows and cells. */
  element: 250,
  attribute: 100,
  cell: 100,
  formula: 3_000,
  formulaCharacter: 12,
} as const;

/** The parts the engine reads, by their root element. */
const READ_WHOLE = ["workbook", "sst", "styleSheet", "theme", "table", "comments", "Relationships", "worksheet"];

/** What one worksheet part holds. */
type SheetRead = {
  cells: number;
  cost: number;
  externalFormulas: number;
  filled: Rectangle[];
};

/** A range as a part's attribute states it (`B1:B3`), or null. */
function rectangleOf(range: string | null): Rectangle | null {
  const found = /^([A-Z]{1,3})(\d{1,7})(?::([A-Z]{1,3})(\d{1,7}))?$/i.exec(range ?? "");
  if (found === null) return null;
  const [, column = "", row = "", lastColumn = column, lastRow = row] = found;
  return {
    row: Number(row),
    column: columnNumber(column),
    lastRow: Number(lastRow),
    lastColumn: columnNumber(lastColumn),
  };
}

const attributesOf = (tag: string): number => tag.split("=").length - 1;

function readSheet(xml: string): SheetRead {
  const read: SheetRead = { cells: 0, cost: 0, externalFormulas: 0, filled: [] };
  /** The length of each shared formula's text, by its index, and how many cells take it. */
  const shared = new Map<string, { length: number; cells: number }>();
  let inData = false;
  let formula: string | null = null;
  let share: string | null = null;
  const ends = () => {
    const text = formula ?? "";
    formula = null;
    read.cost += COST.formula + COST.formulaCharacter * text.length;
    if (text !== "" && readFormula(text).external) read.externalFormulas++;
    if (share === null) return;
    const known = shared.get(share) ?? { length: 0, cells: 0 };
    shared.set(share, { length: Math.max(known.length, text.length), cells: known.cells + (text === "" ? 1 : 0) });
  };
  walk(xml, {
    open: (name, tag, empty) => {
      if (name === "sheetData") inData = !empty;
      else if (!inData) read.cost += COST.element + COST.attribute * attributesOf(tag);
      else if (name === "c") {
        read.cells++;
        read.cost += COST.cell;
      } else if (name === "f") {
        const kind = tag === "" ? null : attribute(tag, "t");
        share = kind === "shared" ? attribute(tag, "si") : null;
        const filled = kind === "array" ? rectangleOf(attribute(tag, "ref")) : null;
        if (filled !== null) {
          read.filled.push(filled);
          read.cost +=
            COST.cell * (filled.lastRow - filled.row + 1) * Math.max(0, filled.lastColumn - filled.column + 1);
        }
        formula = "";
        if (empty) ends();
      }
    },
    close: (name) => {
      if (name === "sheetData") inData = false;
      else if (name === "f" && formula !== null) ends();
    },
    text: (text) => {
      if (formula !== null) formula += text;
    },
  });
  // A cell sharing a formula is answered with the formula moved to it, whose references may be longer.
  for (const { length, cells } of shared.values()) read.cost += COST.formulaCharacter * 2 * length * cells;
  return read;
}

/** What the workbook part states: its sheets in order, each with its relationship; its names; its settings. */
function readBook(xml: string) {
  const sheets: { readonly name: string; readonly relationship: string }[] = [];
  const names: Name[] = [];
  let setting: UnsupportedSetting | null = null;
  let defining: { name: string; sheet: number | null; refersTo: string } | null = null;
  const isOn = (value: string | null) => value === "1" || value === "true";
  walk(xml, {
    open: (name, tag, empty) => {
      if (name === "sheet")
        sheets.push({ name: attribute(tag, "name") ?? "", relationship: attribute(tag, "id") ?? "" });
      else if (name === "workbookPr" && isOn(attribute(tag, "date1904"))) setting = "date-1904";
      else if (name === "calcPr" && ["0", "false"].includes(attribute(tag, "fullPrecision") ?? ""))
        setting ??= "precision-as-displayed";
      else if (name === "definedName" && !empty) {
        const sheet = attribute(tag, "localSheetId");
        defining = {
          name: (attribute(tag, "name") ?? "").toLowerCase(),
          sheet: sheet === null ? null : Number(sheet),
          refersTo: "",
        };
      }
    },
    close: (name) => {
      if (name === "definedName" && defining !== null) names.push(defining);
      if (name === "definedName") defining = null;
    },
    text: (text) => {
      if (defining !== null) defining.refersTo += text;
    },
  });
  return { sheets, names, setting: setting as UnsupportedSetting | null };
}

/** Where the engine finds the workbook and its relationships, whatever the package declares. */
const BOOK = "xl/workbook.xml";
const BOOK_RELATIONSHIPS = "xl/_rels/workbook.xml.rels";

/** Reads the parts of a container whose unzipped size is already known to be within its limit, one at a time; `null`
 *  when one cannot be read. */
export async function survey(bytes: Uint8Array): Promise<Survey | null> {
  const container = readContainer(bytes);
  if (!container.ok) return null;
  const found = { cells: 0, memory: COST.base + bytes.byteLength, externalFormulas: 0 };
  let book: ReturnType<typeof readBook> | null = null;
  const targets = new Map<string, string>();
  const filled = new Map<string, readonly Rectangle[]>();
  for (const name of container.byName.keys()) {
    if (name.endsWith("/")) continue;
    const xml = await textOf(bytes, container, name);
    if (xml === null) return null;
    const root = rootOf(xml);
    if (!READ_WHOLE.includes(root)) continue;
    found.memory += COST.byte * xml.length;
    if (root === "worksheet") {
      const sheet = readSheet(xml);
      found.cells += sheet.cells;
      found.memory += sheet.cost;
      found.externalFormulas += sheet.externalFormulas;
      filled.set(name.toLowerCase(), sheet.filled);
      continue;
    }
    walk(xml, {
      open: (element, tag) => {
        found.memory += COST.element + COST.attribute * attributesOf(tag);
        if (element === "Relationship" && name === BOOK_RELATIONSHIPS)
          targets.set(attribute(tag, "Id") ?? "", attribute(tag, "Target") ?? "");
      },
    });
    if (name === BOOK) book = readBook(xml);
  }
  const partOf = (relationship: string): string => {
    const target = targets.get(relationship) ?? "";
    return (target.startsWith("/") ? target.slice(1) : `xl/${target}`).toLowerCase();
  };
  const names = book?.names ?? [];
  return {
    ...found,
    externalNames: names.filter(({ refersTo }) => readFormula(refersTo).external).length,
    setting: book?.setting ?? null,
    names,
    filled: (book?.sheets ?? []).flatMap(({ name, relationship }) =>
      (filled.get(partOf(relationship)) ?? []).map((one) => ({ ...one, sheet: name })),
    ),
  };
}

/** A part's text; empty for one that is no markup, or in an encoding the engine does not read either; `null` for one
 *  that cannot be read. */
async function textOf(bytes: Uint8Array, container: Container, name: string): Promise<string | null> {
  const part = await readPart(bytes, container, name);
  if (!part.ok) return null;
  // Markup opens with `<`, after a byte-order mark or white space at most; a byte of UTF-16's `<` may be zero.
  const opening = part.bytes
    .subarray(0, 64)
    .find((byte) => ![0, 9, 10, 13, 32, 0xef, 0xbb, 0xbf, 0xfe, 0xff].includes(byte));
  if (opening !== 60) return "";
  const text = decodeText(part.bytes, { kind: "xml" });
  return text.ok ? text.text : "";
}

/** The name of a part's first element, without its prefix. */
function rootOf(xml: string): string {
  const [, root = ""] =
    /^(?:\uFEFF|\s|<\?[\s\S]*?\?>|<!--[\s\S]*?-->|<![^>]*>)*<(?:[\w.-]+:)?([\w.-]+)/.exec(xml) ?? [];
  return root;
}

const main = (type: string): OpcFlavour => ({
  flavour: "xlsx",
  mainContentType: `application/vnd.${type}.main+xml`,
  conventionalMainPart: BOOK,
});
const WORKBOOKS: readonly OpcFlavour[] = [
  main("openxmlformats-officedocument.spreadsheetml.sheet"),
  main("ms-excel.sheet.macroEnabled"),
  main("openxmlformats-officedocument.spreadsheetml.template"),
  main("ms-excel.template.macroEnabled"),
];

/** Why a ZIP the engine finds no workbook in is none: it declares and holds none, or a part cannot be read. */
export async function whyNoWorkbook(bytes: Uint8Array): Promise<NotAWorkbook> {
  const told = await discriminate(bytes, WORKBOOKS);
  if (!told.ok) return "part-unreadable";
  if (told.format === "xlsx") return "part-unreadable";
  return told.format === "undetermined" && "code" in told && told.code === "content-types-unreadable"
    ? "part-unreadable"
    : "not-xlsx";
}
