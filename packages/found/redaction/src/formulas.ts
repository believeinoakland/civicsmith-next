// Which formulas' results could tell of a covered cell: a workbook keeps beside each formula what it last gave, so that
// `=LEFT(A2,6)` keeps the beginning of a street that A2 no longer says, and `=LEN(A2)` its length. A formula is followed
// by the references it writes, through names and other formulas; one that can't be followed for certain is taken to
// reach.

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

/** The last column and row of a sheet, for a reference to all of a row or a column. */
const [COLUMNS, ROWS] = [16_384, 1_048_576] as const;

// ---- what one formula reads ----

/** The functions known to read nothing but what a formula names. Any other, whether it makes a reference of words, asks
 *  another program or is somebody's own, may read any cell. */
const FOLLOWED = new Set(
  // Words.
  (
    "CHAR CLEAN CODE CONCAT CONCATENATE DOLLAR EXACT FIND FIXED LEFT LEN LOWER MID NUMBERVALUE PROPER REPLACE REPT RIGHT " +
    "SEARCH SUBSTITUTE T TEXT TEXTAFTER TEXTBEFORE TEXTJOIN TEXTSPLIT TRIM UNICHAR UNICODE UPPER VALUE " +
    // Conditions.
    "AND CHOOSE FALSE IF IFERROR IFNA IFS ISBLANK ISERR ISERROR ISEVEN ISLOGICAL ISNA ISNONTEXT ISNUMBER ISODD ISTEXT LET " +
    "N NA NOT OR SWITCH TRUE TYPE XOR " +
    // Look-ups and tables.
    "ADDRESS CHOOSECOLS CHOOSEROWS COLUMN COLUMNS DROP FILTER HLOOKUP HSTACK HYPERLINK INDEX LOOKUP MATCH ROW ROWS " +
    "SEQUENCE SORT SORTBY TAKE TOCOL TOROW TRANSPOSE UNIQUE VLOOKUP VSTACK XLOOKUP XMATCH " +
    // Figures.
    "ABS AGGREGATE AVERAGE AVERAGEA AVERAGEIF AVERAGEIFS CEILING CEILING.MATH CORREL COUNT COUNTA COUNTBLANK COUNTIF " +
    "COUNTIFS EVEN EXP FLOOR FLOOR.MATH FORECAST FREQUENCY GCD GEOMEAN GROWTH INT INTERCEPT LARGE LCM LN LOG LOG10 MAX " +
    "MAXA MAXIFS MEDIAN MIN MINA MINIFS MOD MODE MODE.SNGL MROUND ODD PERCENTILE PERCENTILE.EXC PERCENTILE.INC " +
    "PERCENTRANK PI POWER PRODUCT QUARTILE QUARTILE.EXC QUARTILE.INC QUOTIENT RAND RANDBETWEEN RANK RANK.AVG RANK.EQ " +
    "ROUND ROUNDDOWN ROUNDUP RSQ SIGN SLOPE SMALL SQRT STDEV STDEV.P STDEV.S STDEVP SUBTOTAL SUM SUMIF SUMIFS SUMPRODUCT " +
    "SUMSQ TREND TRIMMEAN TRUNC VAR VAR.P VAR.S VARP " +
    // Days.
    "DATE DATEDIF DATEVALUE DAY DAYS DAYS360 EDATE EOMONTH HOUR ISOWEEKNUM MINUTE MONTH NETWORKDAYS NETWORKDAYS.INTL NOW " +
    "SECOND TIME TIMEVALUE TODAY WEEKDAY WEEKNUM WORKDAY WORKDAY.INTL YEAR YEARFRAC " +
    // Money.
    "CUMIPMT CUMPRINC DB DDB EFFECT FV IPMT IRR MIRR NOMINAL NPER NPV PMT PPMT PV RATE SLN SYD XIRR XNPV"
  ).split(" "),
);
/** Those that read as many cells as another range of theirs has, from the first of the one they name. */
const RESIZING = /\b(?:SUMIF|AVERAGEIF|LOOKUP)\(/i;
/** That of them which goes from one cell to the right or down, as the program has it. */
const TURNING = /\bLOOKUP\(/i;
/** Those that may give a range which begins further on in the one they name. */
const STEPPING = /\b(?:INDEX|XLOOKUP|TAKE|DROP|CHOOSECOLS|CHOOSEROWS)\(/i;
/** Those that a workbook with macros can't have given another meaning. */
const PLAIN = /^(?:SUM|SUMIFS?|COUNT|COUNTA|COUNTIFS?|AVERAGE|MIN|MAX|IF|IFERROR|AND|OR|NOT|ROUND(?:UP|DOWN)?|ABS)$/i;

const TEXT = /"(?:[^"]|"")*"/uy;
const ERROR = /#(?:REF!|N\/A|VALUE!|DIV\/0!|NAME\?|NUM!|NULL!)/uy;
const NUMBER = /(?:\d+(?:\.\d*)?|\.\d+)(?:E[+-]?\d+)?/iuy;
const WORD = /[\p{L}_\\][\p{L}\p{N}_.\\?]*/uy;
const SIGN = /[\s+\-*/^&=<>%,;(){}@]/uy;
/** OpenFormula's, which joins ranges by one sign, crosses them by another, and parts an array's rows by a third. */
const OPEN_SIGN = /[~!|]/uy;
/** Of one cell or two, of whole columns or of whole rows; not the beginning of a name, a function or a longer range. */
const REFERENCE =
  /(?:(\$?[A-Z]{1,3})(\$?\d{1,7})(?::(\$?[A-Z]{1,3})(\$?\d{1,7}))?|(\$?[A-Z]{1,3}):(\$?[A-Z]{1,3})|(\$?\d{1,7}):(\$?\d{1,7}))(?![\p{L}\p{N}_.(!\\:$?])/iuy;
const SHEET = /(?:'((?:[^']|'')+)'|([\p{L}_][\p{L}\p{N}_.]*))!/uy;

/** OpenFormula writes each reference in brackets, a point before the cell. */
const BRACKETED = /\[((?:'(?:[^']|'')*'|[^\]'])*)\]/uy;
const POINT = String.raw`(?:\$?(?:'((?:[^']|'')+)'|([^.:'#$\]\s]+)))?\.(\$?[A-Z]{1,3})?(\$?\d{1,7})?`;
const POINTED = new RegExp(`^${POINT}(?::${POINT})?$`, "iu");
const OPEN_FORMULA = /^(?:of|oooc):=/;

const bareOf = (part: string): string => part.replace("$", "");

/** The rectangle that two corners make, each with its column, its row or both; `null` where they don't go together. */
function between(
  sheet: string,
  a: readonly [string | undefined, string | undefined],
  b: readonly [string | undefined, string | undefined],
): Area | null {
  if ((a[0] === undefined) !== (b[0] === undefined) || (a[1] === undefined) !== (b[1] === undefined)) return null;
  if (a[0] === undefined && a[1] === undefined) return null;
  const [c, d] = a[0] === undefined ? [1, COLUMNS] : [columnOf(bareOf(a[0])), columnOf(bareOf(b[0]!))];
  const [e, f] = a[1] === undefined ? [1, ROWS] : [Number(bareOf(a[1])), Number(bareOf(b[1]!))];
  return { sheet, left: Math.min(c, d), right: Math.max(c, d), top: Math.min(e, f), bottom: Math.max(e, f) };
}

/** What a formula that names these areas reads. */
function widened(formula: string, named: readonly Area[] | null): readonly Area[] | null {
  if (named === null || !RESIZING.test(formula)) return named;
  const [wide, high] = [
    Math.max(0, ...named.map((a) => a.right - a.left)),
    Math.max(0, ...named.map((a) => a.bottom - a.top)),
  ];
  const long = Math.max(wide, high);
  return named.map((a) => {
    const turns = TURNING.test(formula) && Math.max(a.right - a.left, a.bottom - a.top) < long;
    const [across, down] = turns ? [long, long] : [wide, high];
    const [column, row] = STEPPING.test(formula) ? [a.right, a.bottom] : [a.left, a.top];
    return { ...a, right: Math.max(a.right, column + across), bottom: Math.max(a.bottom, row + down) };
  });
}

/** What of a workbook its references are read by. */
type Named = Pick<WorkbookRead, "format" | "names"> & {
  readonly sheets: readonly { readonly name: string }[];
  readonly macros: { readonly parts: readonly string[] };
};

/** The references that an attribute of an OpenDocument sheet names one after another. */
const ADDRESSES = /(?:'(?:[^']|'')*'|[^\s'])+/g;

/** Tells what a workbook's formulas read. */
export class References {
  private readonly isOds: boolean;
  private readonly hasMacros: boolean;
  private readonly sheets = new Map<string, string>();
  /** What each name stands for; `null` for one that stands for several things. */
  private readonly names = new Map<string, string | null>();
  private readonly named = new Map<string, readonly Area[] | null>();
  /** Which names mean one thing on a sheet and another elsewhere. */
  private readonly twice = new Set<string>();

  constructor(book: Named) {
    this.isOds = book.format === "ods";
    this.hasMacros = book.macros.parts.length > 0;
    for (const { name } of book.sheets) this.sheets.set(name.toLowerCase(), name);
    const seen = new Set<string>();
    for (const { name, sheet, refersTo } of book.names) {
      const key = this.nameKey(name, sheet);
      const plain = name.toLowerCase();
      if (seen.has(plain)) this.twice.add(plain);
      seen.add(plain);
      this.names.set(key, this.names.has(key) ? null : refersTo);
    }
  }

  private nameKey = (name: string, sheet: string | null): string => keyOf(sheet ?? "", name).toLowerCase();

  /** The areas that a formula in `sheet` names, or `null` where it may read others. */
  in(formula: string, sheet: string): readonly Area[] | null {
    // One that the file leaves empty beside its result is not known.
    if (this.isOds ? !OPEN_FORMULA.test(formula) : formula.trim() === "") return null;
    return widened(formula, this.read(this.isOds ? formula.replace(OPEN_FORMULA, "") : formula, sheet, false));
  }

  /** Whether what is drawn from `reference`, a chart, a filter or a field, has a cell in `areas`, or can't be told. */
  isDrawnFrom(reference: string, areas: readonly Area[]): boolean {
    // A chart of an OpenDocument sheet that has figures of its own names them so.
    const each = this.isOds
      ? (reference.match(ADDRESSES) ?? [""])
          .filter((one) => !one.startsWith("local-table."))
          .map((one) => `of:=[${one}]`)
      : [reference];
    // A cell that is named without its sheet is of the sheet that a drawing lies on, which isn't told here.
    return each.some(
      (one) =>
        this.in(one, "")?.some((a) => a.sheet === "" || areas.some((b) => a.sheet === b.sheet && meets(a, b))) ?? true,
    );
  }

  // `fixed` holds a name's references to those that are the same for every cell.
  private read(formula: string, sheet: string, fixed: boolean): readonly Area[] | null {
    const out: Area[] = [];
    let at = 0;
    const take = (what: RegExp): RegExpExecArray | null => {
      what.lastIndex = at;
      const m = what.exec(formula);
      if (m) at = what.lastIndex;
      return m;
    };
    while (at < formula.length) {
      if (take(TEXT) || take(ERROR)) continue;
      if (this.isOds) {
        const pointed = take(BRACKETED);
        if (pointed) {
          const area = this.pointed(pointed[1]!, sheet, fixed);
          if (area === null) return null;
          out.push(area);
          continue;
        }
      } else {
        const other = take(SHEET);
        const own = other ? this.sheets.get((other[1]?.replaceAll("''", "'") ?? other[2]!).toLowerCase()) : sheet;
        if (own === undefined) return null;
        const begins = at;
        const m = take(REFERENCE);
        if (m) {
          const [, a, b, c, d, left, right, top, bottom] = m;
          const area = between(own, [a ?? left, b ?? top], [c ?? a ?? right, d ?? b ?? bottom])!;
          if (area.right <= COLUMNS && area.bottom <= ROWS) {
            if (fixed && (!other || m.slice(1).some((part) => part !== undefined && !part.startsWith("$"))))
              return null;
            out.push(area);
            continue;
          }
          // Past the last column or row it is no cell, and may be a name, as ZIP1 is.
          at = begins;
        }
        if (other && !take(ERROR)) return null;
        if (other) continue;
      }
      const word = take(WORD);
      if (word) {
        // Which of its meanings another name takes such a one by isn't told.
        if (fixed && this.twice.has(word[0].toLowerCase())) return null;
        const read = this.word(word[0], formula[at] === "(", sheet);
        if (read === null) return null;
        out.push(...read);
      } else if (!take(NUMBER) && !take(SIGN) && !(this.isOds && take(OPEN_SIGN))) return null;
    }
    return out;
  }

  private word(word: string, isCalled: boolean, sheet: string): readonly Area[] | null {
    const key = [this.nameKey(word, sheet), this.nameKey(word, null)].find((one) => this.names.has(one));
    if (key !== undefined) return this.nameOf(key, sheet);
    if (!isCalled) return /^(?:TRUE|FALSE|_xlpm\..*)$/i.test(word) ? [] : null;
    const called = word.replace(/^(?:(?:_xlfn\.|_xlws\.)+|COM\.MICROSOFT\.)/i, "").toUpperCase();
    return FOLLOWED.has(called) && (!this.hasMacros || PLAIN.test(called)) ? [] : null;
  }

  private nameOf(key: string, sheet: string): readonly Area[] | null {
    const known = this.named.get(key);
    if (known !== undefined) return known;
    // One that comes back to itself is followed by nobody.
    this.named.set(key, null);
    const says = this.names.get(key) ?? null;
    // Where in a range one begins that is reckoned isn't seen by the formula that names it.
    if (says === null || STEPPING.test(says)) return null;
    let read: readonly Area[] | null;
    if (this.isOds && !OPEN_FORMULA.test(says)) {
      const area = this.pointed(says, sheet, true);
      read = area && [area];
    } else read = widened(says, this.read(says.replace(OPEN_FORMULA, ""), sheet, true));
    this.named.set(key, read);
    return read;
  }

  private pointed(says: string, sheet: string, fixed: boolean): Area | null {
    const m = POINTED.exec(says);
    if (!m) return null;
    const named = (quoted?: string, plain?: string): string | undefined => {
      const name = quoted?.replaceAll("''", "'") ?? plain;
      return name === undefined ? undefined : (this.sheets.get(name.toLowerCase()) ?? "");
    };
    const first = named(m[1], m[2]);
    const second = named(m[5], m[6]);
    const own = first ?? (fixed ? "" : sheet);
    if (own === "" || (second !== undefined && second !== own)) return null;
    const parts = [m[3], m[4], m[7], m[8]];
    if (fixed && parts.some((part) => part !== undefined && !part.startsWith("$"))) return null;
    const [a, b, c, d] = parts;
    const isOne = !says.replace(/'(?:[^']|'')*'/g, "").includes(":");
    return isOne && (a === undefined || b === undefined) ? null : between(own, [a, b], isOne ? [a, b] : [c, d]);
  }
}

// ---- which reach a covered cell ----

/** The cells whose kept results could tell of a covered one. */
export interface Reached {
  has(sheet: string, row: number, column: number): boolean;
  /** Where they stand, those beneath each other as one. */
  readonly areas: readonly Area[];
}

/** The most that is compared before every formula is taken to reach. */
const COMPARED_MOST = 100_000_000;

const CELL = /^([A-Z]+)(\d+)$/;
function areaOf(sheet: string, cell: string): Area {
  const m = CELL.exec(cell)!;
  const [column, row] = [columnOf(m[1]!), Number(m[2])];
  return { sheet, left: column, right: column, top: row, bottom: row };
}

/** The cells of `book` whose results come, by whatever way, from a cell in `covered`; or from one of `untold`, whose own
 *  results are given by no formula that is written out. */
export function reachedFrom(
  book: WorkbookRead,
  references: References,
  covered: readonly Area[],
  untold: readonly Area[],
): Reached {
  const cells = new Map<string, Area>();
  const { formulas } = book;
  // Those with nothing kept have nothing to tell.
  const undetermined = new Set(book.undetermined.map((c) => keyOf(c.sheet, `${lettersOf(c.column)}${c.row}`)));
  const queue: Area[] = [...covered, ...untold];
  const isReached = new Uint8Array(formulas.length);
  const reach = (i: number): void => {
    if (isReached[i]) return;
    isReached[i] = 1;
    const { sheet, cell, cached } = formulas[i]!;
    const [area, key] = [areaOf(sheet, cell), keyOf(sheet, cell)];
    queue.push(area);
    // An OpenDocument sheet's reader doesn't tell words that are none from nothing kept.
    if (cached !== null || undetermined.has(key) || book.format === "ods") cells.set(key, area);
  };
  if (untold.length > 0)
    for (const { sheet, cell } of [...book.constants, ...formulas]) {
      const area = areaOf(sheet, cell);
      if (untold.some((one) => one.sheet === sheet && meets(one, area))) cells.set(keyOf(sheet, cell), area);
    }

  // By sheet, what is read of it: single cells by their address, and larger areas each once.
  type Read = { readonly area: Area; readonly by: number[] };
  const reads = new Map<string, { readonly single: Map<string, Read>; readonly large: Map<string, Read> }>();
  let last: { formula: string; sheet: string; areas: readonly Area[] | null } = { formula: "", sheet: "", areas: [] };
  for (const [i, { formula, sheet }] of formulas.entries()) {
    // The cells of an array have one formula, one after another.
    if (last.formula !== formula || last.sheet !== sheet)
      last = { formula, sheet, areas: references.in(formula, sheet) };
    if (last.areas === null) reach(i);
    for (const area of last.areas ?? []) {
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
      read.by.forEach(reach);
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
  if (compared > COMPARED_MOST) formulas.forEach((_, i) => reach(i));
  return { has: (sheet, row, column) => cells.has(keyOf(sheet, `${lettersOf(column)}${row}`)), areas: joined(cells) };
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
