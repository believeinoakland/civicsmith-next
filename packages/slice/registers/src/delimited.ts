// Delimited text read as it arrives, a record at a time, and written. The reader keeps between pieces only the record it
// is in the middle of, so that a file is read from any record on, in whichever run its next piece comes. Pure.

/** Where a reader stands between two pieces: what of a record has come, and how many lines ended before it. */
export type Carry = { readonly text: string; readonly line: number };
export const BEGINNING: Carry = Object.freeze({ text: "", line: 0 });

/** One record: its cells; the line it begins on, from 1; and whether it was longer than is taken, its cells then
 *  being empty. */
export type DelimitedRecord = { readonly cells: readonly string[]; readonly line: number; readonly over: boolean };

export const DELIMITERS = Object.freeze({ comma: ",", tab: "\t", pipe: "|", semicolon: ";" } as const);
export type DelimiterName = keyof typeof DELIMITERS;

const QUOTE = 34;
const LF = 10;
const CR = 13;

/** Reads records from pieces of text. `quotes` says whether a cell may stand in quotation marks, with the delimiter
 *  and line ends inside it: a file parted by bars or tabs is written without, and a mark in it is a character. */
export class RecordReader {
  readonly #delimiter: number;
  readonly #quotes: boolean;
  readonly #most: number;
  #text: string;
  #line: number;
  /** Whether what stands at the front is the rest of a record already told as too long. */
  #skipping = false;

  constructor(delimiter: DelimiterName, most: number, carry: Carry = BEGINNING) {
    this.#delimiter = DELIMITERS[delimiter].charCodeAt(0);
    this.#quotes = delimiter === "comma" || delimiter === "semicolon";
    this.#most = most;
    this.#text = carry.text;
    this.#line = carry.line;
  }

  /** What is kept between two pieces. While a record too long is passed over nothing of it is kept, so a reading stops
   *  only where `isWhole` says so. */
  get carry(): Carry {
    return { text: this.#text, line: this.#line };
  }

  get isWhole(): boolean {
    return !this.#skipping;
  }

  /** The records that end within the text so far, `more` added to it; and at the end of the file the last one. */
  *read(more: string, isLast = false): Generator<DelimitedRecord> {
    const text = this.#text + more;
    let at = 0;
    for (;;) {
      const found = this.#next(text, at, isLast);
      if (found === null) break;
      at = found.after;
      const line = this.#line + 1;
      this.#line += found.lines;
      const wasSkipping = this.#skipping;
      this.#skipping = false;
      if (wasSkipping || found.isBlank) continue;
      yield { cells: found.cells, line, over: found.over };
    }
    this.#text = text.slice(at);
    if (this.#text.length > this.#most && !isLast) {
      // The record is over what is taken. It is told once, and what is left of it is passed over to its end.
      if (!this.#skipping) yield { cells: [], line: this.#line + 1, over: true };
      const inside = this.#quotes && isInside(this.#text);
      this.#skipping = true;
      this.#line += countLines(this.#text);
      this.#text = inside ? '"' : "";
    }
  }

  /** The record that begins at an offset, or `null` where its end has not come. */
  #next(text: string, from: number, isLast: boolean) {
    const { length } = text;
    if (from >= length) return null;
    const cells: string[] = [];
    let at = from;
    let lines = 1;
    for (;;) {
      let cell: string;
      if (this.#quotes && text.charCodeAt(at) === QUOTE) {
        let end = at + 1;
        let isDoubled = false;
        for (;;) {
          const mark = text.indexOf('"', end);
          if (mark === -1) {
            if (!isLast) return null;
            end = length;
            break;
          }
          if (text.charCodeAt(mark + 1) === QUOTE) {
            isDoubled = true;
            end = mark + 2;
            continue;
          }
          // A mark at the very end of what came may be the first of two.
          if (mark + 1 >= length && !isLast) return null;
          end = mark;
          break;
        }
        const inner = text.slice(at + 1, end);
        cell = isDoubled ? inner.replaceAll('""', '"') : inner;
        lines += countLines(inner);
        at = Math.min(end + 1, length);
        // What stands between the closing mark and the next delimiter belongs to the cell as written.
        const stop = this.#cellEnd(text, at);
        if (stop === -1 && !isLast) return null;
        const upTo = stop === -1 ? length : stop;
        cell += text.slice(at, upTo).trim();
        at = upTo;
      } else {
        const stop = this.#cellEnd(text, at);
        if (stop === -1 && !isLast) return null;
        const upTo = stop === -1 ? length : stop;
        cell = text.slice(at, upTo);
        at = upTo;
      }
      cells.push(cell);
      const code = at < length ? text.charCodeAt(at) : LF;
      if (code === this.#delimiter) {
        at += 1;
        if (at >= length && !isLast) return null;
        continue;
      }
      // A line may end in both marks, the second of which has yet to come.
      if (code === CR && at + 1 >= length && !isLast) return null;
      const after = at >= length ? length : code === CR && text.charCodeAt(at + 1) === LF ? at + 2 : at + 1;
      const over = after - from > this.#most;
      // One empty cell in marks is a record of one column, and a line with nothing on it is none.
      const isBlank = cells.length === 1 && at === from;
      return { cells: over ? [] : cells, after, lines, over, isBlank };
    }
  }

  /** Where a cell that is not in quotation marks ends, or -1 where its end has not come. */
  #cellEnd(text: string, from: number): number {
    for (let at = from; at < text.length; at++) {
      const code = text.charCodeAt(at);
      if (code === this.#delimiter || code === LF || code === CR) return at;
    }
    return -1;
  }
}

/** The line ends in a text, one written in both marks counted once. */
function countLines(text: string): number {
  let lines = 0;
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at);
    if (code === LF || (code === CR && text.charCodeAt(at + 1) !== LF)) lines += 1;
  }
  return lines;
}

/** Whether the end of a text stands within quotation marks. */
function isInside(text: string): boolean {
  let marks = 0;
  for (let at = text.indexOf('"'); at !== -1; at = text.indexOf('"', at + 1)) marks += 1;
  return marks % 2 === 1;
}

const NEEDS = /[",\r\n]|^\s|\s$/;
const cellWritten = (cell: string): string => (NEEDS.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);

/** A record as a kept file holds it, its line end included. One empty cell alone is written in marks, since an empty
 *  line is no record. */
export const recordWritten = (cells: readonly string[]): string =>
  `${cells.length === 1 && cells[0] === "" ? '""' : cells.map(cellWritten).join(",")}\n`;
