// A document's text as units: what every reader hands over (an element with its place), the one way an element is cut
// into units, and the places themselves, so a paragraph or a slide is named in one form whatever file it is in.

import type {
  DocParaExtent,
  DocPartExtent,
  DocTableExtent,
  Extent,
  SheetRangeExtent,
  SlideShapeExtent,
} from "@civicsmith/found-passages";
import { readBounds } from "@civicsmith/found-runtime-limits";
import type {
  DocumentCode,
  ListKind,
  ListNumber,
  OverLimit,
  PartRefused,
  PieceBudget,
  TextRun,
  Unit,
  UnitCell,
  UnitKind,
  Unread,
} from "../contract.ts";
import { cellName, GRID_COLUMNS, GRID_ROWS } from "./address.ts";

const ofDocument = Object.freeze({ says: "document" } as const);
const ofEnvelope = Object.freeze({ says: "envelope" } as const);

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
// canon:bqenb8 — The text an office file carries beside its body is searchable, each result naming its kind
export const unitKinds: { readonly [K in UnitKind]: { readonly says: "document" | "envelope" } } = Object.freeze({
  body: ofDocument,
  heading: ofDocument,
  "table-cell": ofDocument,
  "table-row": ofDocument,
  "sheet-rows": ofDocument,
  footnote: ofDocument,
  endnote: ofDocument,
  header: ofDocument,
  footer: ofDocument,
  "text-box": ofDocument,
  "graphic-text": ofDocument,
  "master-text": ofDocument,
  comment: ofEnvelope,
  "tracked-deletion": ofEnvelope,
  // canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
  "speaker-note": ofEnvelope,
  "cell-note": ofEnvelope,
  // What describes a picture is often a program's guess, and no one reading the document sees it.
  "picture-text": ofEnvelope,
});

// ---- words and runs ----

/** How much of a text is formatted as hidden: every word, some or none. */
export type HiddenWords = "all" | "part" | "none";

// White space as a regular expression's `\s` has it, by code unit: a document's every character is asked.
const isSpace = (c: number): boolean =>
  c === 0x20 ||
  (c >= 0x09 && c <= 0x0d) ||
  (c >= 0xa0 &&
    (c === 0xa0 ||
      c === 0x1680 ||
      (c >= 0x2000 && c <= 0x200a) ||
      c === 0x2028 ||
      c === 0x2029 ||
      c === 0x202f ||
      c === 0x205f ||
      c === 0x3000 ||
      c === 0xfeff));

export function countWords(text: string): number {
  let words = 0;
  let inWord = false;
  for (let i = 0; i < text.length; i++) {
    const word = !isSpace(text.charCodeAt(i));
    if (word && !inWord) words++;
    inWord = word;
  }
  return words;
}

const VISIBLE = /[^\s\p{Cc}\p{Cf}]/u;

/** Whether a text shows anything: a character that is not white space, a control or an invisible mark. */
export const isVisible = (text: string): boolean => VISIBLE.test(text);

// The characters a font alone gives a form: the range Word writes a symbol font's own codes in, and the rest of it.
const SYMBOL = /[\uE000-\uF8FF]/g;

/** How many characters of a text stand for no character of Unicode's, such as a symbol font's check box. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const symbolsIn = (text: string): number => text.match(SYMBOL)?.length ?? 0;

const isHigh = (c: number): boolean => c >= 0xd800 && c <= 0xdbff;
const isLow = (c: number): boolean => c >= 0xdc00 && c <= 0xdfff;

// What a phrase that crosses a seam needs of what stands before it: two words, and no more than this many characters.
const LEAD_WORDS = 2;
const LEAD_CHARS = 256;

/** The last words of `text` before `end`, where a word ends. */
function leadBefore(text: string, end: number): string {
  const floor = Math.max(0, end - LEAD_CHARS);
  let at = end;
  for (let words = 0; at > floor && words < LEAD_WORDS; words++) {
    while (at > floor && isSpace(text.charCodeAt(at - 1))) at--;
    while (at > floor && !isSpace(text.charCodeAt(at - 1))) at--;
  }
  if (at > 0 && isLow(text.charCodeAt(at)) && isHigh(text.charCodeAt(at - 1))) at++;
  return text.slice(at, end).trimStart();
}

export function textRuns(text: string): readonly TextRun[] {
  const room = readBounds.reading.unit_chars.standard;
  if (text.length <= room) return [{ text, lead: "", words: countWords(text) }];
  const runs: TextRun[] = [];
  let at = 0;
  // Where the last word before the seam ends. It is sought in the run before the seam alone and else is where it was,
  // so a text all of white space is passed over once and not once for each seam.
  let wordEnd = 0;
  while (at < text.length) {
    let end = Math.min(text.length, at + room);
    if (end < text.length) {
      const least = end - Math.floor(room / 8);
      let seam = end;
      while (seam > least && !isSpace(text.charCodeAt(seam - 1))) seam--;
      if (seam > least) end = seam;
      else if (isHigh(text.charCodeAt(end - 1)) && isLow(text.charCodeAt(end))) end--;
    }
    const run = text.slice(at, end);
    const divided = at > 0 && !isSpace(text.charCodeAt(at - 1)) && !isSpace(text.charCodeAt(at));
    runs.push({ text: run, lead: leadBefore(text, wordEnd), words: countWords(run) - (divided ? 1 : 0) });
    let last = end;
    while (last > at && isSpace(text.charCodeAt(last - 1))) last--;
    if (last > at) wordEnd = last;
    at = end;
  }
  return runs;
}

// ---- places ----

/** A paragraph by its index from zero, and the run of it a link or a mark stands at. */
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
export const paraPlace = (para: number, run?: number | null): DocParaExtent =>
  run === undefined || run === null
    ? { kind: "doc-para", ref: `¶${para + 1}`, para }
    : { kind: "doc-para", ref: `¶${para + 1}`, para, run };

/** A table by its index from zero, or one cell of it in A1 notation. */
export const tablePlace = (table: number, cell?: string): DocTableExtent =>
  cell === undefined
    ? { kind: "doc-table", ref: `table ${table + 1}`, table }
    : { kind: "doc-table", ref: `table ${table + 1}, ${cell}`, table, cell };

/** A slide by its number from one, or one shape on it by its index from zero. */
export const slidePlace = (slide: number, shape?: number | null): SlideShapeExtent =>
  shape === undefined || shape === null
    ? { kind: "slide-shape", ref: `slide ${slide}`, slide }
    : { kind: "slide-shape", ref: `slide ${slide}`, slide, shape };

/** A range of a sheet's cells, in A1 notation. */
export const rowsPlace = (sheet: string, range: string): SheetRangeExtent => ({
  kind: "sheet-range",
  ref: `${sheet}!${range}`,
  sheet,
  range,
});

// The name of a run of a piece outside the body, and the piece a name in that form is a run of.
const runName = (name: string, run: number): string => `${name}, part ${run + 1}`;
const RUN_NAME = /^([\s\S]*), part \d+$/;
const pieceOfRun = (name: string): string | null => RUN_NAME.exec(name)?.[1] ?? null;

/** Names taken. Most of a part's are one word and a number, each one more than the last, and a part may hold a million of
 * them; so the numbers taken after a word are kept as runs, while the runs are few. */
class Taken {
  private readonly others = new Set<string>();
  private readonly runs = new Map<string, [number, number][]>();
  has(name: string): boolean {
    if (this.others.has(name)) return true;
    const counted = COUNTED.exec(name);
    if (counted === null) return false;
    const n = Number(counted[2]);
    return this.runs.get(counted[1] ?? "")?.some(([from, to]) => n >= from && n <= to) ?? false;
  }
  add(name: string): void {
    const counted = COUNTED.exec(name);
    const word = counted?.[1] ?? "";
    const runs = this.runs.get(word) ?? [];
    const n = Number(counted?.[2]);
    const last = runs.at(-1);
    if (last !== undefined && last[1] === n - 1) last[1] = n;
    else if (counted === null || runs.length === RUNS || (runs.length === 0 && this.runs.size === RUNS))
      this.others.add(name);
    else {
      runs.push([n, n]);
      this.runs.set(word, runs);
    }
  }
}
const COUNTED = /^([\s\S]* )(0|[1-9]\d{0,8})$/;
const RUNS = 64;

/** Gives the pieces of text outside a document's body their places, one place each: where a part names two pieces
 * alike, the later takes ` #2`, ` #3`, in document order. A name that is a run's of another piece is alike too, since
 * a file may write any name; and so are two told apart only by the white space around them, which an address does not
 * hold. One is kept for all the pieces of a part that could be named alike. */
export class PartPlaces {
  private readonly taken = new Taken();
  // The pieces a name given is in the form of a run of.
  private readonly runsOf = new Set<string>();
  private readonly next = new Map<string, number>();
  /** Takes the first `count` pieces of a name as given. */
  begins(part: string, name: string, count: number): void {
    if (count === 0) return;
    const key = `${part}\u0000${name.trim()}`;
    this.taken.add(key);
    this.next.set(key, count + 1);
  }
  /** How many pieces of a name were given. */
  given(part: string, name: string): number {
    const key = `${part}\u0000${name.trim()}`;
    return this.taken.has(key) ? (this.next.get(key) ?? 2) - 1 : 0;
  }
  /** The place of a part's piece; a piece with no name of its own is named by its part. */
  place(part: string, element: string | null): DocPartExtent {
    const name = element === null || element.trim() === "" ? part : element;
    const key = (e: string): string => `${part}\u0000${e.trim()}`;
    const alike = (e: string): boolean => {
      const piece = pieceOfRun(e.trim());
      return this.taken.has(key(e)) || this.runsOf.has(key(e)) || (piece !== null && this.taken.has(key(piece)));
    };
    let given = name;
    if (alike(name)) {
      let n = this.next.get(key(name)) ?? 2;
      while (alike(`${name} #${n}`)) n++;
      this.next.set(key(name), n + 1);
      given = `${name} #${n}`;
    }
    this.taken.add(key(given));
    const piece = pieceOfRun(given.trim());
    if (piece !== null) this.runsOf.add(key(piece));
    return { kind: "doc-part", ref: given, part, element: given };
  }
}

// ---- elements into units ----

/** One element of a document as its reader gives it: a unit before it is cut to the unit limit and counted. What is
 * left out is the unit's empty value. */
export type Element = Pick<Unit, "kind" | "place" | "text"> &
  Partial<Pick<Unit, "lead" | "numbers" | "cells" | "hidden" | "level" | "cell" | "anchor" | "lineRows">>;

/** Paragraphs as one text, a line each, the numbers their lists give them, and the cells of tables among them. */
export type Said = {
  readonly text: string;
  readonly numbers: readonly ListNumber[];
  readonly cells?: readonly UnitCell[];
};

export const NOTHING: Said = { text: "", numbers: [] };

const NO_CELLS: ReadonlyMap<number, CellAt> = new Map();

/** Several paragraphs as they are read, a line each, with the number of each that has one and the cell of each that
 * stands in one, by its line. */
export function saidOf(
  lines: readonly string[],
  numbers: ReadonlyMap<number, string>,
  inCells: ReadonlyMap<number, CellAt> = NO_CELLS,
): Said {
  if (numbers.size === 0 && inCells.size === 0) return { text: lines.join("\n"), numbers: [] };
  let at = 0;
  const all: ListNumber[] = [];
  const cells: UnitCell[] = [];
  lines.forEach((line, k) => {
    const number = numbers.get(k);
    const shown = isVisible(line);
    if (number !== undefined && shown) all.push({ at, number });
    const cell = shown ? inCells.get(k) : undefined;
    if (cell !== undefined) {
      const { table, row, column } = cell;
      const last = cells.at(-1);
      const goesOn = last?.table === table && last.row === row && last.column === column;
      const from = goesOn ? (cells.pop() as UnitCell).from : at;
      cells.push({ from, to: at + line.length, table, row, column });
    }
    at += line.length + 1;
  });
  return withCells({ text: lines.join("\n"), numbers: all }, cells);
}

const withCells = (said: Said, cells: readonly UnitCell[]): Said => (cells.length === 0 ? said : { ...said, cells });

/** Several texts as one, those that hold nothing left out. */
export function joined(texts: readonly Said[]): Said {
  const held = texts.filter(({ text }) => text !== "");
  let at = 0;
  const cells: UnitCell[] = [];
  const numbers = held.flatMap((one) => {
    const from = at;
    at += one.text.length + 1;
    for (const cell of one.cells ?? []) cells.push(shifted(cell, from));
    return one.numbers.map(({ at, number }) => ({ at: from + at, number }));
  });
  return withCells({ text: held.map(({ text }) => text).join("\n"), numbers }, cells);
}

const shifted = (cell: UnitCell, by: number): UnitCell => ({ ...cell, from: cell.from + by, to: cell.to + by });

/** A text, its numbers and its cells as an element has them. */
export const saying = ({ text, numbers, cells }: Said): Pick<Element, "text" | "numbers" | "cells"> => ({
  text,
  ...(numbers.length === 0 ? {} : { numbers }),
  ...(cells === undefined ? {} : { cells }),
});

/** A cell by its table's index from zero and its row and column from one. */
export type CellAt = { readonly table: number; readonly row: number; readonly column: number };

/** A body's paragraph as an element, by its number in place of its place, and its cell by its numbers. A long document is
 * mostly these, and the places take more memory than a short paragraph's own words, so they are made as the unit is. */
export type ParagraphElement = Omit<Element, "place" | "cell"> & {
  readonly para: number;
  readonly cell?: CellAt;
};

/** The place of a cell. One past the last column or row a cell can be named by is told by its table alone. */
// canon:vf3zdg — Every piece an entry emits carries a reference in the format's own terms, and an address outside the container is refused by name
const cellPlace = ({ table, row, column }: CellAt): DocTableExtent =>
  row > GRID_ROWS || column > GRID_COLUMNS ? tablePlace(table) : tablePlace(table, cellName(row, column));

/** An element with its place. */
export const placed = (one: Element | ParagraphElement): Element => {
  if ("place" in one) return one;
  const { para, cell, ...element } = one;
  const place = paraPlace(para);
  return cell === undefined ? { ...element, place } : { ...element, place, cell: cellPlace(cell) };
};

/** The place of an element's run. A place outside the body has no `run` of its own, so its name says it. */
function runPlace(place: Extent, run: number): Extent {
  switch (place.kind) {
    case "doc-para":
    case "slide-shape":
    case "sheet-range":
    case "pdf-page":
      return { ...place, run };
    case "doc-part":
      return { ...place, ref: runName(place.ref, run), element: runName(place.element, run) };
    default:
      return place;
  }
}

const newlines = (text: string): number => {
  let n = 0;
  for (let at = text.indexOf("\n"); at >= 0; at = text.indexOf("\n", at + 1)) n++;
  return n;
};

/** An element's units, all of one `seq`; none for an element, or a run of one, that shows nothing. */
// canon:t4242x — Extracted text is indexed as one unit per addressable part, whose address is an extent
// canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
export function unitsOf(element: Element, seq: number): Unit[] {
  if (!isVisible(element.text)) return [];
  const runs = textRuns(element.text);
  const units: Unit[] = [];
  let line = 0;
  let from = 0;
  runs.forEach((run, k) => {
    const start = from;
    const to = start + run.text.length;
    const numbers = (element.numbers ?? []).filter(({ at }) => at >= start && at < to);
    // One that a seam divides stands in both runs, each with its part of it.
    const cells = (element.cells ?? [])
      .filter((cell) => cell.from < to && cell.to > start)
      .map((cell) => shifted({ ...cell, from: Math.max(cell.from, start), to: Math.min(cell.to, to) }, -start));
    const lines = newlines(run.text);
    const rows = element.lineRows ?? null;
    const last = line + lines + (run.text.endsWith("\n") ? 0 : 1);
    if (isVisible(run.text))
      units.push({
        seq,
        kind: element.kind,
        place: runs.length > 1 ? runPlace(element.place, k) : element.place,
        text: run.text,
        lead: k === 0 ? (element.lead ?? "") : run.lead,
        ...(numbers.length === 0
          ? {}
          : { numbers: start === 0 ? numbers : numbers.map((n) => ({ ...n, at: n.at - start })) }),
        ...(cells.length === 0 ? {} : { cells }),
        words: run.words,
        hidden: element.hidden ?? false,
        level: element.level ?? null,
        cell: element.cell ?? null,
        anchor: element.anchor ?? null,
        lineRows: rows === null || runs.length === 1 ? rows : rows.slice(line, last),
      });
    line += lines;
    from = to;
  });
  return units;
}

// ---- a piece's room ----

/** The UTF-8 length of a text, a half of a character counted as the three bytes that stand for it. */
export function utf8Length(text: string): number {
  let n = text.length;
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i);
    if (c < 0x80) continue;
    if (c < 0x800) n += 1;
    else if (isHigh(c) && isLow(text.charCodeAt(i + 1))) {
      n += 2;
      i++;
    } else n += 2;
  }
  return n;
}

const roomOf = (asked: number | undefined, ceiling: number): number =>
  asked === undefined || Number.isNaN(asked) ? ceiling : Math.min(Math.floor(asked), ceiling);

/** A piece as it fills: it takes units, or other things by their words, while they fit its budget, and the first whatever
 * its size. */
export class PieceRoom {
  readonly units: Unit[] = [];
  private readonly most: number;
  private count = 0;
  private left: number;
  constructor(budget: PieceBudget | undefined) {
    this.most = roomOf(budget?.units, readBounds.reading.piece_units.standard);
    this.left = roomOf(budget?.bytes, readBounds.reading.piece_bytes.standard);
  }
  /** Whether another unit of at least one byte could still be taken. */
  get open(): boolean {
    return this.count === 0 || (this.count < this.most && this.left > 0);
  }
  /** Takes the unit when it fits, and says whether it did. */
  take(unit: Unit): boolean {
    if (!this.holds(unit.text)) return false;
    this.units.push(unit);
    return true;
  }
  /** Counts one of these words when it fits, and says whether it did. */
  holds(words: string): boolean {
    if (!this.open) return false;
    // A text's UTF-8 is never shorter than its length, so one that cannot fit is not measured.
    const size = this.count > 0 && words.length > this.left ? words.length : utf8Length(words);
    if (this.count > 0 && size > this.left) return false;
    this.count++;
    this.left -= size;
    return true;
  }
  /** The bytes of text the next unit may have; the first may have any. */
  get bytesLeft(): number {
    return Math.max(0, this.left);
  }
}

/** Adds every item to a list, however many: a call takes no more arguments than its stack has room for. */
export function addTo<T>(list: T[], items: Iterable<T>): void {
  for (const one of items) list.push(one);
}

// ---- refusals and what went unread ----

/** A document's refusal for a reason of its own. */
export const refused = (code: DocumentCode, detail: string | null = null) => ({ ok: false, code, detail }) as const;

/** Every kind of thing a document may hold beside its text. */
const ALL: readonly ListKind[] = Object.freeze(["tables", "named", "images", "links", "envelope", "active"]);
const NONE: readonly ListKind[] = Object.freeze([]);

/** What each code says besides whether text is lost: where it is, whether that stands apart from all that was read; and
 * what may be missing beside the text, where text is lost and where none is. It is what holds of most things stated by a
 * code. A reader that knows better of one says so as it states it, and a new code compiles only once it has its row. */
// canon:2j973e — A container's extents have three states, and are never zero
const SAYS: Readonly<
  Record<Unread["code"], { readonly apart: boolean; readonly lost: Unread["misses"]; readonly kept: Unread["misses"] }>
> = {
  "part-unreadable": { apart: true, lost: ALL, kept: ALL },
  "part-undecodable": { apart: true, lost: ALL, kept: ALL },
  "part-malformed": { apart: false, lost: ALL, kept: ALL },
  "part-partly-decoded": { apart: false, lost: NONE, kept: NONE },
  // What another program's object or a sheet kept elsewhere holds, nothing tells; without words it is a table of names.
  "part-not-opened": { apart: true, lost: ALL, kept: ["named"] },
  "list-numbers-unread": { apart: false, lost: NONE, kept: NONE },
  "symbols-unread": { apart: false, lost: NONE, kept: NONE },
  "hidden-words-kept": { apart: false, lost: NONE, kept: NONE },
  "hidden-words-untold": { apart: false, lost: NONE, kept: NONE },
  "styles-untold": { apart: false, lost: NONE, kept: NONE },
  // Those that are deleted with changes tracked are listed as no change.
  "deleted-words-untold": { apart: false, lost: ["envelope"], kept: ["envelope"] },
  // Without words lost, the rest is read as text, and only an address may stand in what was not.
  "tag-over-limit": { apart: false, lost: ALL, kept: ["links"] },
  "markup-unterminated": { apart: false, lost: ALL, kept: ["links"] },
  "furniture-kept": { apart: false, lost: NONE, kept: NONE },
  "picture-unread": { apart: false, lost: NONE, kept: NONE },
  // Which slides the order leaves out is unknown, and those are listed as hidden.
  "slide-order-unread": { apart: false, lost: ["envelope"], kept: ["envelope"] },
  // What named a part's links names its notes and charts too, whose words may be missing then.
  "links-unread": { apart: false, lost: ALL, kept: ["links"] },
  "properties-unread": { apart: false, lost: NONE, kept: NONE },
  "cells-undetermined": { apart: false, lost: NONE, kept: NONE },
};

/** Something not read, as a reader states it: what it leaves out is `null`, and as `SAYS` has it. */
export const unread = (
  code: Unread["code"],
  textLost: boolean,
  more: Partial<Omit<Unread, "code" | "textLost">> = {},
): Unread => ({
  code,
  textLost,
  apart: textLost && (more.apart ?? SAYS[code].apart),
  misses: more.misses ?? SAYS[code][textLost ? "lost" : "kept"],
  part: more.part ?? null,
  at: more.at ?? null,
  detail: more.detail ?? null,
  count: more.count ?? null,
});

/** A part's refusal as something not read, for a part a document stands without; `part` names it where a limit
 * refused it. Its text is lost, but for a part that holds none (`ofNoText`), and no unit is of it, whatever refused it;
 * whether any was read by it, who reads the part knows (`restedOn`). */
export const unreadOf = (refusal: PartRefused | OverLimit, part: string): Unread =>
  refusal.code === "over-limit"
    ? unread("part-unreadable", true, { part, detail: "over-limit", apart: true })
    : unread(refusal.code, true, { part: refusal.part, detail: refusal.detail, apart: true });

/** What was not read of a part that holds none of the document's text: its styles, its lists, what lists its parts. What
 * scans a part can't know that; whoever asks for the scan does, and says what the part may name, where it knows. */
export const ofNoText = (notes: readonly Unread[], misses: Unread["misses"] | null = null): readonly Unread[] =>
  notes.map((one) => ({ ...one, textLost: false, apart: false, misses: misses ?? one.misses }));

/** What was not read of a part by which the text that is given was read, and nothing else, as the strings or the styles of
 * its cells: so any of that text may be wrong or lack words for it, and nothing beside the text does. */
export const restedOn = (one: Unread): Unread => ({ ...one, apart: false, misses: NONE });

/** How many things not read for one reason are stated one by one. */
export const STATED = readBounds.reading.piece_units.standard;

/** Things not read for one reason, one by one up to as many as a piece holds units, and the rest by their count.
 * `count` is how many there are, where `all` holds no more than are stated one by one. */
export function stating(
  code: Unread["code"],
  textLost: boolean,
  all: readonly Partial<Omit<Unread, "code" | "textLost">>[],
  count: number = all.length,
): readonly Unread[] {
  const each = all.slice(0, STATED).map((one) => unread(code, textLost, one));
  return count > STATED ? [...each, unread(code, textLost, { count: count - STATED })] : each;
}

/** The characters of symbol fonts in a part. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const symbolsUnread = (part: string | null, count: number, at: Extent | null = null): readonly Unread[] =>
  count === 0 ? [] : [unread("symbols-unread", false, { part, at, count })];

/** Paragraphs of lists whose numbers are not given. */
// canon:8ghvb1 — Undetermined is a first-class answer
export const numbersUnread = (part: string, count: number, at: Extent | null = null): readonly Unread[] =>
  count === 0 ? [] : [unread("list-numbers-unread", false, { part, at, count })];

/** The texts that hold hidden words among others, each at its place; with `code`, those that hold what it says. */
// canon:vkfdk1 — What the envelope adds
export const hiddenKept = (
  part: string | null,
  count: number,
  at: (index: number) => Extent | null,
  code: Unread["code"] = "hidden-words-kept",
): readonly Unread[] =>
  stating(
    code,
    false,
    Array.from({ length: Math.min(count, STATED) }, (_, k) => {
      const place = at(k);
      return { part: place?.kind === "doc-part" ? place.part : part, at: place };
    }),
    count,
  );

/** The paragraphs of a body that hide some of their words, or of which another code is said: as many places as are stated
 * one by one, and their count. */
export class Parted {
  count = 0;
  private readonly paras: number[] = [];
  add(para: number): void {
    if (this.count++ < STATED) this.paras.push(para);
  }
  stated(part: string, code?: Unread["code"]): readonly Unread[] {
    return hiddenKept(part, this.count, (k) => paraPlace(this.paras[k] ?? 0), code);
  }
}
