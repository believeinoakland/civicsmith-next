// An office or OpenDocument package's copy. Where a passage stands in the markup is not worked out here a second time:
// a probe is made of the file in which every word-bearing text is a name of its own, `found/formats` reads it, and the
// names it gives at each place say which texts that place is. A place can then never be taken for another by a count
// that differs from the reader's. Cells are found by their address (`cells.ts`).

import { readSheets, unitKinds } from "@civicsmith/found-formats";
import { corePropertiesPart } from "@civicsmith/found-formats-container";
import {
  type CanonicalExtent,
  canonicalExtent,
  type Extent,
  extentsBeside,
  type SheetCellExtent,
  type SheetRangeExtent,
} from "@civicsmith/found-passages";
import type { LeftOut } from "../contract.ts";
import { clearWorkbook, strayParts } from "./beside-cells.ts";
import { isCalled } from "./called.ts";
import {
  type CellRange,
  type Cuts,
  cellsWithin,
  forgetUnused,
  readRange,
  readSheetsOf,
  removeCells,
  sheetsOf,
  tellingOf,
} from "./cells.ts";
import { keyOf, type Lost, lettersOf } from "./formulas.ts";
import { Drawings, PICTURE_OR_DRAWING } from "./office-drawings.ts";
import { dropParts, dropWritten, ownWords, propertyParts } from "./office-parts.ts";
import {
  blackPictures,
  hashesOf,
  pictureHashes,
  provePictures,
  renameParts,
  stripPictures,
} from "./office-pictures.ts";
import { clearTelling, without } from "./office-telling.ts";
import { forgetWriters } from "./office-writers.ts";
import { type OfficeFormat, Parts, UNPACKED_MOST } from "./package.ts";
import type { Asked } from "./places.ts";
import { digestOf } from "./platform.ts";
import {
  isWithout,
  type Piece,
  pieceWeight,
  placesOf,
  type Reading,
  readPieces,
  type Stretch,
  stretchesIn,
} from "./reading.ts";
import { HELD_MOST, noPlace, Room, unlike, unproven, unreadable } from "./refusal.ts";
import { bothStood, type Copy, type Folded, fold, type LeftOuts, MARK, Passages, StillShown } from "./words.ts";
import {
  type Attr,
  bare,
  Edits,
  type Element,
  escapeXml,
  expand,
  Ints,
  type Markup,
  type Text,
  textOf,
  valueOf,
} from "./xml.ts";
import { type Member, writeZip } from "./zip.ts";

// ---- the words of a package ----

/** A text or an attribute that may hold words: where it stands, and the paragraph it is of. */
interface Word {
  readonly from: number;
  readonly to: number;
  /** How many characters of it show. */
  readonly size: number;
  /** The paragraph, by its place among its part's elements, or -1. */
  readonly group: number;
  /** The element its text stands in, or whose attribute it is, likewise. */
  readonly own: number;
  readonly attribute: boolean;
  /** Whether a reader may be shown it as a word; any other is told by no name of its own. */
  readonly role: boolean;
  /** Whether it has a name of its own in a probe: one of signs alone keeps them. */
  readonly named: boolean;
  /** Its text holds codes beside its words, a sheet's header's, so that it goes whole or not at all. */
  readonly whole: boolean;
  /** Deleted with changes tracked: in the file, and no longer what it says. */
  readonly deleted: boolean;
}

const OF_WORD = 6;
const [ATTRIBUTE, ROLE, NAMED, WHOLE, DELETED] = [1, 2, 4, 8, 16] as const;

/** Every word of a package, by a number each, those of a part one after another. What one says is not held but read
 *  from its part again (`saysOf`), but for the signs of a word that has no name. */
class Words {
  readonly room: Room;
  private readonly held: Ints;
  private readonly signs = new Map<number, string>();
  /** The parts that hold any, in order, each with its first word's number and the number past its last. */
  readonly parts: { readonly name: string; readonly from: number; to: number }[] = [];
  constructor(room: Room) {
    this.room = room;
    this.held = new Ints(room);
  }

  get length(): number {
    return this.held.length / OF_WORD;
  }

  add(part: string, w: Omit<Word, "size" | "named">, says: string): void {
    const named = w.role && /[\p{L}\p{N}]/u.test(says);
    const shown = bare(says);
    if (w.role && !named) {
      this.room.take(SIGNS_WEIGHT + 2 * shown.length);
      this.signs.set(this.length, shown);
    }
    let last = this.parts.at(-1);
    if (last?.name !== part) this.parts.push((last = { name: part, from: this.length, to: 0 }));
    const flags =
      (w.attribute ? ATTRIBUTE : 0) |
      (w.role ? ROLE : 0) |
      (named ? NAMED : 0) |
      (w.whole ? WHOLE : 0) |
      (w.deleted ? DELETED : 0);
    for (const n of [w.from, w.to, shown.length, w.group, w.own, flags]) this.held.push(n);
    last.to = this.length;
  }

  at(i: number): Word {
    const own = (what: number): number => this.held.at(i * OF_WORD + what);
    const flags = own(5);
    return {
      from: own(0),
      to: own(1),
      size: own(2),
      group: own(3),
      own: own(4),
      attribute: (flags & ATTRIBUTE) !== 0,
      role: (flags & ROLE) !== 0,
      named: (flags & NAMED) !== 0,
      whole: (flags & WHOLE) !== 0,
      deleted: (flags & DELETED) !== 0,
    };
  }

  /** The signs a word is, where it is nothing else and a reader may be shown it. */
  signsOf(i: number): string | undefined {
    return this.signs.get(i);
  }

  /** The part a word is of. */
  partOf(i: number): (typeof this.parts)[number] | undefined {
    let [lo, hi] = [0, this.parts.length - 1];
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      const part = this.parts[mid]!;
      if (i < part.from) hi = mid - 1;
      else if (i >= part.to) lo = mid + 1;
      else return part;
    }
    return undefined;
  }

  /** Whether two words, or what is no word, are of one paragraph. */
  areTogether(i: number, k: number): boolean {
    const [a, b] = [this.partOf(i), this.partOf(k)];
    return a === b && (a === undefined || this.held.at(i * OF_WORD + 3) === this.held.at(k * OF_WORD + 3));
  }
}

/** What a word of signs alone weighs in memory beside them, in bytes about. */
const SIGNS_WEIGHT = 100;

/** What a word says, in the markup of its part. */
const saysOf = (m: Markup, w: Word): string => (w.attribute ? expand(m.source.slice(w.from, w.to)) : textOf(m, w));

const PROPERTIES = new Set<string>([corePropertiesPart, "docProps/app.xml", "docProps/custom.xml", "meta.xml"]);
const PARAGRAPH = new Set(["p", "h", "si", "is", "pt", "title", "desc"]);
const WORD_TEXT = new Set(["t", "delText", "text", "pt", "v"]);
const WORD_ATTRIBUTES: Readonly<Record<string, readonly string[]>> = {
  docPr: ["descr", "title"],
  cNvPr: ["descr", "title"],
  tblPr: ["descr", "title"],
  tblCaption: ["val"],
  tblDescription: ["val"],
  shape: ["alt", "title"],
  textpath: ["string"],
};

/** The store of the strings a workbook's cells show. */
const STRINGS = "xl/sharedStrings.xml";

const HEADER = /^(?:odd|even|first)(?:Header|Footer)$/;

const visible = (s: string): boolean => /[\p{L}\p{N}\p{P}\p{S}]/u.test(s);

const ancestor = (e: Element | null, test: (e: Element) => boolean): Element | null => {
  for (let x = e; x; x = x.parent) if (test(x)) return x;
  return null;
};

const numberOf = (e: Element | null): number => e?.index ?? -1;

const [IN_DELETION, IN_ALOUD, IN_STRING, IN_ODF_TEXT, IN_ODF_CELL, IN_UNSHOWN_CELL, IN_LINKED] = [
  1, 2, 4, 8, 16, 32, 64,
] as const;
/** What stands in a cell of an OpenDocument sheet and is not the cell's own text: a note, a shape. */
const NOT_THE_CELLS = /^(?:annotation|frame|custom-shape|rect|text-box|shapes)$/;
const ODF_CELL = /^(?:covered-)?table-cell$/;
/** The attributes that state a cell's value, and which of them by its type. */
const ODF_VALUES = ["value", "date-value", "time-value", "boolean-value", "string-value"];
const ODF_VALUE: Readonly<Record<string, string>> = {
  ...{ float: "value", percentage: "value", currency: "value", date: "date-value", time: "time-value" },
  ...{ boolean: "boolean-value", string: "string-value" },
};

/** The attribute a cell of an OpenDocument sheet is shown by, in the place of its text, or null. */
function valueShown(m: Markup, cell: Element): string | null {
  const stated = new Set(cell.attrs.map(({ name }) => name.slice(name.indexOf(":") + 1)));
  if (!ODF_VALUES.some((one) => stated.has(one)) || valueOf(m, cell, "calcext:value-type") === "error") return null;
  const own = ODF_VALUE[valueOf(m, cell, "office:value-type") ?? ""];
  return own !== undefined && stated.has(own) ? own : (ODF_VALUES.find((one) => stated.has(one)) ?? null);
}

/** What each element of a markup stands in, told in one pass over them: asked of each by itself, a few thousand that
 *  stand in one another would be gone up again and again. */
class Above {
  /** By an element's number, the paragraph it is or stands in, or -1. */
  private readonly paragraphs: Int32Array;
  private readonly flags: Uint8Array;
  private readonly room: Room;
  constructor(m: Markup, room: Room) {
    this.room = room;
    room.take(5 * m.elements.length);
    this.paragraphs = new Int32Array(m.elements.length);
    this.flags = new Uint8Array(m.elements.length);
    for (const e of m.elements) {
      const { index, local, name } = e;
      const parent = numberOf(e.parent);
      let flags = parent < 0 ? 0 : this.flags[parent]!;
      if (name === "text:deletion") flags |= IN_DELETION;
      if (local === "rPh") flags |= IN_ALOUD;
      if (local === "is") flags |= IN_STRING;
      if (name === "text:p" || name === "text:h") flags |= IN_ODF_TEXT;
      // What a workbook keeps of the cells of another is written as a sheet is, and shown to nobody.
      if (local === "dde-link") flags |= IN_LINKED;
      if (ODF_CELL.test(local)) {
        if ((flags & IN_LINKED) === 0) flags |= IN_ODF_CELL;
        if ((flags & IN_LINKED) !== 0 || valueShown(m, e) !== null) flags |= IN_UNSHOWN_CELL;
      } else if (NOT_THE_CELLS.test(local)) flags &= ~(IN_ODF_CELL | IN_UNSHOWN_CELL);
      this.flags[index] = flags;
      this.paragraphs[index] = PARAGRAPH.has(local) ? index : parent < 0 ? -1 : this.paragraphs[parent]!;
    }
  }

  /** The number of the paragraph an element is or stands in, or -1. */
  paragraphOf(e: Element | null): number {
    return e ? this.paragraphs[e.index]! : -1;
  }

  /** The same, or its own number where it stands in none. */
  groupOf(e: Element | null): number {
    const paragraph = this.paragraphOf(e);
    return paragraph < 0 ? numberOf(e) : paragraph;
  }

  is(e: Element | null, what: number): boolean {
    return e !== null && (this.flags[e.index]! & what) !== 0;
  }

  /** Gives back what it weighs. */
  done(): void {
    this.room.give(5 * this.paragraphs.length);
  }
}

/** What a text is: a word a reader may be shown; one that a workbook's cells show, which are found by their address and
 *  not by the probe; one that stands in a cell and is not what it shows; or another. */
type Role = "word" | "cell" | "unshown" | "other";

function roleOf(format: OfficeFormat, part: string, t: Text, above: Above): Role {
  const local = t.in?.local ?? "";
  if (format === "odt" || format === "ods" || format === "odp") {
    if (!/(?:^|\/)(?:content|styles)\.xml$/.test(part)) return "other";
    if (local === "title" || local === "desc") return t.in?.name.startsWith("svg:") ? "word" : "other";
    if (!above.is(t.in, IN_ODF_TEXT)) return "other";
    if (format !== "ods" || part !== "content.xml") return "word";
    return above.is(t.in, IN_UNSHOWN_CELL) ? "unshown" : above.is(t.in, IN_ODF_CELL) ? "cell" : "word";
  }
  if (format === "xlsx") {
    if (HEADER.test(local)) return "word";
    const sheet = /^xl\/worksheets\//.test(part);
    // How a cell's words are said aloud is written beside them, and no reader gives it.
    if (above.is(t.in, IN_ALOUD)) return "other";
    if (sheet && (local === "v" || above.is(t.in, IN_STRING))) return "cell";
    if (part === STRINGS) return "cell";
    if (sheet) return "other";
  }
  if (!WORD_TEXT.has(local)) return "other";
  // A chart's kept figures are words of its picture; a `v` anywhere else is a program's own.
  if ((local === "v" || local === "pt") && !/chart/i.test(part)) return "other";
  return "word";
}

// Adds the words of one part, and names each in `probe`.
function addWords(format: OfficeFormat, name: string, m: Markup, words: Words, probe: Edits): void {
  if (PROPERTIES.has(name) || isPlumbing(name)) return;
  const add = (w: Omit<Word, "size" | "named">, says: string): void => {
    const i = words.length;
    words.add(name, w, says);
    if (words.at(i).named) probe.name(w.from, w.to, i);
  };
  const above = new Above(m, words.room);
  for (const t of m.texts) {
    const says = textOf(m, t);
    if (!visible(says)) continue;
    const role = roleOf(format, name, t, above);
    const own = t.in;
    // A cell's is never told by a name. Another that stands in no paragraph is beside no word.
    if (role === "cell" || role === "unshown" || (role === "other" && above.paragraphOf(own) < 0)) continue;
    add(
      {
        from: t.from,
        to: t.to,
        group: above.groupOf(own),
        own: numberOf(own),
        attribute: false,
        role: role === "word",
        whole: HEADER.test(own?.local ?? ""),
        deleted: own?.local === "delText" || above.is(own, IN_DELETION),
      },
      says,
    );
  }
  above.done();
  for (const e of m.elements) {
    const said = WORD_ATTRIBUTES[e.local];
    if (!said) continue;
    for (const a of e.attrs) {
      const says = expand(m.source.slice(a.from, a.to));
      if (said.includes(a.name.slice(a.name.indexOf(":") + 1)) && visible(says))
        add(
          {
            ...{ from: a.from, to: a.to, group: e.index, own: e.index, attribute: true },
            ...{ role: true, whole: false, deleted: false },
          },
          says,
        );
    }
  }
}

const isPlumbing = (name: string): boolean =>
  name === "[Content_Types].xml" || name.endsWith(".rels") || name === "META-INF/manifest.xml";

const TOKEN = /qz([0-9a-z]{5})zq/g;
const tokenOf = (i: number): string => `qz${i.toString(36).padStart(5, "0")}zq`;

/** Which words each element of a reading is made of, in order, each with where it stands among the characters of the
 *  element that show; and which elements each word is in. */
class Making {
  private readonly held: Ints;
  private readonly starts: Ints;
  private readonly room: Room;
  /** By a word's number, the last of its places in `held` and, by a place, the one before it; each and 1. */
  private last: Int32Array | null = null;
  private before: Int32Array | null = null;
  constructor(room: Room) {
    this.held = new Ints(room);
    this.starts = new Ints(room);
    this.room = room;
  }

  /** Begins an element. */
  begin(): void {
    this.starts.push(this.held.length);
  }

  add(word: number, from: number, to: number): void {
    for (const n of [word, from, to]) this.held.push(n);
  }

  /** How many elements there are. */
  get length(): number {
    return this.starts.length;
  }

  private one(i: number): { readonly word: number; readonly from: number; readonly to: number } {
    return { word: this.held.at(i), from: this.held.at(i + 1), to: this.held.at(i + 2) };
  }

  /** The words of the `piece`th element. */
  *in(piece: number): Generator<{ readonly word: number; readonly from: number; readonly to: number }> {
    const end = piece + 1 < this.starts.length ? this.starts.at(piece + 1) : this.held.length;
    for (let i = this.starts.at(piece); i < end; i += 3) yield this.one(i);
  }

  /** The words of all of them. */
  *words(): Generator<number> {
    for (let i = 0; i < this.held.length; i += 3) yield this.held.at(i);
  }

  /** Where a word stands in each element that it is in. */
  *of(word: number, count: number): Generator<Stretch> {
    if (!this.last || !this.before) {
      this.room.take(4 * (count + this.held.length / 3));
      [this.last, this.before] = [new Int32Array(count), new Int32Array(this.held.length / 3)];
      for (let k = 0; k < this.before.length; k++) {
        const w = this.held.at(3 * k);
        this.before[k] = this.last[w] ?? 0;
        this.last[w] = k + 1;
      }
    }
    for (let k = this.last[word] ?? 0; k > 0; k = this.before[k - 1]!) {
      const { from, to } = this.one(3 * (k - 1));
      yield { piece: this.pieceAt(3 * (k - 1)), from, to };
    }
  }

  private pieceAt(place: number): number {
    let [lo, hi] = [0, this.starts.length - 1];
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (this.starts.at(mid) <= place) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
}

/** The words of a package, and the ZIP of it with each replaced by a name of its own. */
interface Probe {
  readonly words: Words;
  /** `null` once it was read. */
  bytes: Uint8Array | null;
}

// Goes through every part of the package once, and finds one that is damaged before anything is made of it.
async function probeOf(format: OfficeFormat, parts: Parts): Promise<Probe> {
  const words = new Words(parts.room);
  const members: Member[] = [];
  let unpacked = 0;
  let weight = 0;
  for (const name of parts.names()) {
    unpacked += parts.size(name);
    if (unpacked > UNPACKED_MOST) throw unreadable("too_large");
    const edits = new Edits(parts.room, tokenOf);
    const member = parts.isMarkup(name)
      ? (await parts.read(name, (m) => {
          addWords(format, name, m, words, edits);
          return parts.tried(name, m, edits);
        }))!
      : await parts.withBytes(name, () => parts.tried(name, null, edits));
    if (edits.any) {
      parts.room.take(member.data.length);
      weight += member.data.length;
    }
    edits.done();
    members.push(member);
  }
  const bytes = writeZip(members);
  parts.room.take(bytes.length);
  parts.room.give(weight);
  return { words, bytes };
}

// The probe read as the original was. The two readings must be of the same elements at the same places, or nothing here
// can be placed.
async function readProbe(
  format: OfficeFormat,
  probe: Probe,
  kinds: readonly Piece["kind"][],
  room: Room,
  yieldNow: (() => unknown) | undefined,
  places?: ReadonlySet<CanonicalExtent>,
): Promise<{ readonly made: Making; readonly envelope: ReadonlyMap<CanonicalExtent, readonly number[]> }> {
  const { words } = probe;
  const bytes = probe.bytes!;
  probe.bytes = null;
  const made = new Making(room);
  const read = await readPieces(
    bytes,
    format,
    null,
    yieldNow,
    room,
    (p) => {
      if (kinds[made.length] !== p.kind) throw unproven("copy_differs");
      made.begin();
      // The reader sets some spacing aside, so a place in its text is counted in the characters that show.
      let shown = 0;
      let at = 0;
      let last = -1;
      // A text of signs alone keeps them, since a reader may give none of a paragraph that is nothing else. It is found
      // between the names around it, among the texts of their paragraphs.
      const signs = (gap: string, next: number): void => {
        const between = bare(gap);
        let i = 0;
        const [from, to] = [last < 0 ? firstOf(words, next) : last + 1, next < 0 ? words.length : next];
        // What ends a part given whole, as a slide's layout is, may be in a paragraph of its own.
        const part = next < 0 && p.kind === "master-text" ? words.partOf(last) : null;
        for (let w = from; w < to && i < between.length; w++) {
          const isOfThese = words.areTogether(w, last) || words.areTogether(w, next) || words.partOf(w) === part;
          if (!isOfThese) {
            if (next < 0) break;
            continue;
          }
          const says = words.signsOf(w);
          const found = says === undefined ? -1 : between.indexOf(says, i);
          if (says === undefined || found < 0) continue;
          made.add(w, shown + found, shown + found + says.length);
          i = found + says.length;
        }
        shown += between.length;
      };
      for (const m of p.text.matchAll(TOKEN)) {
        const word = Number.parseInt(m[1]!, 36);
        // The file's own words may be written as a name is.
        if (word >= words.length) continue;
        signs(p.text.slice(at, m.index), word);
        const { size } = words.at(word);
        made.add(word, shown, shown + size);
        shown += size;
        last = word;
        at = m.index + m[0].length;
      }
      if (last >= 0) signs(p.text.slice(at), -1);
    },
    places,
  );
  room.give(bytes.length);
  if (made.length !== kinds.length) throw unproven("copy_differs");
  // An item is known by its place alone: the reader may give the two readings' items in different orders.
  const envelope = new Map(
    [...read.envelope].map(([at, text]) => [at, [...text.matchAll(TOKEN)].map((m) => Number.parseInt(m[1]!, 36))]),
  );
  return { made, envelope };
}

// The first text of the paragraph a text is of.
const firstOf = (words: Words, of: number): number => {
  let i = of;
  while (i > 0 && words.areTogether(i - 1, of)) i--;
  return i;
};

// ---- the copy ----

/** What a text held to be compared weighs, in bytes about, beside its letters. */
const SAID_WEIGHT = 40;
/** The longest text held as it is, in place of a digest of it. */
const AS_IT_IS = 64;

// A text to be compared: itself, in a string of its own, or a digest of a longer one.
const saidOf = async (text: string): Promise<string> =>
  text.length > AS_IT_IS ? digestOf(text) : (JSON.parse(JSON.stringify(text)) as string);

/** Characters of a word to be taken out, counted among those of it that show: from the first of them or, with -1, from
 *  its beginning; up to the last of them or, with -1, to its end. */
type Taken = readonly [from: number, to: number];
type Cut = ReadonlyMap<number, readonly Taken[]>;

/** What one stretch taken out weighs in memory, in bytes about. */
const TAKEN_WEIGHT = 150;

/** Stretches by a number, their weight taken from `room`. */
class Stretches<T> extends Map<number, T[]> {
  private readonly room: Room;
  constructor(room: Room) {
    super();
    this.room = room;
  }
  add(number: number, one: T): void {
    this.room.take(TAKEN_WEIGHT);
    const list = this.get(number);
    if (list) list.push(one);
    else this.set(number, [one]);
  }
}

const isOfCells = (extent: Extent): extent is SheetCellExtent | SheetRangeExtent =>
  extent.kind === "sheet-cell" || (extent.kind === "sheet-range" && extent.run === undefined);

/** Whether a place is told by the text it covers, and not by an address, a picture or a name. */
const isInText = (extent: Extent): boolean =>
  !["envelope", "document", "sheet-cell", "sheet-range"].includes(extent.kind) &&
  !(extent.kind === "image" && extent.part !== undefined);

/** Whether the document shows a text to none that reads it as it is: a remark, a deletion, a note, what is hidden. */
const isAside = ({ kind, hidden }: Piece): boolean => hidden || unitKinds[kind].says === "envelope";

/** A redacted copy of an office or OpenDocument package, proved. */
export async function redactOffice(
  bytes: Uint8Array,
  format: OfficeFormat,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
  allow: boolean,
  yieldNow: (() => unknown) | undefined,
): Promise<Copy> {
  const whole = new Room(HELD_MOST);
  passages.within(whole);
  // What the copy is made with is let go of before it is proved.
  const made = await whole.within((room) => copyOf(bytes, format, asked, passages, leftOut, { whole, room }, yieldNow));
  const { said, kinds, cutPieces, texts, cells, kept, lost, isKept } = made;
  // The copy is read as any file is read, and every element of it held against the original's.
  const still = new StillShown(passages);
  let before: string | null = null;
  const shown: Folded[] = [];
  const copied: Piece["kind"][] = [];
  let next = 0;
  // A workbook's header that is a mark alone has no word, and its reader gives none for it.
  const isGone = (piece: number): boolean => {
    const list = cutPieces.get(piece);
    return list !== undefined && /^(?:header|footer)$/.test(kinds[piece]!) && isWithout(texts.get(piece)!, list, MARK);
  };
  const hold = async (p: Piece): Promise<void> => {
    copied.push(p.kind);
    // What may stand in sight may not in a comment, a deleted text or a hidden sheet.
    const own = passages.standing(p.text, isAside(p));
    const joined = isAside(p) ? null : Passages.across(before, p.text);
    if (!isAside(p)) before = p.text.length <= TAKEN_WEIGHT ? p.text : null;
    const stops = still.note(p.place, joined === null ? own : bothStood(own, passages.standing(joined)));
    if (stops !== null) whole.take(TAKEN_WEIGHT * (1 + stops.length));
    if ((allow || !stops?.length) && passages.isIn(p.text)) {
      const text = fold(p.text);
      whole.take(3 * text.letters.length);
      shown.push(text);
    }
    if (!isKept(p)) return;
    while (said[next] === null || (isGone(next) && !p.text.includes(MARK))) next++;
    const piece = next++;
    const list = cutPieces.get(piece);
    if (kinds[piece] !== p.kind) throw unproven("copy_differs");
    // A box that shows a cell says what its cell does.
    if (cells.length > 0 && p.kind === "text-box" && bare(p.text) === MARK) return;
    if (list ? !isWithout(texts.get(piece)!, list, p.text) : said[piece] !== (await saidOf(p.text)))
      throw unproven("copy_differs");
  };
  const read = await readPieces(made.bytes, format, null, yieldNow, whole, hold).catch((e: unknown) => {
    throw unlike(e);
  });
  if (said.slice(next).some((one, i) => one !== null && !isGone(next + i))) throw unproven("copy_differs");
  if (cells.length) await proveCells(made.bytes, bytes, cells, kept, lost);
  // Where a passage is shown and may not be, there is no copy whatever its cells state.
  const proof = { kinds: copied, shown: still.stops(allow) ? null : shown };
  await whole.within((room) => proveHidden(made.bytes, format, proof, passages, room, yieldNow));
  return {
    bytes: made.bytes,
    stillShown: still.settled(allow),
    unread: unreadPictures(read.images && [...read.images, ...unlisted(read.images, made.others)], made.black),
  };
}

/** A copy with what the proof holds it against. */
interface Made {
  readonly bytes: Uint8Array;
  /** The kind of each element the file's reader is shown, by its number. */
  readonly kinds: readonly Piece["kind"][];
  /** What tells each one's text from any other, `null` for one that is held cell by cell. */
  readonly said: readonly (string | null)[];
  /** Whether an element is held by what it says. */
  readonly isKept: (p: Piece) => boolean;
  /** What is taken out of one, counted among its characters that show; and those characters, of each such. */
  readonly cutPieces: ReadonlyMap<number, readonly Stretch[]>;
  readonly texts: ReadonlyMap<number, string>;
  readonly cells: readonly CellRange[];
  /** What those of them say of which a part stays. */
  readonly kept: Cuts;
  /** The cells that lost what their formulas gave. */
  readonly lost: Lost | null;
  /** The hashes of the pictures that are now black. */
  readonly black: ReadonlySet<string>;
  /** Those of the rest, wherever in the package they stand: a reader lists those of its pictures' folder alone. */
  readonly others: ReadonlySet<string>;
}

// Makes the copy. What is held to its end is taken from `whole`, and all else from `room` within it.
async function copyOf(
  bytes: Uint8Array,
  format: OfficeFormat,
  asked: readonly Asked[],
  passages: Passages,
  leftOut: LeftOuts,
  { whole, room }: { readonly whole: Room; readonly room: Room },
  yieldNow: (() => unknown) | undefined,
): Promise<Made> {
  const parts = new Parts(bytes, room);
  const probe = await probeOf(format, parts);
  const { words } = probe;
  const locked = await parts.read("META-INF/manifest.xml", (m) =>
    m.elements.some((e) => e.local === "encryption-data"),
  );
  if (locked) throw unreadable("encrypted");
  const places = new Set<CanonicalExtent>();
  // A sheet with cells removed is held cell by cell, and its charts have lost what they kept of them.
  const emptied = new Set<string>();
  for (const { place } of asked) {
    if (place.at !== "extent") continue;
    if (place.extent.kind === "envelope") places.add(canonicalExtent(place.extent));
    if (isOfCells(place.extent)) emptied.add(place.extent.sheet);
  }
  const ranges = asked.flatMap(({ place, index }) =>
    place.at === "extent" && isOfCells(place.extent) ? [readRange(place.extent, index)] : [],
  );
  const isBook = format === "xlsx" || format === "ods";
  const telling = isBook && ranges.length > 0 ? await tellingOf(bytes, format, parts, ranges) : null;
  for (const { sheet } of telling?.lost.areas ?? []) emptied.add(sheet);
  const isKept = (p: Piece): boolean =>
    emptied.size === 0 ||
    !(p.kind === "graphic-text" || (p.place.kind === "sheet-range" && emptied.has(p.place.sheet)));

  // What a reader is shown is not held whole: only the elements a place is in, and what tells each of the others.
  parts.release();
  const found = new Map<number, Stretch[]>();
  const named = new Map<number, Piece>();
  const kinds: Piece["kind"][] = [];
  const said: (string | null)[] = [];
  // Every element is asked of the places on its own paragraph, table or slide alone, or many places in a long document
  // would each be set against all of it.
  const inText = asked.flatMap(({ place, index }) =>
    place.at === "extent" && isInText(place.extent) ? [{ extent: place.extent, index }] : [],
  );
  const beside = extentsBeside(inText.map(({ extent }) => extent));
  const look = async (p: Piece): Promise<void> => {
    const piece = kinds.length;
    kinds.push(p.kind);
    const near = new Set(inText.length > 0 ? placesOf(p).flatMap((extent) => beside(extent)) : []);
    for (const at of [...near].sort((a, b) => a - b)) {
      const { extent, index } = inText[at]!;
      const here = stretchesIn(p, piece, extent);
      if (!here.length) continue;
      if (!named.has(piece)) room.take(pieceWeight(p));
      named.set(piece, p);
      room.take(TAKEN_WEIGHT * here.length);
      found.set(index, (found.get(index) ?? []).concat(here));
    }
    const text = isKept(p) ? await saidOf(p.text) : null;
    whole.take(SAID_WEIGHT + 2 * (text?.length ?? 0));
    said.push(text);
  };
  const { images, envelope } = await readPieces(bytes, format, null, yieldNow, room, look, places);
  const { made, envelope: naming } = await readProbe(format, probe, kinds, room, yieldNow, places);

  // What each place asks: stretches of words, cells, pictures, properties.
  const cut = new Stretches<Taken>(room);
  // By an element's number, what is taken out of it, counted among its characters that show.
  const cutPieces = new Stretches<Stretch>(whole);
  const cells: CellRange[] = [];
  const pictures = new Map<string, number>();
  const properties = new Map<number, string>();
  // A word that goes whole goes out of each element the reader gives it as.
  const cutWhole = (word: number): void => {
    cut.add(word, [-1, -1]);
    for (const s of made.of(word, words.length)) cutPieces.add(s.piece, s);
  };
  for (const { place, index } of asked) {
    if (place.at === "metadata") {
      properties.set(index, place.field);
      continue;
    }
    if (place.at !== "extent") throw noPlace("place_kind", index);
    const { extent, chars } = place;
    if (extent.kind === "envelope" && extent.item === "core-property") {
      properties.set(index, extent.name ?? "");
      continue;
    }
    if (extent.kind === "image" && extent.part !== undefined) {
      pictures.set(extent.part, index);
      continue;
    }
    if (isOfCells(extent)) {
      if (chars && extent.kind !== "sheet-cell") throw noPlace("place_kind", index);
      cells.push({ ...readRange(extent, index), ...(chars ? { chars } : {}) });
      continue;
    }
    if (extent.kind === "envelope") {
      const at = canonicalExtent(extent);
      const text = envelope.get(at);
      if (text === undefined) throw noPlace("place_absent", index);
      if (chars) throw noPlace("place_kind", index);
      const names = naming.get(at);
      if (!names) throw unproven("copy_differs", index);
      if (!names.length) throw noPlace("place_empty", index);
      passages.add(index, text);
      for (const w of names) cutWhole(w);
      continue;
    }
    if (!isInText(extent)) throw noPlace("place_kind", index);
    let here = found.get(index) ?? [];
    if (!here.length) throw noPlace("place_absent", index);
    if (chars) here = narrowed(here, chars, named, extent, index);
    for (const s of here) {
      const { text } = named.get(s.piece)!;
      passages.add(index, text.slice(s.from, s.to));
      const [a, b] = [bare(text.slice(0, s.from)).length, bare(text.slice(0, s.to)).length];
      let any = false;
      for (const m of made.in(s.piece)) {
        const from = Math.max(a, m.from);
        const to = Math.min(b, m.to);
        if (from >= to) continue;
        any = true;
        if (chars && words.at(m.word).whole) throw noPlace("place_kind", index);
        // The spacing at a text's ends goes with a passage that runs on past it.
        cut.add(m.word, [a < m.from ? -1 : from - m.from, b > m.to ? -1 : to - m.from]);
      }
      if (!any) throw unproven("part_unread", index);
      cutPieces.add(s.piece, { piece: s.piece, from: a, to: b });
    }
  }

  // Which pictures go is told while the parts are as the file has them.
  for (const [part, index] of pictures) {
    if (!images?.some((i) => i.part === part)) throw noPlace("place_absent", index);
    passages.unread(index);
  }
  const drawings = pictures.size || cut.size ? await Drawings.of(format, parts, pictures.size > 0) : null;
  const standIns = (await drawings?.besideWords(textsCut(words, cut))) ?? new Set<string>();
  const hashed = pictures.size || standIns.size ? await pictureHashes(parts) : new Map<string, string>();
  const marked = new Map(
    [...hashed].flatMap(([name, hash]) => {
      const index = pictures.get(hash);
      return index === undefined ? [] : [[name, index] as const];
    }),
  );
  const pictured = await drawings?.blacken(marked, standIns, hashed);
  const [black, strays] = [new Set(pictured?.black), new Set(pictured?.strays)];

  // What no place names goes with what stands beside it.
  room.take(words.length);
  const told = new Uint8Array(words.length);
  for (const w of made.words()) told[w] = 1;
  const known = new Known(parts, words, told);
  await cutParts(parts, words, cut, told, cutWhole, leftOut);

  let kept: Cuts = new Map();
  if (cells.length) {
    for (const name of await strayParts(format, parts)) strays.add(name);
    const sheets = await sheetsOf(format, parts);
    const { gone, cuts } = await cellsWithin(bytes, cells);
    for (const p of gone) for (const text of p.texts) passages.add(p.place, text);
    if (!telling) throw unproven("part_unread");
    kept = await removeCells(telling, format, parts, sheets, cells, cuts, leftOut);
  } else await forgetUnused(format, parts);
  await blackPictures(format, parts, black, marked);
  if ([...black].some((name) => !marked.has(name))) leftOut.add("drawings");
  await removeProperties(format, parts, properties, passages, leftOut);
  await dropParts(format, parts, strays, leftOut);
  if (telling) await clearWorkbook(format, parts, telling.isClean, leftOut);
  await dropWritten(parts, leftOut);
  await forgetWriters(parts, leftOut);
  await stripPictures(parts, passages, leftOut);
  await renameParts(parts, black, passages, leftOut);
  await clearHidden(format, parts, known, passages, leftOut);

  const out = await parts.zip();
  const hashes = await hashesOf(parts, black);
  const others = await hashesOf(
    parts,
    new Set(parts.names().filter((n) => PICTURE_OR_DRAWING.test(n) && !black.has(n))),
  );
  parts.release();
  const texts = await textsOf(bytes, format, cutPieces, named, whole, yieldNow);
  return {
    bytes: out,
    kinds,
    said,
    isKept,
    cutPieces,
    texts,
    cells,
    kept,
    lost: telling?.lost ?? null,
    black: hashes,
    others,
  };
}

// The elements whose texts are cut, by their parts: a drawing's description stands in none of its forms.
function textsCut(words: Words, cut: Cut): ReadonlyMap<string, readonly number[]> {
  const out = new Map<string, number[]>();
  for (const i of cut.keys()) {
    const w = words.at(i);
    if (w.attribute || w.own < 0) continue;
    const { name } = words.partOf(i)!;
    const those = out.get(name);
    if (those) those.push(w.own);
    else out.set(name, [w.own]);
  }
  return out;
}

// The characters that show of each element that anything is taken out of. Those no place is in were not held when the
// file was read, so it is read again where there are any.
async function textsOf(
  bytes: Uint8Array,
  format: OfficeFormat,
  cut: ReadonlyMap<number, unknown>,
  named: ReadonlyMap<number, Piece>,
  room: Room,
  yieldNow: (() => unknown) | undefined,
): Promise<ReadonlyMap<number, string>> {
  const out = new Map<number, string>();
  const add = (piece: number, text: string): void => {
    room.take(SAID_WEIGHT + 2 * text.length);
    out.set(piece, bare(text));
  };
  for (const [piece, { text }] of named) if (cut.has(piece)) add(piece, text);
  if ([...cut.keys()].every((piece) => out.has(piece))) return out;
  let piece = 0;
  await readPieces(bytes, format, null, yieldNow, room, ({ text }) => {
    if (cut.has(piece) && !out.has(piece)) add(piece, text);
    piece++;
  });
  return out;
}

// Those of these pictures that the reader did not list, told as it tells one.
const unlisted = (
  images: NonNullable<Reading["images"]>,
  hashes: ReadonlySet<string>,
): NonNullable<Reading["images"]> => {
  const listed = new Set<string>(images.map(({ part }) => part));
  return [...hashes]
    .filter((part) => !listed.has(part))
    .map((part) => ({ ref: `image ${part.slice(0, 12)}`, part: part as (typeof images)[number]["part"] }));
};

// The pictures of the copy that no place named: words in one are not read here.
export const unreadPictures = (images: Reading["images"], black: ReadonlySet<string>): readonly Extent[] =>
  images === null
    ? [{ kind: "document", ref: "document" }]
    : images.filter((i) => !black.has(i.part)).map(({ ref, part }) => ({ kind: "image", ref, part }));

// Where the `n`th character that shows stands in `s`; its end where it has fewer.
function nth(s: string, n: number): number {
  for (let i = 0; i < s.length; i++) if (!/\s/.test(s[i]!) && n-- === 0) return i;
  return s.length;
}

// Where in what a word says a stretch of it stands.
const takenFrom = (says: string, [from, to]: Taken): [number, number] => [
  from < 0 ? 0 : nth(says, from),
  to < 0 ? says.length : nth(says, to - 1) + 1,
];

function narrowed(
  found: readonly Stretch[],
  [from, to]: readonly [number, number],
  pieces: ReadonlyMap<number, Piece>,
  extent: Extent,
  index: number,
): Stretch[] {
  // A slide's extent covers all that hangs on the slide, and its characters are those of its own words.
  const named = canonicalExtent(extent);
  const isOwn = ({ piece }: Stretch) => pieces.get(piece)?.runs.some(({ place }) => canonicalExtent(place) === named);
  const own = found.length > 1 ? found.filter(isOwn) : found;
  const s = own[0];
  if (s === undefined || own.length > 1) throw noPlace("place_kind", index);
  if (s.from + to > s.to) throw noPlace("place_absent", index);
  if (
    pieces
      .get(s.piece)!
      .text.slice(s.from + from, s.from + to)
      .trim() === ""
  )
    throw noPlace("place_empty", index);
  return [{ piece: s.piece, from: s.from + from, to: s.from + to }];
}

/** What the copy leaves out by each step of a part's cutting, told in the order of the steps whichever part it was. */
type Steps = readonly [deleted: LeftOuts, described: LeftOuts, words: LeftOuts, beside: LeftOuts];

/** One part as its words are taken out of it. */
interface Cutting {
  readonly m: Markup;
  readonly above: Above;
  readonly words: Words;
  /** Its words' numbers, from the first to the one past the last. */
  readonly range: { readonly from: number; readonly to: number };
  readonly cut: Cut;
  readonly told: Uint8Array;
}

/** Whether a word goes whole or in part. */
const isCut = ({ cut }: Pick<Cutting, "cut">, i: number): boolean => cut.has(i);

// Takes what was cut out of each part that holds any of it, and with it what stands beside it and no place names.
async function cutParts(
  parts: Parts,
  words: Words,
  cut: Cut,
  told: Uint8Array,
  cutWhole: (word: number) => void,
  leftOut: LeftOuts,
): Promise<void> {
  const steps: Steps = [new Set(), new Set(), new Set(), new Set()];
  // Only what is itself cut brings anything with it, so a part of which nothing is stays as it was.
  const touched = new Set([...cut.keys()].map((i) => words.partOf(i)!));
  for (const range of touched) {
    await parts.read(range.name, async (m) => {
      const own: Cutting = { m, above: new Above(m, parts.room), words, range, cut, told };
      const beside = (i: number, as: LeftOut, into: LeftOuts): void => {
        if (isCut(own, i)) return;
        cutWhole(i);
        into.add(as);
      };
      // What a changed paragraph said before goes with it: words deleted with changes tracked are still in the file.
      const changed = new Set<number>();
      for (let i = range.from; i < range.to; i++) if (isCut(own, i)) changed.add(words.at(i).group);
      const regions = deletedIn(own, changed);
      for (let i = range.from; i < range.to; i++) {
        const w = words.at(i);
        if (!w.deleted) continue;
        if (changed.has(w.group) || regions[w.group] === 1) beside(i, "tracked_changes", steps[0]);
      }
      const gone = goneWhole(own);
      for (let i = range.from; i < range.to; i++) {
        const e = m.elements.at(words.at(i).own) ?? null;
        if (e && DESCRIBING.has(e.local) && gone.has(e)) beside(i, "text_descriptions", steps[1]);
      }
      const edits = parts.edits();
      const emptied = removeWords(own, edits, steps[2]);
      clearBeside(own, gone, edits, steps[3]);
      const isOwn = (x: Element): boolean => changed.has(own.above.groupOf(x));
      const lost = clearTelling(m, isOwn, emptied, edits);
      own.above.done();
      await parts.write(range.name, m, edits, lost);
    });
  }
  for (const step of steps) for (const one of step) leftOut.add(one);
}

// Takes the cut stretches out of their texts, the mark in the place of each run of them, and with them what a changed
// paragraph holds that its words do not say: where its links lead. Answers the elements left with no text and no mark.
function removeWords(own: Cutting, e: Edits, leftOut: LeftOuts): ReadonlySet<number> {
  const { m, above, words, range, cut } = own;
  const groups = new Set<number>();
  const emptied = new Set<number>();
  // One mark for a passage, however many texts of its paragraph it is written in: a text cut from its beginning goes on
  // from one cut to its end.
  let open: { readonly word: number; readonly group: number } | null = null;
  for (let i = range.from; i < range.to; i++) {
    const taken = cut.get(i);
    if (!taken) continue;
    const w = words.at(i);
    const says = saysOf(m, w);
    let goesOn: boolean = open !== null && !w.deleted && open.word === i - 1 && open.group === w.group;
    let text = "";
    let at = 0;
    const stretches = w.whole ? [[0, says.length] as const] : taken.map((one) => takenFrom(says, one));
    for (const [from, to] of [...stretches].sort((a, b) => a[0] - b[0])) {
      if (to <= at) continue;
      const between = says.slice(at, Math.max(at, from));
      if (visible(between)) goesOn = false;
      text += between + (goesOn ? "" : MARK);
      goesOn = true;
      at = to;
    }
    const rest = says.slice(at);
    text += rest;
    open = w.deleted || visible(rest) ? null : { word: i, group: w.group };
    e.put(w.from, w.to, escapeXml(text));
    if (text === "" && !w.attribute) emptied.add(w.own);
    // That blanks at its ends count is said of the words that went.
    if (text === MARK && !w.attribute) without(m, e, m.elements.at(w.own) ?? null, (name) => name === "xml:space");
    if (w.group >= 0) groups.add(w.group);
  }
  const isOwn = (x: Element | null): boolean => x !== null && groups.has(above.groupOf(x));
  // What an older program is shown in the place of a changed box or shape is the same words over again.
  for (const number of m.source.includes("AlternateContent") ? groups : []) {
    const g = m.elements.at(number)!;
    const both = ancestor(g, (x) => x.local === "AlternateContent");
    const branch = both?.child((c) => c.from <= g.from && c.to >= g.to);
    if (!both || !branch) continue;
    for (const t of m.textsIn(both.from, both.to))
      if (t.from < branch.from || t.from > branch.to) e.put(t.from, t.to, "");
  }
  for (const t of m.texts) {
    if (!isOwn(t.in)) continue;
    if (/^(?:instrText|delInstrText)$/.test(t.in!.local) && /[/@]|LINK/i.test(textOf(m, t))) {
      e.put(t.from, t.to, " ");
      leftOut.add("links");
    }
  }
  for (const x of m.elements) {
    if (!isOwn(x)) continue;
    const link = (from: number, to: number, instead: string): void => {
      e.put(from, to, instead);
      leftOut.add("links");
    };
    if (x.local === "hyperlink") for (const a of x.attrs) link(a.from - a.name.length - 2, a.to + 1, "");
    else if (/^hlink(?:Click|MouseOver|Hover)$/.test(x.local)) link(x.from, x.to, "");
    else if (x.name === "text:a")
      for (const a of x.attrs) {
        if (a.name === "xlink:href") link(a.from, a.to, "#");
        else if (/title|name/.test(a.name)) link(a.from, a.to, "");
      }
    else if (x.local === "fldSimple") for (const a of x.attrs) if (/instr$/.test(a.name)) link(a.from, a.to, " ");
  }
  return emptied;
}

// ---- what a passage removed whole leaves beside it ----

/** By an element's number, 1 for a deletion that an OpenDocument text declares and that is marked in one of these
 *  paragraphs, and for all that stands in it. */
function deletedIn({ m, above }: Cutting, paragraphs: ReadonlySet<number>): Uint8Array {
  if (!m.elements.some((e) => e.name === "text:changed-region")) return new Uint8Array(0);
  const marked = new Set<string | null>();
  for (const e of m.elements)
    if (/^text:change(?:-start|-end)?$/.test(e.name) && paragraphs.has(above.groupOf(e)))
      marked.add(valueOf(m, e, "change-id"));
  const out = new Uint8Array(m.elements.length);
  for (const e of m.elements)
    if (
      out[numberOf(e.parent)] === 1 ||
      (e.name === "text:changed-region" &&
        (marked.has(valueOf(m, e, "xml:id")) || marked.has(valueOf(m, e, "text:id"))))
    )
      out[e.index] = 1;
  return out;
}

/** What states a drawing's name and its words for those who cannot see it. */
const DESCRIBING = new Set(["docPr", "cNvPr", "shape", "title", "desc"]);
/** What holds paragraphs and says more of them than they do: a control, a drawing, a slide. */
const HOLDER = /^(?:sdt|sp|wsp|anchor|inline|shape|frame|custom-shape|sld|notes|page)$/;

/** The elements of every paragraph whose words all went, and of every control, drawing and slide whose paragraphs all
 *  did. */
interface Gone {
  has(e: Element | null): boolean;
}

function goneWhole({ m, words, range, cut, told }: Cutting): Gone {
  const groups = new Map<number, boolean>();
  for (let i = range.from; i < range.to; i++) {
    const w = words.at(i);
    if (w.group < 0 || w.attribute || w.deleted || !told[i]) continue;
    if (DESCRIBING.has(m.elements.at(w.own)?.local ?? "")) continue;
    const before = groups.get(w.group) ?? true;
    let left = before ? saysOf(m, w) : "";
    if (before)
      for (const one of cut.get(i) ?? []) {
        const [from, to] = takenFrom(saysOf(m, w), one);
        left = left.slice(0, from) + " ".repeat(to - from) + left.slice(to);
      }
    groups.set(w.group, before && !visible(left));
  }
  // Of each element, whether all the paragraphs in it went, or one stayed: those within one are told before it is.
  const [NONE, ALL, NOT_ALL] = [0, 1, 2] as const;
  const within = new Uint8Array(m.elements.length);
  const add = (to: number, what: number): void => {
    if (to >= 0) within[to] = Math.max(within[to]!, what);
  };
  for (let i = within.length - 1; i >= 0; i--) {
    const parent = numberOf(m.elements.at(i)!.parent);
    add(parent, within[i]!);
    const gone = groups.get(i);
    add(parent, gone === undefined ? NONE : gone ? ALL : NOT_ALL);
  }
  // A holder is asked for by whatever stands in it; a paragraph for what is its own, and not of a box drawn in it.
  const [IN_PARAGRAPH, IN_HOLDER] = [1, 2] as const;
  const gone = new Uint8Array(m.elements.length);
  for (const e of m.elements) {
    let flags = gone[numberOf(e.parent)] ?? 0;
    if (PARAGRAPH.has(e.local) && !DESCRIBING.has(e.local))
      flags = (flags & IN_HOLDER) | (groups.get(e.index) === true ? IN_PARAGRAPH : 0);
    if (HOLDER.test(e.local) && within[e.index] === ALL) flags |= IN_HOLDER;
    gone[e.index] = flags;
  }
  return { has: (e) => e !== null && gone[e.index] !== 0 };
}

/** The elements of a control or a form's field that say what it holds. */
const CONTROL = /^(?:ffData|alias|tag|listItem|dataBinding)$/;
const UNSEEN_TEXT = /^(?:instrText|delInstrText|delText|t)$/;

// Takes out of what went whole every word the reader does not give: a field's code and what it holds, a control's
// choices, a drawing's name.
function clearBeside(own: Cutting, gone: Gone, e: Edits, leftOut: LeftOuts): void {
  const { m, above, words, range, told } = own;
  const given = new Set<number>();
  for (let i = range.from; i < range.to; i++) if (told[i] || isCut(own, i)) given.add(words.at(i).from);
  const odf = m.elements.at(0)?.name.startsWith("office:") ?? false;
  for (const t of m.texts) {
    if (!(odf ? above.paragraphOf(t.in) >= 0 : UNSEEN_TEXT.test(t.in?.local ?? ""))) continue;
    if (given.has(t.from) || !visible(textOf(m, t)) || !gone.has(t.in)) continue;
    e.put(t.from, t.to, /nstrText$/.test(t.in!.local) ? " " : "");
    leftOut.add("hidden_words");
  }
  for (const x of m.elements) {
    if (!gone.has(x)) continue;
    if (CONTROL.test(x.local) && !odf) {
      e.put(x.from, x.to, "");
      leftOut.add("hidden_words");
      continue;
    }
    for (const a of x.attrs) {
      const local = a.name.slice(a.name.indexOf(":") + 1);
      const says = expand(m.source.slice(a.from, a.to));
      if (!visible(says) || given.has(a.from)) continue;
      // A program numbers what it draws: "Picture 1" says nothing.
      const drawn = /^(?:docPr|cNvPr)$/.test(x.local) || (odf && a.name === "draw:name");
      if (drawn && local === "name" && !/^\p{L}+(?: \p{L}+)? \d+$/u.test(says)) {
        e.put(a.from, a.to, "r");
        leftOut.add("text_descriptions");
      } else if (WORD_ATTRIBUTES[x.local]?.includes(local)) {
        e.put(a.from, a.to, "");
        leftOut.add("text_descriptions");
      } else if (
        x.name.startsWith("text:") &&
        /^(?:string-value(?:-if-(?:true|false))?|condition|description)$/.test(local)
      ) {
        e.put(a.from, a.to, "");
        leftOut.add("hidden_words");
      } else if (
        (x.name.startsWith("text:") && /^(?:formula|(?:date-|time-|boolean-)?value)$/.test(local)) ||
        (local === "fullDate" && !odf)
      ) {
        e.put(a.from - a.name.length - 2, a.to + 1, "");
        leftOut.add("hidden_words");
      }
    }
  }
}

// ---- properties ----

/** Every property a package states, by the name the file gives it. */
function* propertiesOf(m: Markup): Generator<{ readonly name: string; readonly element: Element }> {
  for (const e of m.elements) {
    if (!e.parent) continue;
    if (e.local === "property" || e.local === "user-defined")
      yield { name: valueOf(m, e, "name") ?? e.local, element: e };
    else if (e.isLeaf && !/^(?:property|user-defined)$/.test(e.parent.local)) yield { name: e.local, element: e };
  }
}

// Takes out every property of the file, whichever were asked for: nobody is shown them on a page, and who wrote a paper,
// for whom and about what is often what was covered. Those asked for are looked for in the other hidden parts too.
// canon:ebkgzt — Redaction produces a derived document that removes data, logged by class and reason
async function removeProperties(
  format: OfficeFormat,
  parts: Parts,
  asked: ReadonlyMap<number, string>,
  passages: Passages,
  leftOut: LeftOuts,
): Promise<void> {
  const kind = format.startsWith("od") ? "odf" : "ooxml";
  const found = new Set<number>();
  const stated = await propertyParts(parts);
  for (const name of parts.names()) {
    if (!PROPERTIES.has(name) && !stated.has(name)) continue;
    await parts.read(name, async (m) => {
      const e = parts.edits();
      for (const p of propertiesOf(m)) {
        const those = [...asked].filter(([, field]) => isCalled(kind, p.name, field));
        if (!those.length) continue;
        for (const [index] of those) {
          // A place names one property: what else goes by its name is told of.
          if (found.has(index)) leftOut.add("hidden_words");
          found.add(index);
          for (const t of m.textsIn(p.element.open, p.element.close))
            if (visible(textOf(m, t))) passages.add(index, textOf(m, t), false);
        }
      }
      // An OpenDocument file's stand in an element of their own within the outermost.
      const isOdf = m.elements.at(0)?.local === "document-meta";
      for (const x of m.elements)
        if (isOdf ? x.parent?.local === "meta" && x.parent.parent?.index === 0 : x.parent?.index === 0)
          e.put(x.from, x.to, "");
      if (e.any) leftOut.add("file_details");
      if (e.any) await parts.write(name, m, e);
    });
  }
  for (const index of asked.keys()) if (!found.has(index)) throw noPlace("place_absent", index);
}

// ---- what no reader is shown ----

// Empties every text and attribute that repeats a removed passage where `found/formats` gives no place for it, so that
// a member could never have marked it.
async function clearHidden(
  format: OfficeFormat,
  parts: Parts,
  known: Known,
  passages: Passages,
  leftOut: LeftOuts,
): Promise<void> {
  // A name that others refer to is put in the place of it wherever it stands.
  const names = new Map<string, string>();
  const named = (says: string): string => {
    let to = names.get(says);
    if (!to) {
      parts.room.take(NAME_WEIGHT + 2 * says.length);
      names.set(says, (to = `r${names.size + 1}`));
    }
    return to;
  };
  const isRead = await readSheetsOf(format, parts);
  for (const name of parts.names())
    await parts.read(name, async (m) => {
      const e = parts.edits();
      for (const h of hiddenOf(format, name, m, { known: known.in(name, m), isRead }, parts.room, named)) {
        if (h.isCells || !passages.inHidden(h.says, h.figures ?? true) || h.isNone?.()) continue;
        if (h.needed) throw unproven("still_hidden");
        for (const r of h.at()) e.put(r.from, r.to, r.instead);
        leftOut.add("hidden_words");
      }
      if (e.any) await parts.write(name, m, e);
    });
}

/** What a name, or the place of an element, weighs in memory beside its letters, in bytes about. */
const NAME_WEIGHT = 120;

/** Which elements of one part have a text, or an attribute, that a reader told of. */
interface Told {
  text(e: Element | null): boolean;
  attribute(e: Element): boolean;
}

const [TEXT_TOLD, ATTRIBUTE_TOLD] = [1, 2] as const;

/** The words the reader told of, by the elements they stand in: by number in a part that is as the file has it, and in
 *  one that was changed by their place among its elements, which emptying them has not moved. */
class Known {
  private readonly parts: Parts;
  private readonly words: Words;
  private readonly told: Uint8Array;
  private readonly noted = new Map<string, Noted>();
  constructor(parts: Parts, words: Words, told: Uint8Array) {
    this.parts = parts;
    this.words = words;
    this.told = told;
    parts.onChange = (name, m, lost) => this.note(name, m, lost);
  }

  private *toldIn(name: string): Generator<Word> {
    const range = this.words.parts.find((one) => one.name === name);
    for (let i = range?.from ?? 0; i < (range?.to ?? 0); i++) if (this.told[i]) yield this.words.at(i);
  }

  // What is told of each element of a part as the file has it.
  private marksOf(name: string, m: Markup): Uint8Array {
    const marks = new Uint8Array(m.elements.length);
    for (const w of this.toldIn(name)) if (w.own >= 0) marks[w.own]! |= w.attribute ? ATTRIBUTE_TOLD : TEXT_TOLD;
    return marks;
  }

  // Notes where the words of a part stand among its elements, before it is first changed.
  private note(name: string, m: Markup, lost: ReadonlySet<number>): void {
    const marks = this.marksOf(name, m);
    // One that holds another that is told is on the way to it.
    const isOnTheWay = marks.map((mark) => (mark ? 1 : 0));
    for (let i = marks.length - 1; i > 0; i--) {
      const parent = numberOf(m.elements.at(i)!.parent);
      if (isOnTheWay[i] && parent >= 0) isOnTheWay[parent] = 1;
    }
    const noted: Noted = { names: [], places: new Ints(this.parts.room) };
    const numbers = new Map<string, number>();
    const told = (index: number, above: Open | null, name: string, n: number): number => {
      if (!isOnTheWay[index]) return -1;
      let named = numbers.get(name);
      if (named === undefined) numbers.set(name, (named = noted.names.push(name) - 1));
      const own = noted.places.length / OF_PLACE;
      for (const field of [named, n, marks[index]!, -1, -1]) noted.places.push(field);
      if (above) {
        // It follows the last of those noted there, or is the first.
        if (above.last < 0) noted.places.set(above.number * OF_PLACE + FIRST, own);
        else noted.places.set(above.last * OF_PLACE + NEXT, own);
        above.last = own;
      }
      return own;
    };
    eachPlace(m, this.parts.room, told, lost);
    this.noted.set(name, noted);
  }

  /** Those of the part `name`, whose markup is now `m`. */
  in(name: string, m: Markup): Told {
    const noted = this.noted.get(name);
    let marks: Uint8Array;
    if (noted) {
      marks = new Uint8Array(m.elements.length);
      const { places } = noted;
      const get = (place: number, what: number): number => places.at(place * OF_PLACE + what);
      eachPlace(m, this.parts.room, (index, above, name, n) => {
        let found = -1;
        if (!above) found = places.length > 0 && noted.names[get(0, NAMED_AS)] === name ? 0 : -1;
        else {
          above.within ??= placesIn(noted, above.number);
          const those = above.within.get(name);
          // Both are in their order, so what stands before this one is passed for good.
          while (those && those.at < those.all.length && get(those.all[those.at]!, NTH) < n) those.at++;
          const next = those?.all[those.at] ?? -1;
          if (next >= 0 && get(next, NTH) === n) found = next;
        }
        if (found >= 0) marks[index] = get(found, MARKS);
        return found;
      });
    } else marks = this.marksOf(name, m);
    return {
      text: (e) => e !== null && (marks[e.index]! & TEXT_TOLD) !== 0,
      attribute: (e) => (marks[e.index]! & ATTRIBUTE_TOLD) !== 0,
    };
  }
}

/** The places of the told elements of a part and of those they stand in, in their order: the number of each one's name
 *  among `names`, which of that name it is where it stands, what is told of it, the first place noted in it, and the
 *  next noted beside it. */
interface Noted {
  readonly names: string[];
  readonly places: Ints;
}
const [NAMED_AS, NTH, MARKS, FIRST, NEXT, OF_PLACE] = [0, 1, 2, 3, 4, 5] as const;

/** An element that is open as `eachPlace` goes over a part. */
interface Open {
  readonly to: number;
  readonly number: number;
  /** How many of each name it has had. */
  readonly seen: Map<string, number>;
  /** The last place noted in it. */
  last: number;
  /** The places noted in it by their names, each list with how much of it was passed. */
  within: Map<string, { readonly all: number[]; at: number }> | null;
}

// The places noted in one, by their names.
function placesIn({ names, places }: Noted, place: number): NonNullable<Open["within"]> {
  const out: NonNullable<Open["within"]> = new Map();
  for (let i = places.at(place * OF_PLACE + FIRST); i >= 0; i = places.at(i * OF_PLACE + NEXT)) {
    const name = names[places.at(i * OF_PLACE + NAMED_AS)]!;
    const those = out.get(name);
    if (those) those.all.push(i);
    else out.set(name, { all: [i], at: 0 });
  }
  return out;
}

/** What an element that is open weighs in memory, with what it has had, in bytes about. */
const OPEN_WEIGHT = 600;

/** Tells `number` of each element's place: the element it stands in, `null` for the outermost, its name, and which of
 *  that name it is there; those of `lost`, which are taken out whole, are passed. No other edit here changes a place but
 *  by taking whole elements that hold no words. `number` gives
 *  the place its number, or -1, and what stands in such a one is not told of. */
function eachPlace(
  m: Markup,
  room: Room,
  number: (index: number, above: Open | null, name: string, n: number) => number,
  lost: ReadonlySet<number> = new Set(),
): void {
  const open: (Open | { readonly to: number; readonly number: -1 })[] = [];
  for (const { index, from, to, name } of m.elements) {
    if (lost.has(index)) continue;
    while (open.length && open.at(-1)!.to <= from) if (open.pop()!.number >= 0) room.give(OPEN_WEIGHT);
    const above = open.at(-1);
    let own = -1;
    if (!above) own = number(index, null, name, 0);
    else if ("seen" in above) {
      const n = above.seen.get(name) ?? 0;
      above.seen.set(name, n + 1);
      own = number(index, above, name, n);
    }
    if (own >= 0) room.take(OPEN_WEIGHT);
    open.push(own < 0 ? { to, number: -1 } : { to, number: own, seen: new Map(), last: -1, within: null });
  }
  for (const { number: own } of open) if (own >= 0) room.give(OPEN_WEIGHT);
}

/** The words of the formats themselves, which their attributes are full of: a cell that says "center" is not repeated by
 *  every cell set so. */
const FORMAT_WORDS = new Set(
  (
    "accent active application auto automatic baseline between black block body bold border bottom calibri caption center " +
    "centre character chart comment continuous custom dark date dashed decimal default dotted double drawing emphasis " +
    "endnote external false filled fixed footer footnote frame general graphic green grey gray grid group header heading " +
    "hidden horizontal image inline inset italic justify landscape layout left light line linear list long margin medium " +
    "minor major nextpage none normal number object office outline page paragraph percentage picture portrait position " +
    "preserve quote relative right section shape sheet short simple single slide solid standard start string strong style " +
    "subtitle table text theme thick thin title total true underline value vertical visible white window yellow"
  ).split(" "),
);

interface Hidden {
  /** What a program would call the file damaged without, so that a passage in it refuses the copy. */
  readonly needed?: true;
  /** `false` where the format states its own figures, a width, a colour, a count: a year or a sum among them is chance. */
  readonly figures?: boolean;
  /** Whether it is what a workbook's cells show, which a reader was told of already. */
  readonly isCells?: true;
  /** Asked where a passage stands in it: whether that is no hidden word, but a name of the format's own, or what a cell
   *  shows said over again. */
  readonly isNone?: () => boolean;
  readonly says: string;
  at(): readonly { readonly from: number; readonly to: number; readonly instead: string }[];
}

/** Elements whose text is a figure or a word of the format's own. */
const MEASURED = /^(?:posOffset|align|pct\w+|row|col|rowOff|colOff|Anchor|Row|Column|config-item|attr[NXY].*)$/;
/** Attributes whose figures may be a member's own, whatever element states them. */
const OWN_FIGURES =
  /^(?:name|displayName|author|initials|descr|title|alt|tooltip|display|location|caption|comment|prompt|promptTitle|error|errorTitle|string|string-value|date-value|time-value|current-value|formula|condition|label|content|instr|displayText|fullDate|description|help|text|ref-name)$/;
/** Elements whose `val` or `value` is what a member wrote. */
const OWN_VALUE =
  /^(?:docVar|alias|tag|default|listEntry|listItem|helpText|statusText|filter|customFilter|inputCells)$/;

const ownFigures = (e: Element, a: Attr, local: string): boolean =>
  OWN_FIGURES.test(local) || a.name === "office:value" || (/^val(?:ue)?$/.test(local) && OWN_VALUE.test(e.local));

/** The names that the formats give themselves and their kinds of parts. Any other is of whoever made the file. */
const FORMAT_NAME = new RegExp(
  "^(?:https?://(?:schemas\\.(?:openxmlformats\\.org|microsoft\\.com)|purl\\.(?:org|oclc\\.org)|www\\.w3\\.org|(?:www\\.)?openoffice\\.org|" +
    "docs\\.oasis-open\\.org|customooxmlschemas\\.google\\.com|(?:www|web)\\.wps\\.cn)/|" +
    "urn:(?:schemas-microsoft-com|oasis:names|openoffice:names|org:documentfoundation:names):|" +
    "(?:application|image|text|audio|video)/(?:vnd\\.(?:openxmlformats|ms|oasis|sun)|(?:x-)?\\w{1,6}(?:\\+xml|-stream)?$))[\\w.:/+;=#-]*$",
);

const prefixOf = (name: string): string => name.slice(0, Math.max(0, name.indexOf(":")));

/** Names so common that one says nothing of what was removed. */
const COMMON_NAME = /^(?:code|data|date|item|name|type)$/i;

/** The names in a part that no format gives: of its elements in another namespace, of what stands in those without a
 *  prefix, and of other namespaces' prefixes. */
function othersIn(m: Markup): ReadonlySet<string> {
  // Their prefixes, "" for an element without one where none is declared for it.
  const prefixes = new Set<string>();
  let hasDefault = false;
  for (const e of m.elements)
    for (const a of e.attrs) {
      if (!/^xmlns(?::|$)/.test(a.name)) continue;
      if (a.name === "xmlns") hasDefault = true;
      if (!FORMAT_NAME.test(m.source.slice(a.from, a.to))) prefixes.add(a.name.slice(6));
    }
  if (!hasDefault) prefixes.add("");
  const out = new Set<string>();
  for (const e of m.elements) {
    // An older drawing's outermost element has none of its own.
    const isOther = prefixes.has(prefixOf(e.name)) && e.name !== "xml";
    if (isOther) out.add(e.name);
    for (const a of e.attrs) {
      const prefix = a.name.startsWith("xmlns:") ? a.name.slice(6) : prefixOf(a.name);
      if (prefix === "" ? isOther : prefixes.has(prefix)) out.add(a.name);
    }
  }
  return out;
}

/** The names of a part's elements and attributes. One that is in a namespace of the formats' and is written as they
 *  write theirs is their own; any other is anybody's, and nothing can stand in its place. */
function* namesOf(m: Markup): Generator<Hidden> {
  let others: ReadonlySet<string> | null = null;
  for (const name of m.names) {
    if (COMMON_NAME.test(name) || FORMAT_WORDS.has(name.toLowerCase())) continue;
    const isOwn = (): boolean => /^[A-Za-z0-9:-]+$/.test(name) && !(others ??= othersIn(m)).has(name);
    yield { says: name, figures: false, needed: true, isNone: isOwn, at: () => [] };
  }
}

/** Every text and attribute of a part that no place names, and what a workbook's cells show: texts joined by their
 *  paragraph, as a passage may be written in several. `isRead` tells the sheets whose cells are shown. */
function* hiddenOf(
  format: OfficeFormat,
  name: string,
  m: Markup,
  { known, isRead }: { readonly known: Told; readonly isRead: (part: string) => boolean },
  room: Room,
  named: (says: string) => string,
): Generator<Hidden> {
  yield* namesOf(m);
  if (isPlumbing(name)) {
    for (const e of m.elements)
      for (const a of e.attrs) {
        const says = expand(m.source.slice(a.from, a.to));
        if (a.name.startsWith("xmlns")) {
          if (!FORMAT_NAME.test(says)) yield spaceOf(a, says, named);
        } else if (!/^(?:Target|Id|PartName|(?:manifest:)?full-path)$/.test(a.name)) {
          if (!FORMAT_NAME.test(says) && !FORMAT_WORDS.has(says.toLowerCase()))
            yield { says: ownWords(says), figures: false, at: () => [{ from: a.from, to: a.to, instead: "" }] };
        } else if (a.name === "Target" && valueOf(m, e, "TargetMode") === "External")
          yield { says, at: () => [{ from: a.from, to: a.to, instead: "about:blank" }] };
        else yield { says: ownWords(says), figures: false, needed: true, at: () => [] };
      }
    for (const t of m.texts) yield { says: textOf(m, t), at: () => [{ from: t.from, to: t.to, instead: "" }] };
    yield* asidesOf(m);
    return;
  }
  const above = new Above(m, room);
  // The paragraphs that are open where the texts are read, the innermost last: one is told when it ends.
  const open: { readonly g: Element | null; readonly isCells: boolean; readonly texts: number[] }[] = [];
  const joined = ({ g, isCells, texts }: (typeof open)[number]): Hidden => ({
    ...(isCells ? { isCells } : {}),
    ...(format === "ods" ? { isNone: () => isEcho(m, g, texts, above) } : {}),
    says: texts.map((i) => textOf(m, m.texts.at(i)!)).join(""),
    // A formula or a named one is nothing without its text.
    at: () =>
      g && /^(?:f|definedName)$/.test(g.local)
        ? [{ from: g.from, to: g.to, instead: "" }]
        : PROPERTIES.has(name) && g
          ? wholeProperty(m, g)
          : texts.map((i) => ({ from: m.texts.at(i)!.from, to: m.texts.at(i)!.to, instead: "" })),
  });
  for (let i = 0; i < m.texts.length; i++) {
    const t = m.texts.at(i)!;
    // A cell's text is found by its address, and a text left in a store of strings is one a cell still shows.
    const isCells = roleOf(format, name, t, above) === "cell" && (name === STRINGS || format === "ods" || isRead(name));
    if (known.text(t.in)) continue;
    if (!isCells && MEASURED.test(t.in?.local ?? "")) {
      const says = textOf(m, t);
      if (!FORMAT_WORDS.has(says.toLowerCase()))
        yield { says, figures: false, at: () => [{ from: t.from, to: t.to, instead: "" }] };
      continue;
    }
    // A workbook's remark is no paragraph, and its words may be in several runs all the same.
    const run = above.paragraphOf(t.in) < 0 ? t.in?.parent : null;
    const g = run?.local === "r" ? run.parent : (m.elements.at(above.groupOf(t.in)) ?? null);
    for (let last = open.at(-1); last?.g && last.g.to <= t.from; last = open.at(-1)) yield joined(open.pop()!);
    // It is of the innermost, which are two at most: what a cell shows of one, and what it doesn't.
    const own = open.slice(-2).find((one) => one.g?.index === g?.index && one.isCells === isCells);
    if (own) own.texts.push(i);
    else open.push({ g, isCells, texts: [i] });
  }
  for (const one of open) yield joined(one);
  for (const e of m.elements) {
    // The value a cell of a sheet shows, which is found by its address as its text is.
    const isCell = format === "ods" && name === "content.xml" && ODF_CELL.test(e.local) && above.is(e, IN_ODF_CELL);
    const shown = isCell ? valueShown(m, e) : null;
    for (const a of e.attrs) {
      if (a.to - a.from < 2) continue;
      if (a.name.startsWith("xmlns")) {
        const says = expand(m.source.slice(a.from, a.to));
        if (!FORMAT_NAME.test(says)) yield spaceOf(a, says, named);
        continue;
      }
      const local = a.name.slice(a.name.indexOf(":") + 1);
      if (local === shown) continue;
      if (WORD_ATTRIBUTES[e.local]?.includes(local) && known.attribute(e)) continue;
      const says = expand(m.source.slice(a.from, a.to));
      if (!visible(says) || FORMAT_WORDS.has(says.toLowerCase())) continue;
      // A colour's six digits may spell a word.
      if (/^#?[0-9a-f]{6,8}$/i.test(says) && !ownFigures(e, a, local)) continue;
      // A sheet's name is what its cells are found by, and has no place to be marked by.
      const needed =
        local === "name" && (e.local === "sheet" || (e.local === "table" && e.parent?.local === "spreadsheet"));
      const refers =
        /name|id$/i.test(local) || (local === "val" && /style$|^(?:name|basedOn|next|link)$/i.test(e.local));
      yield {
        says,
        figures: ownFigures(e, a, local),
        ...(needed ? { needed } : {}),
        at: () => [{ from: a.from, to: a.to, instead: refers ? named(says) : "" }],
      };
    }
  }
  above.done();
  yield* asidesOf(m);
}

// A namespace that is anybody's, which another name can stand for wherever it is declared.
const spaceOf = (a: Attr, says: string, named: (says: string) => string): Hidden => ({
  says,
  at: () => [{ from: a.from, to: a.to, instead: `urn:${named(says)}` }],
});

/** How far above its text a cell is looked for. */
const CELL_WITHIN = 8;

// Whether these texts say what their cell of an OpenDocument sheet shows by its value, and nothing else that is looked for.
function isEcho(m: Markup, g: Element | null, texts: readonly number[], above: Above): boolean {
  if (!above.is(g, IN_UNSHOWN_CELL) || above.is(g, IN_LINKED)) return false;
  let cell = g;
  for (let i = 0; i < CELL_WITHIN && cell && !ODF_CELL.test(cell.local); i++) cell = cell.parent;
  if (!cell || !ODF_CELL.test(cell.local)) return false;
  const by = valueShown(m, cell);
  const says = texts.map((i) => textOf(m, m.texts.at(i)!)).join("");
  const value = valueOf(m, cell, `office:${by}`) ?? "";
  // A date is written another way, by the same year and, where that is short, the month's name.
  if (by === "date-value" && !/\p{L}{4}/u.test(says))
    return [...says.matchAll(/\d{3,}/g)].every(([year]) => value.includes(year));
  return by !== null && fold(value).letters === fold(says).letters;
}

function* asidesOf(m: Markup): Generator<Hidden> {
  for (const x of m.asides)
    yield { says: m.source.slice(x.from, x.to), at: () => [{ from: x.from, to: x.to, instead: "" }] };
}

// A property goes with its element, since an empty date or number is malformed; the lists of titles and of their counts
// go together.
function wholeProperty(m: Markup, g: Element): ReturnType<Hidden["at"]> {
  let e = g;
  while (e.parent?.parent) e = e.parent;
  const both = /^(?:TitlesOfParts|HeadingPairs)$/.test(e.local)
    ? m.elements.filter((x) => /^(?:TitlesOfParts|HeadingPairs)$/.test(x.local))
    : [e];
  return both.map((x) => ({ from: x.from, to: x.to, instead: "" }));
}

// ---- the proof ----

// Looks through every part of the copy for what was removed: what a reader is shown of it was read already.
async function proveHidden(
  copy: Uint8Array,
  format: OfficeFormat,
  { kinds, shown }: { readonly kinds: readonly Piece["kind"][]; readonly shown: readonly Folded[] | null },
  passages: Passages,
  room: Room,
  yieldNow: (() => unknown) | undefined,
): Promise<void> {
  const parts = new Parts(copy, room);
  const probe = await probeOf(format, parts);
  const { words } = probe;
  parts.release();
  const { made } = await readProbe(format, probe, kinds, room, yieldNow);
  room.take(words.length);
  const told = new Uint8Array(words.length);
  for (const w of made.words()) told[w] = 1;
  const known = new Known(parts, words, told);
  const isRead = await readSheetsOf(format, parts);
  for (const name of parts.names()) {
    if (passages.inHidden(ownWords(name), false)) throw unproven("still_hidden");
    await parts.read(name, (m) => {
      // What a cell states and the reader was not told of is hidden too.
      for (const h of hiddenOf(format, name, m, { known: known.in(name, m), isRead }, room, (s) => s))
        if (
          h.isCells
            ? shown !== null && passages.isUnshown(h.says, shown)
            : passages.inHidden(h.says, h.figures ?? true) && !h.isNone?.()
        )
          throw unproven("still_hidden");
    });
  }
  await provePictures(parts, passages);
}

// Every cell of every sheet named, as the original had it, but for those removed, those that lost their results, and
// those of which a part stays, which say that and nothing else.
async function proveCells(
  copy: Uint8Array,
  bytes: Uint8Array,
  cells: readonly CellRange[],
  kept: Cuts,
  lost: Lost | null,
): Promise<void> {
  const names = [...new Set([...cells, ...(lost?.areas ?? [])].map((c) => c.sheet))];
  const asked = names.map((sheet) => ({ sheet, range: null }));
  const [was, now] = [await readSheets(bytes, asked), await readSheets(copy, asked)];
  names.forEach((sheet, i) => {
    const [a, b] = [was[i]!, now[i]!];
    if (!a.ok || !b.ok) throw unproven("copy_differs");
    const own = cells.filter((c) => c.sheet === sheet);
    // One whose formula gave no words has a mark now.
    const filled = (r: typeof a): number =>
      r.rows.reduce(
        (n, row, y) =>
          row.reduce(
            (k, text, x) => k + (text === null || lost?.has(sheet, r.rowNumbers[y]!, r.firstColumn + x) ? 0 : 1),
            n,
          ),
        0,
      );
    const rows = new Map(b.rowNumbers.map((row, y) => [row, y]));
    a.rows.forEach((texts, y) => {
      const row = a.rowNumbers[y]!;
      const after = b.rows[rows.get(row) ?? -1];
      texts.forEach((text, x) => {
        if (text === null) return;
        const column = a.firstColumn + x;
        const left = after?.[column - b.firstColumn] ?? "";
        const removed = own.some((c) => row >= c.top && row <= c.bottom && column >= c.left && column <= c.right);
        const isGone = removed || (lost?.has(sheet, row, column) ?? false);
        const says = kept.get(keyOf(sheet, `${lettersOf(column)}${row}`)) ?? (isGone ? null : text);
        if (says === null ? !left.startsWith(MARK) : left !== says) throw unproven("copy_differs");
      });
    });
    if (filled(a) !== filled(b)) throw unproven("copy_differs");
  });
}
