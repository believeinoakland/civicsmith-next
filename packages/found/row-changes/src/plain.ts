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

const QUOTE = 34;
const isLineEnd = (code: number): boolean => code === 10 || code === 13;

/** Cuts a text into records of cells. A record longer than a row may be is told by its size and not held; one that holds
 *  nothing is left out.
 *
 *  A quote that begins a cell opens a quotation, which holds the cell together, and within which a quote written twice
 *  is one quote. A quote closes it where nothing but blanks stands between it and the cell's end. Any other is one that
 *  the source left as it is, and the quotation goes on; but where it stands at the beginning of a cell, or a line has
 *  ended between, or the text ends with no quote that closes, the first quote was a stray one: it is read as it stands,
 *  and the text is read on from there. So a stray quote takes no row with it, and changes how no other reads.
 *
 *  A text that has passed by is held for that as long as a row may be. A stray quote that shows as one only later is told
 *  of by `far`, for the next reading to know of. */
class Records {
  readonly #parting: Parting;
  readonly #strays: ReadonlySet<number>;
  readonly #record: (cells: readonly string[] | null, size: number) => void;
  readonly #far: (at: number) => void;
  /** Where the next slice begins in the text. */
  #base = 0;
  #cells: string[] = [];
  #cell = "";
  #size = 0;
  #within: "start" | "bare" | "quoted" | "after_quote" = "start";
  #afterReturn = false;
  // The quotation being read: where it opened, the record's size there, and its text as far as earlier slices held it.
  #opened = 0;
  #sizeThere = 0;
  #raw: string | null = "";
  /** Whether a quote stood in it that closed nothing, and whether a line has ended in it. */
  #hasInner = false;
  #hasLines = false;
  /** Where the line being read began. */
  #lineFrom = 0;
  /** How many quotes stand together where it was read to, whether they stand at the beginning of a cell, if the first
   *  quote is a stray one, and the blanks after them. */
  #quotes = 0;
  #atCell = false;
  #blanks = "";

  constructor(
    parting: Parting,
    strays: ReadonlySet<number>,
    record: (cells: readonly string[] | null, size: number) => void,
    far: (at: number) => void = () => undefined,
  ) {
    this.#parting = parting;
    this.#strays = strays;
    this.#record = record;
    this.#far = far;
  }

  /** Whether the text so far ends within a quotation. */
  get isInQuotes(): boolean {
    return this.#within === "quoted" || this.#within === "after_quote";
  }

  push(slice: string): void {
    const base = this.#base;
    this.#base += slice.length;
    this.#read(slice, base, 0);
  }

  end(): void {
    if (this.#within === "after_quote") this.#endQuotation();
    // Each turn reads one quote more as it stands.
    while (this.isInQuotes) {
      if (this.#base - this.#opened > ROW_CHARS_MAX) this.#far(this.#opened);
      if (this.#raw === null) break;
      const raw = this.#raw;
      this.#readAsItStands();
      this.#read(raw, this.#opened, 1);
      if (this.#within === "after_quote") this.#endQuotation();
    }
    if (this.#size > 0) this.#endRecord();
  }

  #read(slice: string, sliceBase: number, from: number): void {
    const parting = this.#parting.charCodeAt(0);
    let text = slice;
    let base = sliceBase;
    let i = from;
    while (i < text.length) {
      const code = text.charCodeAt(i);
      if (this.#afterReturn) {
        this.#afterReturn = false;
        if (code === 10) {
          i++;
          continue;
        }
      }
      if (this.isInQuotes) {
        const next = this.#within === "quoted" ? this.#quoted(text, base, i) : this.#afterQuote(text, i);
        if (next >= 0) {
          i = next;
          continue;
        }
        [text, base, i] = this.#fromStray(text, base, -next - 1);
      } else if (code === QUOTE && this.#within === "start" && !this.#strays.has(base + i)) {
        this.#open(base + i);
        i++;
      } else if (code === parting) {
        this.#size++;
        this.#endCell();
        i++;
      } else if (isLineEnd(code)) {
        this.#endRecord();
        this.#afterReturn = code === 13;
        i++;
      } else {
        const start = i;
        for (i++; i < text.length; i++) {
          const next = text.charCodeAt(i);
          if (next === parting || isLineEnd(next)) break;
        }
        this.#hold(text.slice(start, i));
        this.#within = "bare";
      }
    }
    if (!this.isInQuotes || base + text.length <= this.#opened) return;
    if (this.#opened >= base) this.#raw = text.slice(this.#opened - base);
    else if (this.#raw !== null) this.#raw += text;
    if (this.#raw !== null && this.#raw.length > ROW_CHARS_MAX) this.#raw = null;
  }

  #open(at: number): void {
    this.#opened = at;
    this.#sizeThere = this.#size;
    this.#lineFrom = at - this.#size;
    this.#raw = "";
    this.#size++;
    this.#within = "quoted";
    this.#hasInner = false;
    this.#hasLines = false;
    this.#quotes = 1;
    this.#atCell = false;
    this.#blanks = "";
  }

  /** Reads on within a quotation to its next quote. Answers the place after it; or `-place - 1` where the quotation shows
   *  at that place to be none. */
  #quoted(text: string, base: number, from: number): number {
    const quote = text.indexOf('"', from);
    const end = quote < 0 ? text.length : quote;
    if (end > from) {
      const part = text.slice(from, end);
      const line = part.search(/[\n\r]/);
      if (line >= 0) {
        this.#quotes = 0;
        if (this.#hasInner) return -(from + line) - 1;
        this.#hasLines = true;
        this.#lineFrom = base + from + Math.max(part.lastIndexOf("\n"), part.lastIndexOf("\r")) + 1;
      }
      this.#hold(part);
      this.#quotes = 0;
      const last = part.charCodeAt(part.length - 1);
      this.#atCell = isLineEnd(last) || last === this.#parting.charCodeAt(0);
    }
    if (quote < 0) return end;
    if (this.#hasInner && this.#quotes === 0 && this.#atCell) return -quote - 1;
    this.#quotes++;
    this.#size++;
    this.#within = "after_quote";
    this.#blanks = "";
    return quote + 1;
  }

  /** Reads what follows a quote within a quotation, and answers as `#quoted` does. */
  #afterQuote(text: string, at: number): number {
    const one = text.charAt(at);
    if (one === '"' && this.#blanks === "") {
      this.#hold(one);
      this.#quotes++;
      this.#within = "quoted";
      return at + 1;
    }
    if (one === " " || (one === "\t" && this.#parting !== "\t")) {
      this.#blanks += one;
      return at + 1;
    }
    if (one === this.#parting || isLineEnd(one.charCodeAt(0))) {
      this.#endQuotation();
      return at;
    }
    if (this.#atCell || this.#hasLines) return -at - 1;
    this.#hasInner = true;
    if (this.#size <= ROW_CHARS_MAX) this.#cell += '"';
    this.#hold(this.#blanks);
    this.#within = "quoted";
    this.#quotes = 0;
    this.#atCell = false;
    return at;
  }

  #endQuotation(): void {
    this.#hold(this.#blanks);
    this.#within = "bare";
  }

  #readAsItStands(): void {
    this.#cell = '"';
    this.#size = this.#sizeThere + 1;
    this.#within = "bare";
  }

  /** Goes back to the quote that opened the quotation, since at this place it shows to be none. Where its text is no
   *  longer held, goes on from the place, as what stands there reads without the quotation. */
  #fromStray(text: string, base: number, at: number): [text: string, base: number, at: number] {
    if (base + at - this.#opened > ROW_CHARS_MAX) this.#far(this.#opened);
    const opened = this.#opened;
    if (opened >= base || this.#raw !== null) {
      this.#readAsItStands();
      return opened >= base ? [text, base, opened - base + 1] : [`${this.#raw}${text}`, opened, 1];
    }
    const isAfterQuotes = this.#within === "after_quote";
    const quotes = isAfterQuotes && this.#atCell ? `${'"'.repeat(this.#quotes)}${this.#blanks}` : "";
    const from = base + at - quotes.length;
    this.#cells = [];
    this.#cell = "";
    this.#size = from - this.#lineFrom;
    this.#within = this.#atCell && (isAfterQuotes || text.charAt(at) === '"') ? "start" : "bare";
    return [quotes + text.slice(at), from, 0];
  }

  #hold(part: string): void {
    this.#size += part.length;
    if (this.#size <= ROW_CHARS_MAX) this.#cell += part;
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

/** How a parted text is read: by which character, which of its records names the columns, and where a stray quote stands
 *  that shows as one only further on than a row may be long. */
type Parted = { readonly parting: Parting; readonly header: number; readonly strays: ReadonlySet<number> };

class PartedRows implements Walk {
  readonly out: (SourceRow | RowOver)[] = [];
  readonly #records: Records;
  #met = 0;
  #names: readonly string[] = [];

  constructor({ parting, header, strays }: Parted, key: string | null) {
    this.#records = new Records(parting, strays, (cells, size) => {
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

const NO_STRAYS: ReadonlySet<number> = new Set();

/** The share of a text's records that have as many cells as one another, for a character to part them. */
const EVEN_SHARE = 0.9;
/** The fewest records that show it, and the fewest cells where there are only two records. */
const EVEN_RECORDS = 3;
const EVEN_CELLS_OF_TWO = 3;

/** What a text's beginning tells: which character parts its fields, and which record names them, the one that has the key,
 *  and else the first of the usual length; `null` where none does, and `"unsure"` where the beginning ends within a
 *  quotation that may be why. */
type Told = Omit<Parted, "strays"> | null | "unsure";

/** How a text's beginning ends: with the text; within it; or within it, and no longer one is to be had. */
type Ends = "whole" | "cut" | "cut_last";

function partingOf(head: string, ends: Ends, key: string | null): Told {
  let best: (Omit<Parted, "strays"> & { readonly cells: number; readonly keyed: boolean }) | null = null;
  let isUnsure = false;
  for (const parting of PARTING) {
    const records: (readonly string[])[] = [];
    const reader = new Records(parting, NO_STRAYS, (cells) => {
      if (cells !== null) records.push(cells);
    });
    reader.push(head);
    if (reader.isInQuotes) isUnsure = true;
    // The last record of a beginning may be cut.
    if (ends !== "cut") reader.end();
    if (ends === "cut_last") records.pop();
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
  return best ?? (isUnsure && ends === "cut" ? "unsure" : null);
}

// ---- columns of a fixed width ----

/** The longest line that columns are looked for in. */
const WIDTH_MAX = 4096;
/** The fewest lines that show a column. */
const COLUMN_LINES = 3;

/** Whether a line only rules off the header from the rows. */
const isRule = (line: string): boolean => /--|==/.test(line) && /^[\s=+-]*$/.test(line);

/** Which places of a line some line fills. */
type Filled = Uint8Array;

function fill(filled: Filled, line: string): void {
  for (let at = 0; at < line.length; at++) if (line.charCodeAt(at) !== 32) filled[at] = 1;
}

/** Where each column begins: after two spaces or more that every line has at the same places. */
function startsOf(filled: Filled): readonly number[] {
  const starts: number[] = [];
  let blank = 2;
  for (let at = 0; at < WIDTH_MAX; at++) {
    if (filled[at] === 0) blank++;
    else {
      if (blank > 1) starts.push(at);
      blank = 0;
    }
  }
  return starts;
}

/** How a text in columns is read: where each begins, and which of its lines names them. */
type InColumns = { readonly starts: readonly number[]; readonly header: number };

/** Finds the columns of a text, below any lines that stand above the one that names them. */
class Columns {
  /** The first lines, and the places that those after them fill. */
  readonly #head: string[] = [];
  readonly #filled: Filled = new Uint8Array(WIDTH_MAX);
  #lines = 0;
  /** What a line that rules off a header says, by a stroke for each column. */
  #ruled: InColumns | null = null;
  #may = true;

  line(line: string): void {
    if (!this.#may || line.trim() === "") return;
    if (line.length > WIDTH_MAX || line.includes("\t")) {
      this.#may = false;
      return;
    }
    if (isRule(line)) {
      const starts = [...line.matchAll(/[-=]+/g)].map(({ index }) => index);
      if (starts.length > 1 && this.#lines > 0 && this.#lines <= HEADER_WITHIN)
        this.#ruled ??= { starts, header: this.#lines - 1 };
      return;
    }
    this.#lines++;
    if (this.#head.length < HEADER_WITHIN) this.#head.push(line);
    else fill(this.#filled, line);
    if (this.#ruled === null && this.#lines % 256 === 0 && startsOf(this.#filled).length < 2) this.#may = false;
  }

  /** The line that names the columns is the one above a rule; else the first that has the key; else the first, but where
   *  those below a title, which is a line with nothing parted in it, stand in more columns without it. `null` where the
   *  text has none. */
  found(key: string | null): InColumns | null {
    if (!this.#may) return null;
    const below: InColumns[] = [];
    const filled = this.#filled.slice();
    for (let header = this.#head.length - 1; header >= 0; header--) {
      fill(filled, this.#head[header] as string);
      below.unshift({ starts: startsOf(filled), header });
    }
    const hasKey = (one: InColumns): boolean =>
      key !== null && one.starts.length > 1 && cutAt(this.#head[one.header] as string, one.starts).includes(key);
    const untitled = below[this.#head.findIndex((line) => /\s{2}/.test(line.trim()))];
    const [first] = below;
    const better = (untitled?.starts.length ?? 0) > (first?.starts.length ?? 0) ? untitled : first;
    const found = this.#ruled ?? below.find(hasKey) ?? better;
    if (found === undefined || found.starts.length < 2) return null;
    return this.#lines - found.header >= COLUMN_LINES || hasKey(found) ? found : null;
  }
}

/** A line's cells, each from where its column begins to where the next does; the first takes what stands before it. */
const cutAt = (line: string, starts: readonly number[]): readonly string[] =>
  starts.map((start, at) => line.slice(at === 0 ? 0 : start, starts[at + 1]).trim());

class ColumnRows extends LineRows {
  readonly #how: InColumns;
  readonly #key: string | null;
  #met = 0;
  #names: readonly string[] = [];

  constructor(how: InColumns, key: string | null) {
    super();
    this.#how = how;
    this.#key = key;
  }

  protected line(line: string): void {
    if (line.trim() === "" || isRule(line)) return;
    const at = this.#met++;
    if (at < this.#how.header) return;
    const cells = cutAt(line, this.#how.starts);
    if (at === this.#how.header) this.#names = cells;
    else this.out.push(rowUnder(this.#names, cells.map(held), this.#key));
  }
}

// ---- records of a name and a value to a line ----

const NAMED = {
  ":": /^(\p{L}[^:\t]{0,59}?)\s*:(?!\/\/)\s*(.*)$/su,
  "=": /^(\p{L}[^=\t]{0,59}?)\s*=\s*(.*)$/su,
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
  #fields: { readonly field: string; readonly words: string[] }[] = [];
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
    if (field !== undefined) this.#fields.push({ field, words: [value.trim()] });
    else last?.words.push(line.trim());
  }

  override end(): void {
    super.end();
    this.#give();
  }

  #give(): void {
    const fields: Field[] = this.#fields.map(({ field, words }) => ({ field, value: held(words.join(" ").trim()) }));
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
  /** How long a beginning is looked at, longer where a quotation runs past it. */
  #enough = HEAD_CHARS;
  #parted: Omit<Parted, "strays"> | null = null;
  readonly #strays = new Set<number>();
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
      if (this.#head.length < this.#enough) return;
      this.#enough *= 2;
      this.#decide(this.#head, this.#enough > ROW_CHARS_MAX ? "cut_last" : "cut");
    }
  }

  end(): void {
    this.#lines.end();
    if (this.#head !== null) this.#decide(this.#head, "whole");
    this.#records?.end();
  }

  #decide(head: string, ends: Ends): void {
    const told = partingOf(head, ends, this.#key);
    if (told === "unsure") return;
    this.#head = null;
    this.#parted = told;
    if (told === null) return;
    this.#records = new Records(
      told.parting,
      NO_STRAYS,
      () => undefined,
      (at) => this.#strays.add(at),
    );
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
    if (named !== null) return { form: "records", walk: () => new NamedRows(named, key), stand: null };
    if (this.#parted !== null) {
      const parted: Parted = { ...this.#parted, strays: this.#strays };
      return { form: "parted", walk: () => new PartedRows(parted, key), stand: null };
    }
    const columns = this.#columns.found(key);
    if (columns !== null) return { form: "columns", walk: () => new ColumnRows(columns, key), stand: null };
    return { form: "lines", walk: () => new BareLines(), stand: null };
  }
}
