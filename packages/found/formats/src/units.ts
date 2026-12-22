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
  OverLimit,
  PartRefused,
  PieceBudget,
  TextRun,
  Unit,
  UnitKind,
  Unread,
} from "../contract.ts";

const ofDocument = Object.freeze({ says: "document" } as const);
const ofEnvelope = Object.freeze({ says: "envelope" } as const);

// canon:pzyr5w — Text from the envelope is never presented as the document's own text
// canon:dnts7c — The envelope is extracted and kept apart from the body, and a formula is held beside its cached value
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
  "master-text": ofDocument,
  comment: ofEnvelope,
  "tracked-deletion": ofEnvelope,
  // canon:3jttbw — A deck's speaker notes are never merged into the slide's unit
  "speaker-note": ofEnvelope,
  "cell-note": ofEnvelope,
});

// ---- words and runs ----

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

const isHigh = (c: number): boolean => c >= 0xd800 && c <= 0xdbff;
const isLow = (c: number): boolean => c >= 0xdc00 && c <= 0xdfff;

// What a phrase that crosses a seam needs of what stands before it: two words, and no more than this many characters.
const LEAD_WORDS = 2;
const LEAD_CHARS = 256;

function leadBefore(text: string, seam: number): string {
  let end = seam;
  while (end > 0 && isSpace(text.charCodeAt(end - 1))) end--;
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
    runs.push({ text: run, lead: at > 0 ? leadBefore(text, at) : "", words: countWords(run) - (divided ? 1 : 0) });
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

/** Gives the pieces of text outside a document's body their places, one place each: where a part names two pieces
 * alike, the later takes ` #2`, ` #3`, in document order. One is kept for a whole document. */
export class PartPlaces {
  private readonly taken = new Set<string>();
  private readonly next = new Map<string, number>();
  /** The place of a part's piece; a piece with no name of its own is named by its part. */
  place(part: string, element: string | null): DocPartExtent {
    const name = element === null || element.trim() === "" ? part : element;
    const key = (e: string): string => `${part}\u0000${e}`;
    let given = name;
    if (this.taken.has(key(name))) {
      let n = this.next.get(key(name)) ?? 2;
      while (this.taken.has(key(`${name} #${n}`))) n++;
      this.next.set(key(name), n + 1);
      given = `${name} #${n}`;
    }
    this.taken.add(key(given));
    return { kind: "doc-part", ref: given, part, element: given };
  }
}

// ---- elements into units ----

/** One element of a document as its reader gives it: a unit before it is cut to the unit limit and counted. What is
 * left out is the unit's empty value. */
export type Element = Pick<Unit, "kind" | "place" | "text"> &
  Partial<Pick<Unit, "lead" | "hidden" | "level" | "cell" | "anchor" | "lineRows">>;

/** The place of an element's run. A place outside the body has no `run` of its own, so its name says it. */
function runPlace(place: Extent, run: number): Extent {
  switch (place.kind) {
    case "doc-para":
    case "slide-shape":
    case "sheet-range":
    case "pdf-page":
      return { ...place, run };
    case "doc-part":
      return { ...place, ref: `${place.ref} run ${run + 1}`, element: `${place.element} run ${run + 1}` };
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
  runs.forEach((run, k) => {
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
        words: run.words,
        hidden: element.hidden ?? false,
        level: element.level ?? null,
        cell: element.cell ?? null,
        anchor: element.anchor ?? null,
        lineRows: rows === null || runs.length === 1 ? rows : rows.slice(line, last),
      });
    line += lines;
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

/** A piece as it fills: it takes units while they fit its budget, and the first whatever its size. */
export class PieceRoom {
  readonly units: Unit[] = [];
  private readonly most: number;
  private left: number;
  constructor(budget: PieceBudget | undefined) {
    this.most = roomOf(budget?.units, readBounds.reading.piece_units.standard);
    this.left = roomOf(budget?.bytes, readBounds.reading.piece_bytes.standard);
  }
  /** Whether another unit of at least one byte could still be taken. */
  get open(): boolean {
    return this.units.length === 0 || (this.units.length < this.most && this.left > 0);
  }
  /** Takes the unit when it fits, and says whether it did. */
  take(unit: Unit): boolean {
    if (!this.open) return false;
    // A text's UTF-8 is never shorter than its length, so one that cannot fit is not measured.
    const size = this.units.length > 0 && unit.text.length > this.left ? unit.text.length : utf8Length(unit.text);
    if (this.units.length > 0 && size > this.left) return false;
    this.units.push(unit);
    this.left -= size;
    return true;
  }
  /** The bytes of text the next unit may have; the first may have any. */
  get bytesLeft(): number {
    return Math.max(0, this.left);
  }
}

// ---- refusals and what went unread ----

/** A document's refusal for a reason of its own. */
export const refused = (code: DocumentCode, detail: string | null = null) => ({ ok: false, code, detail }) as const;

/** Something not read, as a reader states it: what it leaves out is `null`. */
export const unread = (code: Unread["code"], more: Partial<Omit<Unread, "code">> = {}): Unread => ({
  code,
  part: more.part ?? null,
  at: more.at ?? null,
  detail: more.detail ?? null,
  count: more.count ?? null,
});

/** A part's refusal as something not read, for a part a document stands without; `part` names it where a limit
 * refused it. */
export const unreadOf = (refusal: PartRefused | OverLimit, part: string): Unread =>
  refusal.code === "over-limit"
    ? unread("part-unreadable", { part, detail: "over-limit" })
    : unread(refusal.code, { part: refusal.part, detail: refusal.detail });
