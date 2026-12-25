// The rows of a text that is no JSON and no markup: fields that a character parts, fields in columns of a fixed width,
// records of a name and a value to a line, or a row to each line.

import type { RowOver, SourceRow } from "../contract.ts";
import { HEADER_WITHIN, ROW_CHARS_MAX } from "./limits.ts";
import { type Field, held, rowOf, rowUnder } from "./values.ts";
import { type Plan, rowOver, type Walk } from "./walk.ts";

// ---- lines ----

/** Cuts a text into its lines, whichever way they are ended. A line longer than a row may be is told by its size and
 *  not held. */
class Lines {
  readonly #line: (line: string | null, size: number) => void;
  #held = "";
  #size = 0;
  #afterReturn = false;

  constructor(line: (line: string | null, size: number) => void) {
    this.#line = line;
  }

  push(slice: string): void {
    let from = this.#afterReturn && slice.startsWith("\n") ? 1 : 0;
    this.#afterReturn = slice.endsWith("\r");
    const ends = /\r\n|\n|\r/g;
    ends.lastIndex = from;
    for (let end = ends.exec(slice); end !== null; end = ends.exec(slice)) {
      this.#hold(slice.slice(from, end.index));
      this.#give();
      from = ends.lastIndex;
    }
    this.#hold(slice.slice(from));
  }

  end(): void {
    if (this.#size > 0) this.#give();
  }

  #hold(part: string): void {
    this.#size += part.length;
    if (this.#size <= ROW_CHARS_MAX) this.#held += part;
  }

  #give(): void {
    this.#line(this.#size > ROW_CHARS_MAX ? null : this.#held, this.#size);
    this.#held = "";
    this.#size = 0;
  }
}

/** A walk that takes the text a line at a time, those left out that hold nothing. */
abstract class LineRows implements Walk {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #lines = new Lines((line, size) => {
    if (line === null) this.out.push(rowOver(size));
    else this.line(line);
  });

  protected abstract line(line: string): void;

  push(slice: string): void {
    this.#lines.push(slice);
  }

  end(): void {
    this.#lines.end();
  }
}

class BareLines extends LineRows {
  protected line(line: string): void {
    const words = line.trim();
    if (words !== "") this.out.push({ key: words, fields: [{ field: "", value: words }] });
  }
}

// ---- parted ----

const PARTING = [",", "\t", ";", "|"] as const;
type Parting = (typeof PARTING)[number];

/** Cuts a text into records of cells. A quote opens a cell only at its start, and within one a quote written twice is
 *  one quote. A record longer than a row may be is told by its size and not held; one that holds nothing is left
 *  out. */
class Records {
  readonly #parting: Parting;
  readonly #quotes: boolean;
  readonly #record: (cells: readonly string[] | null, size: number) => void;
  #cells: string[] = [];
  #cell = "";
  #size = 0;
  #within: "start" | "bare" | "quoted" | "after_quote" = "start";
  #afterReturn = false;

  constructor(parting: Parting, quotes: boolean, record: (cells: readonly string[] | null, size: number) => void) {
    this.#parting = parting;
    this.#quotes = quotes;
    this.#record = record;
  }

  /** Whether the text so far ends within a quoted cell. */
  get isInQuotes(): boolean {
    return this.#within === "quoted";
  }

  push(slice: string): void {
    const parting = this.#parting.charCodeAt(0);
    let i = 0;
    while (i < slice.length) {
      const code = slice.charCodeAt(i);
      if (this.#afterReturn) {
        this.#afterReturn = false;
        if (code === 10) {
          i++;
          continue;
        }
      }
      if (this.#within === "quoted") {
        const end = slice.indexOf('"', i);
        this.#hold(slice, i, end < 0 ? slice.length : end);
        if (end < 0) return;
        this.#size++;
        this.#within = "after_quote";
        i = end + 1;
      } else if (code === 34 && this.#within === "after_quote") {
        this.#hold(slice, i, i + 1);
        this.#within = "quoted";
        i++;
      } else if (code === 34 && this.#within === "start" && this.#quotes) {
        this.#size++;
        this.#within = "quoted";
        i++;
      } else if (code === parting) {
        this.#size++;
        this.#endCell();
        i++;
      } else if (code === 10 || code === 13) {
        this.#endRecord();
        this.#afterReturn = code === 13;
        i++;
      } else {
        const start = i;
        for (i++; i < slice.length; i++) {
          const next = slice.charCodeAt(i);
          if (next === parting || next === 10 || next === 13) break;
        }
        this.#hold(slice, start, i);
        this.#within = "bare";
      }
    }
  }

  end(): void {
    if (this.#size > 0) this.#endRecord();
  }

  #hold(slice: string, from: number, to: number): void {
    this.#size += to - from;
    if (this.#size <= ROW_CHARS_MAX) this.#cell += slice.slice(from, to);
  }

  #endCell(): void {
    if (this.#size <= ROW_CHARS_MAX) this.#cells.push(this.#parting === "|" ? this.#cell.trim() : this.#cell);
    this.#cell = "";
    this.#within = "start";
  }

  #endRecord(): void {
    this.#endCell();
    const size = this.#size;
    const cells = this.#cells;
    this.#cells = [];
    this.#size = 0;
    if (size > ROW_CHARS_MAX) this.#record(null, size);
    else if (cells.some((cell) => cell.trim() !== "")) this.#record(cells, size);
  }
}

/** How a parted text is read: by which character, which of its records names the columns, and whether its quotes hold
 *  a cell together. */
type Parted = { readonly parting: Parting; readonly header: number; readonly quotes: boolean };

class PartedRows implements Walk {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #records: Records;
  #met = 0;
  #names: readonly string[] = [];

  constructor({ parting, header, quotes }: Parted, key: string | null) {
    this.#records = new Records(parting, quotes, (cells, size) => {
      const at = this.#met++;
      if (at < header) return;
      if (cells === null) this.out.push(rowOver(size));
      else if (at === header) this.#names = namesOf(cells, key);
      else this.out.push(rowUnder(this.#names, cells.map(held), key));
    });
  }

  push(slice: string): void {
    this.#records.push(slice);
  }

  end(): void {
    this.#records.end();
  }
}

/** The columns' names as they are written; but the key's is found with spaces about it too. */
function namesOf(cells: readonly string[], key: string | null): readonly string[] {
  if (key === null || cells.includes(key)) return cells;
  const at = cells.findIndex((cell) => cell.trim() === key);
  return cells.map((cell, one) => (one === at ? key : cell));
}

/** The share of a text's records that have as many cells as one another, for a character to part them. */
const EVEN_SHARE = 0.9;
/** The fewest records that show it, and the fewest cells where there are only two records. */
const EVEN_RECORDS = 3;
const EVEN_CELLS_OF_TWO = 3;

/** Tells from a text's beginning which character parts its fields, and which record names them: the one that has the
 *  key, and else the first of the usual length. `null` where none does. */
function partingOf(head: string, isWhole: boolean, key: string | null): Omit<Parted, "quotes"> | null {
  let best: (Omit<Parted, "quotes"> & { readonly cells: number; readonly keyed: boolean }) | null = null;
  for (const parting of PARTING) {
    const records: (readonly string[])[] = [];
    const reader = new Records(parting, true, (cells) => {
      if (cells !== null) records.push(cells);
    });
    reader.push(head);
    // The last record of a beginning may be cut.
    if (isWhole) reader.end();
    const often = new Map<number, number>();
    for (const { length } of records) often.set(length, (often.get(length) ?? 0) + 1);
    const [cells = 0, times = 0] = [...often].sort((a, b) => b[1] - a[1] || b[0] - a[0])[0] ?? [];
    const named =
      key === null ? -1 : records.slice(0, HEADER_WITHIN).findIndex((one) => one.some((cell) => cell.trim() === key));
    const width = records[named]?.length ?? 0;
    // A column by itself is one where every line is one cell, and the first is the key.
    const isKeyed = width > 1 || (width === 1 && named === 0 && times === records.length);
    const isEven =
      cells > 1 &&
      times >= records.length * EVEN_SHARE &&
      (records.length >= EVEN_RECORDS || (records.length === 2 && cells >= EVEN_CELLS_OF_TWO));
    if (!isKeyed && !isEven) continue;
    const one = {
      parting,
      header: isKeyed ? named : records.findIndex(({ length }) => length === cells),
      cells: isKeyed ? width : cells,
      keyed: isKeyed,
    };
    if (best === null || (one.keyed === best.keyed ? one.cells > best.cells : one.keyed)) best = one;
  }
  return best;
}

// ---- columns of a fixed width ----

/** The longest line that columns are looked for in. */
const WIDTH_MAX = 4096;
/** The fewest lines that show a column. */
const COLUMN_LINES = 3;

/** Whether a line only rules off the header from the rows. */
const isRule = (line: string): boolean => /^[\s=+-]*(?:--|==)[\s=+-]*$/.test(line);

/** Finds the columns of a text: what stands between two spaces or more that every line has at the same places. */
class Columns {
  readonly #filled = new Uint8Array(WIDTH_MAX);
  #lines = 0;
  #header: string | null = null;
  #rule: string | null = null;
  #may = true;

  line(line: string): void {
    if (!this.#may || line.trim() === "") return;
    if (line.length > WIDTH_MAX || line.includes("\t")) {
      this.#may = false;
      return;
    }
    if (isRule(line)) {
      if (this.#lines === 1) this.#rule ??= line;
      return;
    }
    this.#lines++;
    this.#header ??= line;
    for (let at = 0; at < line.length; at++) if (line.charCodeAt(at) !== 32) this.#filled[at] = 1;
    if (this.#rule === null && this.#lines % 256 === 0 && this.#starts().length < 2) this.#may = false;
  }

  /** Where each column begins, `null` where the text has none. */
  found(key: string | null): readonly number[] | null {
    if (!this.#may || this.#header === null) return null;
    const starts = this.#starts();
    if (starts.length < 2) return null;
    const isKeyed = key !== null && cutAt(this.#header, starts).includes(key);
    return this.#lines >= COLUMN_LINES || isKeyed ? starts : null;
  }

  #starts(): readonly number[] {
    if (this.#rule !== null) {
      const ruled = [...this.#rule.matchAll(/[-=]+/g)].map(({ index }) => index);
      if (ruled.length > 1) return ruled;
    }
    const starts: number[] = [];
    let blank = 2;
    for (let at = 0; at < WIDTH_MAX; at++) {
      if (this.#filled[at] === 0) blank++;
      else {
        if (blank > 1) starts.push(at);
        blank = 0;
      }
    }
    return starts;
  }
}

/** A line's cells, each from where its column begins to where the next does; the first takes what stands before it. */
const cutAt = (line: string, starts: readonly number[]): readonly string[] =>
  starts.map((start, at) => line.slice(at === 0 ? 0 : start, starts[at + 1]).trim());

class ColumnRows extends LineRows {
  readonly #starts: readonly number[];
  readonly #key: string | null;
  #names: readonly string[] | null = null;

  constructor(starts: readonly number[], key: string | null) {
    super();
    this.#starts = starts;
    this.#key = key;
  }

  protected line(line: string): void {
    if (line.trim() === "" || isRule(line)) return;
    const cells = cutAt(line, this.#starts);
    if (this.#names === null) this.#names = cells;
    else this.out.push(rowUnder(this.#names, cells.map(held), this.#key));
  }
}

// ---- records of a name and a value to a line ----

const NAMED = {
  ":": /^(\p{L}[^:\t]{0,59}?)\s*:(?!\/\/)\s*(.*)$/u,
  "=": /^(\p{L}[^=\t]{0,59}?)\s*=\s*(.*)$/u,
} as const;
type Naming = keyof typeof NAMED;

/** How records are read: what stands between a name and its value, and whether an empty line ends a record, or only the
 *  name it began with does as it comes again. */
type Named = { readonly by: Naming; readonly byEmptyLine: boolean };

/** Finds whether every line of a text is a name and its value, or goes on with the value before. */
class NamedLines {
  readonly #by: Naming;
  #may = true;
  #lines = 0;
  #first: string | null = null;
  #afterEmpty = false;
  #byEmptyLine = false;

  constructor(by: Naming) {
    this.#by = by;
  }

  line(line: string): void {
    if (!this.#may) return;
    if (line.trim() === "") {
      this.#afterEmpty = true;
      return;
    }
    const name = NAMED[this.#by].exec(line)?.[1];
    if (name === undefined) {
      this.#may = this.#lines > 0 && /^\s/.test(line) && !this.#afterEmpty;
      return;
    }
    if (this.#afterEmpty && name === this.#first) this.#byEmptyLine = true;
    this.#afterEmpty = false;
    this.#first ??= name;
    this.#lines++;
  }

  fails(): void {
    this.#may = false;
  }

  found(): Named | null {
    return this.#may && this.#lines > 1 ? { by: this.#by, byEmptyLine: this.#byEmptyLine } : null;
  }
}

class NamedRows extends LineRows {
  readonly #how: Named;
  readonly #key: string | null;
  #fields: { field: string; value: string }[] = [];
  #size = 0;

  constructor(how: Named, key: string | null) {
    super();
    this.#how = how;
    this.#key = key;
  }

  protected line(line: string): void {
    if (line.trim() === "") {
      if (this.#how.byEmptyLine) this.#give();
      return;
    }
    const [, field, value = ""] = NAMED[this.#how.by].exec(line) ?? [];
    if (field !== undefined && !this.#how.byEmptyLine && field === this.#fields[0]?.field) this.#give();
    this.#size += line.length + 1;
    if (this.#size > ROW_CHARS_MAX) return;
    const last = this.#fields.at(-1);
    if (field !== undefined) this.#fields.push({ field, value: value.trim() });
    else if (last !== undefined) last.value = `${last.value} ${line.trim()}`.trim();
  }

  override end(): void {
    super.end();
    this.#give();
  }

  #give(): void {
    const fields: Field[] = this.#fields.map(({ field, value }) => ({ field, value: held(value) }));
    const size = this.#size;
    this.#fields = [];
    this.#size = 0;
    if (size > ROW_CHARS_MAX) this.out.push(rowOver(size));
    else if (fields.length > 0) this.out.push(rowOf(fields, this.#key));
  }
}

// ---- which of them a text is ----

/** How much of a text's beginning tells what parts its fields. */
const HEAD_CHARS = 262_144;

/** The first reading of a text that is no JSON and no markup. */
export class PlainProbe {
  readonly #key: string | null;
  readonly #lines = new Lines((line) => this.#line(line));
  readonly #columns = new Columns();
  readonly #named = [new NamedLines(":"), new NamedLines("=")];
  #head: string | null = "";
  #parted: Omit<Parted, "quotes"> | null = null;
  #records: Records | null = null;
  #isEmpty = true;

  constructor(key: string | null) {
    this.#key = key;
  }

  push(slice: string): void {
    this.#lines.push(slice);
    if (this.#head === null) this.#records?.push(slice);
    else {
      this.#head += slice;
      if (this.#head.length >= HEAD_CHARS) this.#decide(this.#head, false);
    }
  }

  end(): void {
    this.#lines.end();
    if (this.#head !== null) this.#decide(this.#head, true);
  }

  #decide(head: string, isWhole: boolean): void {
    this.#head = null;
    this.#parted = partingOf(head, isWhole, this.#key);
    if (this.#parted === null) return;
    this.#records = new Records(this.#parted.parting, true, () => undefined);
    this.#records.push(head);
  }

  #line(line: string | null): void {
    if (line === null) {
      this.#isEmpty = false;
      for (const named of this.#named) named.fails();
      return;
    }
    if (this.#isEmpty) this.#isEmpty = line.trim() === "";
    this.#columns.line(line);
    for (const named of this.#named) named.line(line);
  }

  /** How the text is read, or `null` where it holds nothing. */
  chosen(): Plan | null {
    if (this.#isEmpty) return null;
    const key = this.#key;
    const named = this.#named.map((one) => one.found()).find((one) => one !== null) ?? null;
    if (named !== null) return { form: "records", walk: () => new NamedRows(named, key) };
    if (this.#parted !== null) {
      // Where a quote is never closed, the text's quotes hold nothing together.
      const parted: Parted = { ...this.#parted, quotes: this.#records?.isInQuotes !== true };
      return { form: "parted", walk: () => new PartedRows(parted, key) };
    }
    const starts = this.#columns.found(key);
    if (starts !== null) return { form: "columns", walk: () => new ColumnRows(starts, key) };
    return { form: "lines", walk: () => new BareLines() };
  }
}
