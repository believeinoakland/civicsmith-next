// Where a record and a field of delimited text end. The text comes in slices cut anywhere, and all that is carried from
// one to the next is plain data.

import { RECORD_CHARS_MAX } from "./limits.ts";

/** One record: its fields as words; or its size, where that is more than a record may have; or, where it was said which
 *  records fit, that it is one line that doesn't. */
export type DelimitedRecord = { readonly line: number } & (
  | { readonly fields: readonly string[] }
  | { readonly over: number }
  | { readonly unfit: true }
);

/** Where the record that begins next stands, and all that is carried to there. */
export type DelimitedPlace = {
  readonly line: number;
  /** How many fields the record before had, `null` before the first. */
  readonly width: number | null;
  /** Whether a line feed that comes next belongs to the line end before. */
  readonly afterReturn: boolean;
};

type State = {
  /** The characters taken so far. Every place below is counted so too. */
  at: number;
  // The record being read.
  from: number;
  line: number;
  width: number | null;
  afterReturn: boolean;
  fields: string[];
  field: string;
  within: "start" | "bare" | "quoted" | "after_quote";
  /** Whether a quotation encloses one of its fields, and how many of its lines have ended. */
  isEnclosed: boolean;
  lines: number;
  /** Its text as far as earlier slices held it, kept only where records may not fit. */
  raw: string;
  // The quotation being read: where it opened, the lines ended before it, and its text as `raw`, `null` once it is
  // longer than a record may be.
  opened: number;
  linesBefore: number;
  quotation: string | null;
  /** Whether a quote stood in it that closed nothing, and whether a line has ended in it. */
  hasInner: boolean;
  hasLines: boolean;
  /** Where the last of its lines began, that line's text once `quotation` is no longer held, and whether what was read
   *  last is a return. */
  lineFrom: number;
  lastLine: string | null;
  endsInReturn: boolean;
  /** How many quotes stand together where it was read to, whether they stand at the beginning of a field if the first
   *  quote is a stray one, and the blanks after them. */
  quotes: number;
  atField: boolean;
  blanks: string;
};

const QUOTE = 34;
const isLineEnd = (code: number): boolean => code === 10 || code === 13;
const LINE_END = /[\n\r]/;

/** How many fields fit where the last one is this: so many, any number, or none. */
type Wanted = (last: string) => number | "any" | null;

/** How many characters are looked at together. */
const LOOKED_AT = 65_536;

/** What to read on: a text, where it begins, and the place in it. */
type Onward = readonly [text: string, base: number, at: number];

/** Cuts a text into records.
 *
 *  A quote that begins a field opens a quotation, which holds the field together, and within which a quote written twice
 *  is one quote. A quote closes it where nothing but blanks stands between it and the field's end. Any other is one that
 *  the source left as it is, and the quotation goes on; but where it stands at the beginning of a field, or a line has
 *  ended between, or the text ends with no quote that closes, the first quote was a stray one: it is read as it stands,
 *  and the text is read on from there. So a stray quote takes no record with it, and changes how no other reads.
 *
 *  A quotation is held for that as long as a record may be. One that is longer is a stray quote all the same where most
 *  of the lines after its own are records as wide as the one before; else the record is told as too long, with all that
 *  the quotation held. */
export class Delimited {
  readonly #mark: string;
  readonly #isQuoted: boolean;
  readonly #give: (record: DelimitedRecord) => void;
  readonly #wanted: Wanted | null;
  readonly #s: State;
  /** The quotations that enclose fields of the record being read: where each opened, and how many fields stood before. */
  #enclosed: { readonly opened: number; readonly before: number }[] = [];
  /** For each quotation of a record that didn't fit, how many fields must stand before it for one to fit that goes on
   *  with it, `null` where no number does; and up to where they stand. What follows a quotation reads alike whatever
   *  stood before it, so lines within that record are told by this and not read to its end again. */
  readonly #known = new Map<number, number | null>();
  #knownTo = 0;

  /** `wanted` says how many fields a record should have. One that has other than that is read once more as one line in
   *  which no quotation mark encloses anything, and what follows that line anew. */
  constructor(
    mark: string,
    isQuoted: boolean,
    from: State | DelimitedPlace | null,
    give: (record: DelimitedRecord) => void,
    wanted: Wanted | null = null,
  ) {
    this.#mark = mark;
    this.#isQuoted = isQuoted;
    this.#give = give;
    this.#wanted = wanted;
    this.#s = {
      at: 0,
      from: 0,
      line: 1,
      width: null,
      afterReturn: false,
      fields: [],
      field: "",
      within: "start",
      isEnclosed: false,
      lines: 0,
      raw: "",
      opened: 0,
      linesBefore: 0,
      quotation: "",
      hasInner: false,
      hasLines: false,
      lineFrom: 0,
      lastLine: null,
      endsInReturn: false,
      quotes: 0,
      atField: false,
      blanks: "",
      ...structured(from),
    };
  }

  /** All that is carried. */
  get state(): State {
    return this.#s;
  }

  /** Where the record that is being read began. */
  get begun(): { readonly at: number; readonly place: DelimitedPlace } {
    const { from, line, width, afterReturn } = this.#s;
    return { at: from, place: { line, width, afterReturn } };
  }

  push(slice: string): void {
    const base = this.#s.at;
    this.#s.at += slice.length;
    this.#read([slice, base, 0]);
  }

  /** Ends the text, and says whether it ended whole and not within a quotation. */
  end(): boolean {
    const s = this.#s;
    const isWhole = s.within !== "quoted";
    // Each turn reads one quote more as it stands, or one line of a record that didn't fit.
    for (;;) {
      if (s.within === "after_quote") this.#endQuotation();
      if (s.within === "quoted") {
        if (s.quotation === null) {
          this.#give({ line: s.line, over: s.at - s.from });
          return isWhole;
        }
        this.#read(this.#asItStands(s.quotation, s.opened));
        continue;
      }
      if (s.at <= s.from) return isWhole;
      const again = this.#endRecord("", s.at, 0);
      if (again === null) return isWhole;
      this.#read(again);
    }
  }

  #read(onward: Onward): void {
    const s = this.#s;
    const mark = this.#mark.charCodeAt(0);
    let [text, base, i] = onward;
    while (i < text.length) {
      const code = text.charCodeAt(i);
      if (s.afterReturn) {
        s.afterReturn = false;
        if (code === 10) {
          i++;
          s.from = base + i;
          continue;
        }
      }
      if (s.within === "quoted" || s.within === "after_quote") {
        if (s.quotation !== null && base + i - s.opened > RECORD_CHARS_MAX) {
          [text, base, i] = this.#tooLong(text, base, i);
          continue;
        }
        const next = s.within === "quoted" ? this.#quoted(text, base, i) : this.#afterQuote(text, base, i);
        if (next >= 0) i = next;
        else [text, base, i] = this.#fromStray(text, base, -next - 1);
      } else if (code === QUOTE && s.within === "start" && this.#isQuoted) {
        const before = this.#known.get(base + i);
        if (before !== undefined && before !== s.fields.length) [text, base, i] = this.#unfitWith(text, base, before);
        else {
          this.#open(base + i);
          i++;
        }
      } else if (code === mark) {
        this.#endField(base + i + 1);
        i++;
      } else if (isLineEnd(code)) {
        const again = this.#endRecord(text, base, i);
        if (again !== null) [text, base, i] = again;
        else {
          s.afterReturn = code === 13;
          i++;
        }
      } else {
        const start = i;
        for (i++; i < text.length; i++) {
          const next = text.charCodeAt(i);
          if (next === mark || isLineEnd(next)) break;
        }
        this.#hold(text.slice(start, i), base + i);
        s.within = "bare";
      }
    }
    this.#carry(text, base);
  }

  /** Keeps what a later slice may need of this one. */
  #carry(text: string, base: number): void {
    const s = this.#s;
    const end = base + text.length;
    // A quotation that shows to be none may make a record short again, so its text is held for as long as that can be.
    if (this.#wanted !== null)
      s.raw = end - s.from > 2 * RECORD_CHARS_MAX ? "" : since(s.raw, s.from, text, base, text.length);
    if (s.within !== "quoted" && s.within !== "after_quote") return;
    if (s.quotation !== null) s.quotation = since(s.quotation, s.opened, text, base, text.length);
    else if (s.lineFrom >= base) s.lastLine = text.slice(s.lineFrom - base);
    else if (s.lastLine !== null) s.lastLine = end - s.lineFrom > RECORD_CHARS_MAX ? null : s.lastLine + text;
  }

  #open(at: number): void {
    const s = this.#s;
    s.within = "quoted";
    s.opened = at;
    s.linesBefore = s.lines;
    s.quotation = "";
    s.hasInner = false;
    s.hasLines = false;
    s.lineFrom = s.from;
    s.lastLine = null;
    s.endsInReturn = false;
    s.quotes = 1;
    s.atField = false;
    s.blanks = "";
  }

  /** Reads on within a quotation to its next quote. Answers the place after it; or `-place - 1` where the quotation shows
   *  at that place to be none. */
  #quoted(text: string, base: number, from: number): number {
    const s = this.#s;
    const quote = text.indexOf('"', from);
    // No further at once than to where it is looked at anew, since it is longer there than a record may be.
    const most = s.quotation === null ? text.length : Math.min(text.length, s.opened + RECORD_CHARS_MAX + 1 - base);
    const isMet = quote >= 0 && quote < most;
    const end = isMet ? quote : most;
    if (end > from) {
      const part = text.slice(from, end);
      const line = part.search(LINE_END);
      if (line >= 0) {
        s.quotes = 0;
        if (s.hasInner) return -(from + line) - 1;
        s.hasLines = true;
        s.lines += (part.match(/\r\n|\n|\r/g) ?? []).length - (s.endsInReturn && part.startsWith("\n") ? 1 : 0);
        s.lineFrom = base + from + Math.max(part.lastIndexOf("\n"), part.lastIndexOf("\r")) + 1;
      }
      this.#hold(part, base + end);
      s.quotes = 0;
      const last = part.charCodeAt(part.length - 1);
      s.atField = isLineEnd(last) || last === this.#mark.charCodeAt(0);
      s.endsInReturn = last === 13;
    }
    if (!isMet) return end;
    if (s.hasInner && s.quotes === 0 && s.atField) return -quote - 1;
    s.quotes++;
    s.within = "after_quote";
    s.blanks = "";
    s.endsInReturn = false;
    return quote + 1;
  }

  /** Reads what follows a quote within a quotation, and answers as `#quoted` does. */
  #afterQuote(text: string, base: number, at: number): number {
    const s = this.#s;
    const one = text.charAt(at);
    if (one === '"' && s.blanks === "") {
      this.#hold(one, base + at + 1);
      s.quotes++;
      s.within = "quoted";
      return at + 1;
    }
    if (one === " " || (one === "\t" && this.#mark !== "\t")) {
      s.blanks += one;
      return at + 1;
    }
    if (one === this.#mark || isLineEnd(one.charCodeAt(0))) {
      this.#endQuotation();
      return at;
    }
    if (s.atField || s.hasLines) return -at - 1;
    s.hasInner = true;
    this.#hold(`"${s.blanks}`, base + at);
    s.within = "quoted";
    s.quotes = 0;
    s.atField = false;
    return at;
  }

  #endQuotation(): void {
    this.#hold(this.#s.blanks, this.#s.from);
    this.#s.within = "bare";
    this.#s.isEnclosed = true;
    if (this.#wanted !== null) this.#enclosed.push({ opened: this.#s.opened, before: this.#s.fields.length });
  }

  /** Looks at a quotation as it grows longer than a record may be. */
  // canon:6x5p7p — A unit or capture indexed only up to a bound says it was cut, and by which bound
  #tooLong(text: string, base: number, at: number): Onward {
    const s = this.#s;
    const raw = since(s.quotation ?? "", s.opened, text, base, at);
    if (this.#isBeforeRecords(raw)) return this.#fromStray(text, base, at);
    s.quotation = null;
    s.lastLine = s.hasLines && s.lineFrom < base ? raw.slice(s.lineFrom - s.opened, base - s.opened) : null;
    return [text, base, at];
  }

  /** Whether most of the lines after a text's first are records that fit: as many fields wide as they should be, or as
   *  the record before it, or as most of them where there was none. */
  #isBeforeRecords(raw: string): boolean {
    const end = /\r\n|\n|\r/.exec(raw);
    if (end === null) return false;
    const widths = new Map<number, number>();
    let count = 0;
    let fitting = 0;
    const reader = new Delimited(this.#mark, true, null, (record) => {
      count++;
      if (!("fields" in record)) return;
      const { fields } = record;
      widths.set(fields.length, (widths.get(fields.length) ?? 0) + 1);
      if (this.#fits(fields)) fitting++;
    });
    for (let at = end.index + end[0].length; at < raw.length; at += LOOKED_AT)
      reader.push(raw.slice(at, at + LOOKED_AT));
    const { width } = this.#s;
    const alike =
      this.#wanted !== null ? fitting : width === null ? Math.max(0, ...widths.values()) : (widths.get(width) ?? 0);
    return alike * 2 > count;
  }

  #fits(fields: readonly string[]): boolean {
    const wanted = this.#wanted === null ? "any" : this.#wanted(fields.at(-1) ?? "");
    return wanted === "any" || wanted === fields.length;
  }

  /** Reads a quotation's first quote as it stands, and goes back to what follows it. */
  #asItStands(text: string, base: number): Onward {
    const s = this.#s;
    s.field = '"';
    s.lines = s.linesBefore;
    s.within = "bare";
    // What was held past the quote comes again.
    if (s.opened >= s.from) s.raw = s.raw.slice(0, s.opened - s.from);
    return [text, base, s.opened - base + 1];
  }

  /** Goes back to the quote that opened the quotation, since at this place it shows to be none. Where its text is no
   *  longer held, the lines that passed are told as one record too long, and the one that the place is on is read anew. */
  #fromStray(text: string, base: number, at: number): Onward {
    const s = this.#s;
    if (s.quotation !== null)
      return s.opened >= base ? this.#asItStands(text, base) : this.#asItStands(s.quotation + text, s.opened);
    if (!s.hasLines || base + at - s.lineFrom > RECORD_CHARS_MAX) {
      s.within = "bare";
      return [text, base, at];
    }
    this.#give({ line: s.line, over: base + at - s.from });
    this.#begin(s.lineFrom, s.line + s.lines);
    return s.lineFrom >= base ? [text, base, s.lineFrom - base] : [`${s.lastLine}${text}`, s.lineFrom, 0];
  }

  /** Keeps a part of a field, but where the record as far as `end` is longer than one may be. */
  #hold(part: string, end: number): void {
    const s = this.#s;
    if (end - s.from <= RECORD_CHARS_MAX) s.field += part;
  }

  #endField(end: number): void {
    const s = this.#s;
    if (end - s.from <= RECORD_CHARS_MAX) s.fields.push(s.field);
    s.field = "";
    s.within = "start";
  }

  /** Ends the record at a line's end or the text's. Answers where to go on where that is another place. */
  #endRecord(text: string, base: number, at: number): Onward | null {
    const s = this.#s;
    const { from, line, lines, isEnclosed } = s;
    const end = base + at;
    this.#endField(end);
    const { fields } = s;
    const isBlank = fields.length === 1 && !isEnclosed && fields[0]?.trim() === "";
    if (end - from > RECORD_CHARS_MAX) this.#give({ line, over: end - from });
    else if (!isBlank) {
      if (this.#fits(fields)) {
        s.width = fields.length;
        this.#give({ line, fields });
      } else if (!isEnclosed) this.#give({ line, unfit: true });
      else {
        const wanted = this.#wanted?.(fields.at(-1) ?? "");
        for (const { opened, before } of this.#enclosed)
          this.#known.set(opened, typeof wanted === "number" ? wanted - (fields.length - before) : null);
        this.#knownTo = Math.max(this.#knownTo, end);
        const again = this.#asOneLine(text, base, at);
        if (again !== null) return again;
      }
    }
    this.#begin(end + 1, line + lines + 1);
    return null;
  }

  /** Goes on from a quotation of which it is known that no record fits with it that has as many fields before it as this
   *  one. */
  #unfitWith(text: string, base: number, wanted: number | null): Onward {
    const { fields } = this.#s;
    for (const { opened, before } of this.#enclosed)
      this.#known.set(opened, wanted === null ? null : before + wanted - fields.length);
    const again = this.#asOneLine(text, base, text.length);
    if (again !== null) return again;
    this.#begin(base + text.length, this.#s.line);
    return [text, base, text.length];
  }

  /** Reads the record's first line as one in which no quotation mark encloses anything, and answers where the next
   *  begins, or `null` where the record has no line more. */
  #asOneLine(text: string, base: number, at: number): Onward | null {
    const s = this.#s;
    const { from, line } = s;
    const raw = since(s.raw, from, text, base, at);
    const first = raw.search(LINE_END);
    const fields = (first < 0 ? raw : raw.slice(0, first)).split(this.#mark);
    this.#give(this.#fits(fields) ? { line, fields } : { line, unfit: true });
    if (first < 0) return null;
    this.#begin(from + first + 1, line + 1);
    s.afterReturn = raw.charCodeAt(first) === 13;
    return from >= base ? [text, base, s.from - base] : [raw + text.slice(at), from, first + 1];
  }

  #begin(at: number, line: number): void {
    const s = this.#s;
    this.#enclosed = [];
    if (at > this.#knownTo) this.#known.clear();
    s.from = at;
    s.line = line;
    s.fields = [];
    s.field = "";
    s.within = "start";
    s.isEnclosed = false;
    s.lines = 0;
    s.raw = "";
  }
}

const structured = (from: State | DelimitedPlace | null): Partial<State> => ({ ...from });

/** A text from a place on up to `to` of the slice at hand, of which earlier slices held the first part. */
const since = (held: string, from: number, text: string, base: number, to: number): string =>
  from >= base ? text.slice(from - base, to) : held + text.slice(0, to);
