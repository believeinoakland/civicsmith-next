// Which formulas' results may stay once a cell is covered: a workbook keeps beside each formula what it last gave, so that
// `=LEFT(A2,6)` keeps the beginning of a street that A2 no longer says, and `=LEN(A2)` its length. The rule is made to be
// proved by reading it: a result stays only where every sign of its formula is on the short list here, each of which
// reads nothing but the cells written, and none of those cells is covered or lost its own result. Nothing is followed: a
// name, a look-up, an array, a whole column or a sign that isn't on the list loses the result.

import type { WorkbookRead } from "@civicsmith/found-formats";

/** A rectangle of cells, 1-based and inclusive. */
export interface Box {
  readonly left: number;
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
}
/** The same of one sheet. */
export interface Area extends Box {
  readonly sheet: string;
}

export const columnOf = (letters: string): number =>
  [...letters.toUpperCase()].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0);
export const lettersOf = (n: number): string =>
  (n > 26 ? lettersOf(Math.floor((n - 1) / 26)) : "") + String.fromCharCode(65 + ((n - 1) % 26));

/** A cell of a workbook by its sheet and its address, as a key. */
export const keyOf = (sheet: string, cell: string): string => `${sheet}\0${cell}`;

export const meets = (a: Box, b: Box): boolean =>
  a.left <= b.right && b.left <= a.right && a.top <= b.bottom && b.top <= a.bottom;

/** The last column and row of a sheet. */
const [COLUMNS, ROWS] = [16_384, 1_048_576] as const;

// ---- what one formula reads ----

/** The functions that read the cells written as their arguments, and nothing beside them: not where those stand, how they
 *  look, or whether they are hidden. Each is the program's own in every version that writes these formats, so that no
 *  macro has another by its name. */
const READS_ITS_ARGUMENTS = new Set(
  (
    "SUM AVERAGE MIN MAX COUNT COUNTA COUNTBLANK PRODUCT MEDIAN ROUND ROUNDUP ROUNDDOWN INT TRUNC ABS SIGN MOD SQRT POWER " +
    "IF IFERROR AND OR NOT TRUE FALSE ISBLANK ISERROR ISNUMBER ISTEXT " +
    "LEFT RIGHT MID LEN TRIM UPPER LOWER PROPER CONCATENATE VALUE DATE YEAR MONTH DAY"
  ).split(" "),
);

const NAME = String.raw`\p{L}\p{N}_`;
/** What may not follow a cell or a word, or it is the beginning of something longer: a name, a range, a call. */
const ENDS = String.raw`(?![${NAME}.(!\\:$?#'\[])`;
/** A text, a call, a truth, a number or a sign; the one sign for a range that is worked out, `:`, isn't among them. */
const PLAIN =
  String.raw`"(?:[^"]|"")*"|(?<called>[A-Za-z]+)\(|(?:TRUE|FALSE)${ENDS}|` +
  String.raw`(?:\d+(?:\.\d*)?|\.\d+)(?:[Ee][+-]?\d+)?${ENDS}|[-+*/^&=<>%,;()\s]`;
/** A cell as programs write it: `A0` and `A01` are none, and may be names. */
const corner = (column: string, row: string): string =>
  String.raw`\$?(?<${column}>[A-Za-z]{1,3})\$?(?<${row}>[1-9]\d{0,6})`;
const [FIRST, LAST] = [corner("left", "top"), corner("right", "bottom")] as const;

/** One sign of a formula as Excel writes it. */
const EXCEL = new RegExp(
  String.raw`(?:(?:'(?<quoted>(?:[^']|'')+)'|(?<plain>[\p{L}_][${NAME}.]*))!)?${FIRST}(?::${LAST})?${ENDS}|${PLAIN}`,
  "uy",
);
/** One as OpenFormula does, which writes each reference in brackets; and what stands in those. */
const OPEN = new RegExp(String.raw`\[(?<address>(?:'(?:[^']|'')*'|[^'\]])*)\]|${PLAIN}`, "uy");
const sheetAs = (quoted: string, plain: string): string =>
  String.raw`(?:\$?(?:'(?<${quoted}>(?:[^']|'')+)'|(?<${plain}>[^.:'#$\]\s]+)))?`;
const ADDRESS = new RegExp(
  String.raw`^${sheetAs("quoted", "plain")}\.${FIRST}(?::${sheetAs("quotedLast", "plainLast")}\.${LAST})?$`,
  "u",
);
const OPEN_FORMULA = /^(?:of|oooc):=/;
/** The references that an attribute of an OpenDocument sheet names one after another. */
const ADDRESSES = /(?:'(?:[^']|'')*'|[^\s'])+/g;

type Groups = Readonly<Record<string, string | undefined>>;

/** What of a workbook its references are read by. */
type Named = Pick<WorkbookRead, "format"> & {
  readonly sheets: readonly { readonly name: string }[];
  readonly names: readonly { readonly name: string }[];
};

/** Tells what cells a workbook's formulas read. */
export class References {
  private readonly isOds: boolean;
  private readonly sheets: ReadonlyMap<string, string>;
  private readonly names: ReadonlySet<string>;

  constructor(book: Named) {
    this.isOds = book.format === "ods";
    this.sheets = new Map(book.sheets.map(({ name }) => [name.toLowerCase(), name]));
    this.names = new Set(book.names.map(({ name }) => name.toUpperCase()));
  }

  /** The areas that a formula in `sheet` reads, or `null` where it holds anything that isn't on the list; `sheet` is
   *  `null` for a reference that must name its own. */
  in(formula: string, sheet: string | null): readonly Area[] | null {
    if (this.isOds ? !OPEN_FORMULA.test(formula) : formula.trim() === "") return null;
    const says = this.isOds ? formula.replace(OPEN_FORMULA, "") : formula;
    const sign = this.isOds ? OPEN : EXCEL;
    const out: Area[] = [];
    for (let at = 0; at < says.length; at = sign.lastIndex) {
      sign.lastIndex = at;
      const m = sign.exec(says);
      if (!m) return null;
      const { called, address, left } = m.groups!;
      if (called !== undefined) {
        // A workbook may give a name of its own to a function that is one's already.
        const name = called.toUpperCase();
        if (!READS_ITS_ARGUMENTS.has(name) || this.names.has(name)) return null;
      } else if (left !== undefined) {
        // So it may to what is a cell only in a program with more columns than the one it was written by: TAX2020.
        const ends = m[0].slice(m[0].lastIndexOf("!") + 1).toUpperCase();
        if (ends.split(":").some((one) => this.names.has(one))) return null;
      }
      if (address === undefined && left === undefined) continue;
      const area = address === undefined ? this.areaOf(m.groups!, sheet) : this.addressed(address, sheet);
      if (area === null) return null;
      out.push(area);
    }
    return out;
  }

  /** Whether all that is drawn from `reference`, by a chart, a shape or a filter, is plain areas with nothing of
   *  `gone` in them. */
  isClean(reference: string, gone: readonly Area[]): boolean {
    const each = this.isOds
      ? (reference.match(ADDRESSES) ?? []).map((one) => this.addressed(one, null))
      : this.in(reference, null);
    return (
      each !== null &&
      each.length > 0 &&
      each.every((a) => a !== null && !gone.some((b) => a.sheet === b.sheet && meets(a, b)))
    );
  }

  private addressed(address: string, sheet: string | null): Area | null {
    const groups = ADDRESS.exec(address)?.groups;
    if (!groups) return null;
    const last = groups["quotedLast"] ?? groups["plainLast"];
    return last !== undefined && last !== (groups["quoted"] ?? groups["plain"]) ? null : this.areaOf(groups, sheet);
  }

  private areaOf({ quoted, plain, left, top, right = left, bottom = top }: Groups, sheet: string | null): Area | null {
    const named = quoted?.replaceAll("''", "'") ?? plain;
    const own = named === undefined ? sheet : this.sheets.get(named.toLowerCase());
    if (own === undefined || own === null) return null;
    const [a, b, c, d] = [columnOf(left!), columnOf(right!), Number(top), Number(bottom)];
    // Past the last column it is no cell, and may be a name, as ZIP1 is.
    if (Math.max(a, b) > COLUMNS || Math.max(c, d) > ROWS) return null;
    return { sheet: own, left: Math.min(a, b), right: Math.max(a, b), top: Math.min(c, d), bottom: Math.max(c, d) };
  }
}

// ---- which lose their results ----

/** The cells whose kept results go. */
export interface Lost {
  has(sheet: string, row: number, column: number): boolean;
  /** Where they stand, those beneath each other as one. */
  readonly areas: readonly Area[];
}

/** The most that is compared before every formula loses its result. */
const COMPARED_MOST = 100_000_000;

const CELL = /^([A-Z]+)(\d+)$/;
function areaOf(sheet: string, cell: string): Area {
  const m = CELL.exec(cell)!;
  const [column, row] = [columnOf(m[1]!), Number(m[2])];
  return { sheet, left: column, right: column, top: row, bottom: row };
}

/** The cells of `formulas` whose results go with those of `covered`; `tables` are the tables of what one formula gives for
 *  many inputs, whose cells say nowhere what they read. */
export function lostIn(
  formulas: WorkbookRead["formulas"],
  references: References,
  covered: readonly Area[],
  tables: readonly Area[],
): Lost {
  const cells = new Map<string, Area>();
  const queue: Area[] = [...covered, ...tables];
  const isLost = new Uint8Array(formulas.length);
  const lose = (i: number): void => {
    if (isLost[i]) return;
    isLost[i] = 1;
    const { sheet, cell } = formulas[i]!;
    const area = areaOf(sheet, cell);
    queue.push(area);
    cells.set(keyOf(sheet, cell), area);
  };
  // By sheet, what is read of it: single cells by their address, and larger areas each once.
  type Read = { readonly area: Area; readonly by: number[] };
  const reads = new Map<string, { readonly single: Map<string, Read>; readonly large: Map<string, Read> }>();
  for (const [i, { formula, sheet, array }] of formulas.entries()) {
    const areas = array === null ? references.in(formula, sheet) : null;
    if (areas === null) lose(i);
    for (const area of areas ?? []) {
      const own = reads.get(area.sheet) ?? { single: new Map(), large: new Map() };
      reads.set(area.sheet, own);
      const { left, top, right, bottom } = area;
      const [held, key] =
        left === right && top === bottom
          ? [own.single, `${left}:${top}`]
          : [own.large, `${left}:${top}:${right}:${bottom}`];
      const read = held.get(key);
      if (read) read.by.push(i);
      else held.set(key, { area, by: [i] });
    }
  }

  let compared = 0;
  for (let next = 0; next < queue.length && compared <= COMPARED_MOST; next++) {
    const from = queue[next]!;
    const own = reads.get(from.sheet);
    if (!own) continue;
    const met = (held: Map<string, Read>, key: string, read: Read): void => {
      held.delete(key);
      read.by.forEach(lose);
    };
    if (from.left === from.right && from.top === from.bottom) {
      const key = `${from.left}:${from.top}`;
      const read = own.single.get(key);
      if (read) met(own.single, key, read);
    } else {
      compared += own.single.size;
      for (const [key, read] of own.single) if (meets(read.area, from)) met(own.single, key, read);
    }
    compared += own.large.size;
    for (const [key, read] of own.large) if (meets(read.area, from)) met(own.large, key, read);
  }
  if (compared > COMPARED_MOST) formulas.forEach((_, i) => lose(i));
  return {
    has: (sheet, row, column) =>
      cells.has(keyOf(sheet, `${lettersOf(column)}${row}`)) ||
      tables.some((t) => t.sheet === sheet && meets(t, { left: column, right: column, top: row, bottom: row })),
    areas: [...joined(cells), ...tables],
  };
}

// The cells as areas, each as long as its column goes on without a gap.
function joined(cells: ReadonlyMap<string, Area>): readonly Area[] {
  const order = [...cells.values()].sort(
    (a, b) => (a.sheet < b.sheet ? -1 : a.sheet > b.sheet ? 1 : 0) || a.left - b.left || a.top - b.top,
  );
  const out: Area[] = [];
  for (const one of order) {
    const last = out.at(-1);
    if (last?.sheet === one.sheet && last.left === one.left && last.bottom + 1 === one.top)
      out[out.length - 1] = { ...last, bottom: one.bottom };
    else out.push(one);
  }
  return out;
}
