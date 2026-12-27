// Plain text, JSON and XML, by paragraphs between blank lines, or by lines where the file has no blank line. A piece
// begins at the paragraph the one before it ended at, and reads its own windows.

import type { DocumentFacts, Extent } from "@civicsmith/found-passages";
import type {
  ActivePart,
  DocumentFormat,
  DocumentRefusal,
  DocumentStructure,
  DocumentTotals,
  PieceBudget,
  TextEncodingRead,
  Unread,
} from "../../contract.ts";
import { type CursorState, isCount } from "../cursor.ts";
import { Letters } from "../files/letters.ts";
import { Files, partsFound, picturesFound } from "../files/scan.ts";
import { lettersIn, opensParts } from "../openings.ts";
import type { TextOpened, TextPiece, TextReader } from "../reader.ts";
import { sourceUnreadable } from "../source.ts";
import type { StructureStretch } from "../structure.ts";
import { isVisible, PieceRoom, paraPlace, refused, unitsOf } from "../units.ts";
import { NO_SEAM, runsOf, runUnit, type Seam } from "./runs.ts";
import { type Decoded, PART, partlyDecoded, TextView, WINDOW, type Window } from "./view.ts";

/** A paragraph longer than a window: where its text is, the part of it in hand, and where what follows it begins. */
type Long = { readonly from: number; readonly to: number; readonly next: number; readonly seam: Seam };

/** Where a piece begins: the place in the file, the paragraph and element there, how many of its units (of the part in
 * hand, for a long one) were given, and what the pieces before found. */
type At = Decoded & {
  at: number;
  para: number;
  seq: number;
  given: number;
  words: number;
  /** The parts of the file met whose own bytes say another encoding, each by the byte it begins at. */
  readonly disagree: number[];
  /** Whether the file has a blank line, and so is read by paragraph. */
  readonly blank: boolean;
  long: Long | null;
};

const stateOf = (at: At, encoding: string | null): CursorState => [
  [at.at, at.para, at.seq, at.given, at.words, at.replaced, at.chars],
  at.blank,
  encoding,
  at.long === null
    ? null
    : [at.long.from, at.long.to, at.long.next, at.long.seam.run, at.long.seam.lead, at.long.seam.inWord],
  bitsOf(at.disagree),
];

// Parts by their numbers as bits, six to a character: a cursor has room for a bit of each part of the largest file, and
// not for its number.
const DIGITS = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_";
const PER_DIGIT = 6;
function bitsOf(parts: readonly number[]): string {
  const digits: number[] = [];
  for (const byte of parts) {
    const n = byte / PART;
    const digit = Math.floor(n / PER_DIGIT);
    while (digits.length <= digit) digits.push(0);
    digits[digit] = (digits[digit] ?? 0) | (1 << (n % PER_DIGIT));
  }
  return digits.map((d) => DIGITS.charAt(d)).join("");
}
function partsOf(bits: string): number[] {
  const parts: number[] = [];
  for (let n = 0; n < bits.length * PER_DIGIT; n++)
    if ((DIGITS.indexOf(bits.charAt(Math.floor(n / PER_DIGIT))) >> (n % PER_DIGIT)) & 1) parts.push(n * PART);
  return parts;
}

/** The file's unit that all before a place is read. */
const readTo = ({ at, long }: At): number => long?.from ?? at;

function atOf(state: CursorState, size: number): { readonly at: At; readonly encoding: string | null } | null {
  if (!Array.isArray(state) || state.length !== 5) return null;
  const [counts, blank, encoding, stretch, disagree] = state as readonly CursorState[];
  if (!Array.isArray(counts) || counts.length !== 7 || !counts.every(isCount) || typeof blank !== "boolean")
    return null;
  if (!(encoding === null || typeof encoding === "string")) return null;
  if (typeof disagree !== "string" || !/^[\w-]*$/.test(disagree)) return null;
  const [at = 0, para = 0, seq = 0, given = 0, words = 0, replaced = 0, chars = 0] = counts as readonly number[];
  let long: Long | null = null;
  if (stretch !== null) {
    if (!Array.isArray(stretch) || stretch.length !== 6) return null;
    const [from, to, next, run, lead, inWord] = stretch as readonly CursorState[];
    if (!isCount(from) || !isCount(to) || !isCount(next) || !isCount(run)) return null;
    if (typeof lead !== "string" || typeof inWord !== "boolean" || from >= to || to > next || next > size) return null;
    long = { from, to, next, seam: { run, lead, inWord } };
  }
  if (at > size) return null;
  return { at: { at, para, seq, given, words, replaced, chars, disagree: partsOf(disagree), blank, long }, encoding };
}

// The white space of a blank line: what is there is told in the window's marks, where a no-break space in UTF-8 is two.
const blankLine = (encoding: string): RegExp =>
  new RegExp(`\\n(?:[ \\t\\f\\v]|${encoding === "utf-8" ? "\\u00c2" : ""}\\u00a0)*\\r?\\n`, "g");
const blankTail = (encoding: string): RegExp =>
  new RegExp(`\\n(?:[ \\t\\f\\v]|${encoding === "utf-8" ? "\\u00c2" : ""}\\u00a0)*\\r?$`);

/** The next end of a paragraph from `from`: where it is, and where what follows begins; the file's end where there is
 * none. Null when the source did not give its bytes. `over` is given each window gone over and how much of it stands
 * before the end. */
async function endFrom(
  view: TextView,
  from: number,
  blank: boolean,
  over?: (window: Window, to: number) => void,
): Promise<{ readonly end: number; readonly next: number; readonly found: boolean } | null> {
  // A line end after which all so far is blank, over any number of windows.
  let open: number | null = null;
  for (let at = from; at < view.size; ) {
    const window = await view.window(at);
    if (window === null) return null;
    const { marks } = window;
    if (!blank) {
      const line = marks.indexOf("\n");
      over?.(window, line < 0 ? marks.length : line);
      if (line >= 0) return { end: at + line, next: at + line + 1, found: true };
      at += marks.length;
      continue;
    }
    const text: string = open === null ? marks : `\n${marks}`;
    const shift: number = at - (open === null ? 0 : 1);
    const separator = blankLine(view.encoding).exec(text);
    if (separator !== null) {
      const end: number = open !== null && separator.index === 0 ? open : shift + separator.index;
      over?.(window, Math.max(0, end - at));
      return { end, next: shift + separator.index + separator[0].length, found: true };
    }
    over?.(window, marks.length);
    const tail = blankTail(view.encoding).exec(text);
    if (tail === null) open = null;
    else if (open === null || tail.index > 0) open = shift + tail.index;
    // A carriage return is part of a line's end only before its line feed, so the two are seen together.
    at += marks.length - (tail !== null && marks.length > 1 && marks.endsWith("\r") && !window.last ? 1 : 0);
  }
  return { end: view.size, next: view.size, found: false };
}

/** A paragraph longer than a window, gone over once so that its end is known before any of it is given; whether any of
 * it shows. Its text is null where it is all white space. */
async function longFrom(
  view: TextView,
  from: number,
  blank: boolean,
  counted: Decoded,
): Promise<{ readonly text: Long | null; readonly next: number; readonly shows: boolean } | null> {
  let shows = false;
  let first: number | null = null;
  let last = from;
  const end = await endFrom(view, from, blank, (window, to) => {
    const text = view.text(window, 0, to, counted);
    const after = text.trimEnd();
    if (after === "") return;
    shows ||= isVisible(text);
    first ??= window.at + view.unitsOf(text.slice(0, text.length - text.trimStart().length));
    last = window.at + to - view.unitsOf(text.slice(after.length));
  });
  if (end === null) return null;
  const text = first === null ? null : { from: first, to: last, next: end.next, seam: NO_SEAM };
  return { text, next: end.next, shows };
}

// The first window of a piece; each after it is twice the last, up to a whole one. A piece of many short paragraphs is
// full before a whole window is, and the rest of it would be read again by the next.
const FIRST_WINDOW = 65_536;

const structure = (paragraphs: number, active: readonly ActivePart[], unread: readonly Unread[]): DocumentStructure => {
  const facts: DocumentFacts = {
    container: "plain-text",
    pages: null,
    pageBoxes: null,
    paragraphs,
    slides: null,
    shapes: null,
    tables: null,
    sheets: null,
    parts: null,
    pageImages: null,
  };
  return {
    ok: true,
    facts,
    tables: [],
    named: [],
    images: [],
    imagesWhy: null,
    links: [],
    properties: null,
    envelope: [],
    active,
    unread,
  };
};

/** What came of a window: more may be taken, the piece is full, or the source did not give its bytes. */
type Took = "more" | "full" | "lost";

class TextDocument implements TextOpened {
  readonly ok = true;
  readonly head: TextOpened["head"];
  private readonly view: TextView;
  private readonly format: DocumentFormat;
  // What stands between two paragraphs, once the text was begun.
  private between = "\n";
  constructor(view: TextView, format: DocumentFormat) {
    this.view = view;
    this.format = format;
    const { encoding, assumed, headReplaced: replaced, headDisagrees: disagree, head } = view;
    this.head = { title: null, dialect: null, encoding: { encoding, assumed, replaced, disagree }, head };
  }

  async units(state: CursorState | null, budget: PieceBudget | undefined): Promise<TextPiece | DocumentRefusal> {
    const at = state === null ? await this.begin() : this.resume(state);
    if (at === null) return state === null ? sourceUnreadable : refused("cursor-differs");
    const { view } = this;
    const from = readTo(at) * view.width;
    const room = new PieceRoom(budget);
    let took: Took = "more";
    for (let reach = FIRST_WINDOW; took === "more" && at.at < view.size && room.open; reach *= 2)
      took =
        at.long === null
          ? await this.short(at, room, Math.min(WINDOW, reach, Math.max(FIRST_WINDOW, room.bytesLeft)))
          : await this.long(at, at.long, room);
    if (took === "lost") return sourceUnreadable;
    const ended = at.at >= view.size;
    const through = ended ? view.bytes : readTo(at) * view.width;
    const met = await view.disagreeing(from, through);
    if (met === undefined) return sourceUnreadable;
    at.disagree.push(...(met ?? []));
    const encoding: TextEncodingRead = {
      encoding: view.encoding,
      assumed: view.assumed,
      replaced: at.replaced,
      disagree: met && [...at.disagree],
    };
    const totals: DocumentTotals = { paragraphs: at.para, rows: null, words: at.words, setAside: 0, encoding };
    return {
      ok: true,
      units: room.units,
      next: ended ? null : stateOf(at, view.known),
      through,
      total: view.bytes,
      unread: ended ? partlyDecoded(at) : [],
      totals: ended ? totals : null,
    };
  }

  /** The files that stand in the text are found by going over it, once more for each stretch of very many: a stretch
   * begins after so many of them. */
  async structure(stretch: CursorState): Promise<StructureStretch | DocumentStructure | DocumentRefusal> {
    const given = stretch ?? 0;
    if (!isCount(given)) return refused("cursor-differs");
    const { format, view } = this;
    const files = new Files<Extent>(format, given);
    const isMail = format === "text" && (lettersIn(view.head) !== null || opensParts(view.head));
    const letters = isMail ? new Letters(files) : null;
    let last = "";
    let state: CursorState | null = null;
    for (;;) {
      const piece: TextPiece | DocumentRefusal = await this.units(state, undefined);
      if (!piece.ok) return piece;
      for (const { text, place } of piece.units) {
        const words = letters === null ? text : letters.take(text, place);
        if (words === null) continue;
        files.take(place.ref === last || last === "" ? words : `${this.between}${words}`, place);
        last = place.ref;
      }
      if (piece.totals !== null) files.end();
      if (files.full || piece.totals !== null) {
        const active = partsFound(files, ({ ref }) => ref);
        const pictures = picturesFound(files, (place) => place);
        if (piece.totals !== null && !files.full)
          return structure(piece.totals.paragraphs ?? 0, active, [...piece.unread, ...pictures]);
        return { ok: true, lists: { active, unread: pictures }, next: given + files.found.length };
      }
      state = piece.next;
    }
  }

  // Whether the text has a blank line is asked of the whole of it, up to the first.
  private async begin(): Promise<At | null> {
    const { view } = this;
    const end = await endFrom(view, view.start, true);
    if (end === null) return null;
    this.between = end.found ? "\n\n" : "\n";
    const none = { para: 0, seq: 0, given: 0, words: 0, replaced: 0, chars: 0, disagree: [], long: null };
    return { at: view.start, blank: end.found, ...none };
  }

  private resume(state: CursorState): At | null {
    const read = atOf(state, this.view.size);
    if (read === null) return null;
    if (read.encoding !== null) this.view.settle(read.encoding);
    return read.at;
  }

  /** Takes the paragraphs that stand whole in the next window; one that does not and begins it is a long one. */
  private async short(at: At, room: PieceRoom, reach: number): Promise<Took> {
    const { view } = this;
    const window = await view.window(at.at, reach);
    if (window === null) return "lost";
    const { marks, last } = window;
    const separator = at.blank ? blankLine(view.encoding) : /\n/g;
    for (let from = 0; from < marks.length; ) {
      separator.lastIndex = from;
      const found = separator.exec(marks);
      if (found === null && !last) {
        if (from > 0) return "more";
        if (reach < WINDOW) return this.short(at, room, WINDOW);
        const long = await longFrom(view, at.at, at.blank, at);
        if (long === null) return "lost";
        if (long.shows) at.long = long.text;
        else {
          at.at = long.next;
          this.passed(at, long.text !== null, false);
        }
        return "more";
      }
      const to = found?.index ?? marks.length;
      const next = found === null ? marks.length : to + found[0].length;
      const counted: Decoded = { replaced: 0, chars: 0 };
      const text = view.text(window, from, to, counted).trim();
      const units = unitsOf({ kind: "body", place: paraPlace(at.para), text }, at.seq);
      for (const unit of units.slice(at.given)) {
        if (!room.take(unit)) return "full";
        at.words += unit.words;
        at.given++;
      }
      at.at = window.at + next;
      at.replaced += counted.replaced;
      at.chars += counted.chars;
      this.passed(at, text !== "", units.length > 0);
      from = next;
    }
    return "more";
  }

  /** Takes the runs of the part in hand of a long paragraph. A part begins where a run does, whatever piece gives it,
   * so the runs are the same however the document is cut into pieces. */
  private async long(at: At, long: Long, room: PieceRoom): Promise<Took> {
    const { view } = this;
    const window = await view.window(long.from, WINDOW, long.to);
    if (window === null) return "lost";
    const { runs, used, next } = runsOf(view.text(window, 0, window.marks.length), window.last, long.seam);
    const { para, seq } = at;
    const alone = window.last && next.run === 1;
    for (let k = at.given; k < runs.length; k++) {
      const run = runs[k];
      const unit = run && runUnit(run, alone ? null : long.seam.run + k, { seq, para, kind: "body", level: null });
      if (unit) {
        if (!room.take(unit)) return "full";
        at.words += unit.words;
      }
      at.given++;
    }
    if (window.last) {
      at.at = long.next;
      at.long = null;
      this.passed(at, true, true);
    } else {
      at.given = 0;
      at.long = { ...long, from: long.from + view.unitsIn(window, 0, used), seam: next };
    }
    return "more";
  }

  // White space alone is no paragraph; one that shows nothing is a paragraph and no element.
  private passed(at: At, isParagraph: boolean, isElement: boolean): void {
    at.given = 0;
    if (isParagraph) at.para++;
    if (isElement) at.seq++;
  }
}

/** Opens a plain text, a JSON or an XML file. */
export const openText: TextReader = async (file) => {
  const view = TextView.of(file, file.format === "xml" ? "xml" : "text");
  return view instanceof TextView ? new TextDocument(view, file.format) : view;
};
