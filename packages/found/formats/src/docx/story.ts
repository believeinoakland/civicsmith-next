// The one reading of a Word part that holds text: the body, the notes, the comments, a header or a footer, all written
// in the same markup. In one pass it gives the part's paragraphs with their text, and the places of everything a
// document hangs on them: tables, text boxes, tracked changes, links, bookmarks, pictures and the marks of notes.
//
// A paragraph's number is its place in the part as its element opens, in a table's cell or a text box alike. A
// paragraph can hold another, since a text box stands inside a run: the inner one takes the next number, and the outer
// goes on after it. Runs are numbered within their paragraph wherever they stand, inside a link or a change too.

import type { TableRead } from "../../contract.ts";
import { type Kept as KeptParagraph, Paragraphs } from "../office/paragraphs.ts";
import type { Gathered } from "../office/parts.ts";
import { type Attributes, oneBranch, type PartReader } from "../office/scan.ts";
import { isVisible, symbolsIn } from "../units.ts";
import { Kept, owned } from "./kept.ts";
import { isOn, outlineOf } from "./styles.ts";
import { type Cell, Tables } from "./tables.ts";

/** A place in a part: the paragraph by its number and the run in it, both from zero, and the piece (a note, a comment)
 * the paragraph is in, -1 in a part that is one text. */
export type Spot = { readonly piece: number; readonly para: number; readonly run: number | null };

/** A paragraph as read. */
export type Paragraph = KeptParagraph<Cell, Told>;

/** What is told of a paragraph beside its text and its cell, one of a text box with its box's index and else -1. */
export type Told = {
  readonly piece: number;
  readonly box: number;
  readonly style: string | null;
  readonly outline: number | null;
  /** Its place in a list, as it states it itself. */
  readonly list: ListPlace | null;
  readonly shows: Shows;
  /** Whether its own end is formatted as hidden: a hidden paragraph whose end is hidden too takes no number. */
  readonly endHidden: boolean;
  /** Whether its own end was deleted with changes tracked: as the text now stands, it and the next are one. */
  readonly endDeleted: boolean;
};

/** Whether two paragraphs are told of in the same words. A style's name is a text of its own in each. */
const alike = (a: Told, b: Told): boolean =>
  a.piece === b.piece &&
  a.box === b.box &&
  a.style === b.style &&
  a.outline === b.outline &&
  a.list?.list === b.list?.list &&
  a.list?.level === b.list?.level &&
  a.shows === b.shows &&
  a.endHidden === b.endHidden &&
  a.endDeleted === b.endDeleted;

/** A list by its number and a level in it from zero, each null where it is not stated. */
export type ListPlace = { readonly list: string | null; readonly level: number | null };

/** What says whether a text's words are hidden: whether some are themselves formatted as shown, and some as hidden; and
 * the styles of the others, each a paragraph's and a run's with a NUL between them. */
export type Shows = { readonly shown: boolean; readonly hid: boolean; readonly by: ReadonlySet<string> };

/** What may hide a drawing or a box: `gone` where the file hides it itself or a tracked change deleted it; else the run
 * it hangs from, and the text box that run is in, or -1. */
export type Cover = { readonly gone: boolean; readonly run: Shows; readonly box: number };

/** What a file says of a picture or a drawing for those who cannot see it, and where it stands. */
export type Described = { readonly at: Spot; readonly text: string; readonly cover: Cover };

/** The same of a table, by its number, and the piece it is in. */
export type TableSaid = { readonly table: number; readonly at: Spot; readonly lines: string[] };

/** A note, a comment, or the whole of a header or footer: what its element states, each null where it does not. */
export type Piece = {
  readonly id: string | null;
  readonly type: string | null;
  readonly author: string | null;
  readonly date: string | null;
  readonly initials: string | null;
  readonly text: string;
  readonly shows: Shows;
};

/** A text box: its number, its first paragraph's place, the place in the text around it that it hangs from, and its
 * words. Words drawn as a picture, a watermark's, are a box at the paragraph that holds them. */
export type Box = {
  readonly index: number;
  readonly first: Spot;
  readonly from: Spot | null;
  readonly text: string;
  readonly shows: Shows;
  readonly cover: Cover;
};

/** A tracked change: a move is a deletion where the text was and an insertion where it went. */
export type Change = {
  readonly change: "insertion" | "deletion";
  readonly author: string | null;
  readonly date: string | null;
  readonly at: Spot;
  readonly text: string;
};

/** A link as written: by a relationship's id, by an address a field states, or to a place in the document. */
export type Link = {
  readonly at: Spot;
  readonly rid: string | null;
  readonly url: string | null;
  readonly anchor: string | null;
};

/** A field that acts when a program opens or updates the document: its name in upper case, and what it names, the words
 * of its code before its first switch. */
export type Action = { readonly type: string; readonly target: string };

/** A paragraph that shows a picture, with its text box's number or -1; its paragraph is -1 for one in none, as behind the
 * page. */
export type Picture = { readonly at: Spot; readonly box: number };

/** What a part holds beside its paragraphs. A map's first entry for a name stands. */
export type Story = {
  readonly root: string | null;
  readonly paragraphs: number;
  readonly pieces: readonly Piece[];
  readonly tables: readonly TableRead[];
  readonly boxes: readonly Box[];
  readonly changes: readonly Change[];
  readonly links: readonly Link[];
  readonly bookmarks: ReadonlyMap<string, Spot>;
  /** Where each note and comment is marked, by its unit's name (`footnote 3`). */
  readonly marks: ReadonlyMap<string, Spot>;
  /** Where each relationship of the part is first used, by its id. */
  readonly uses: ReadonlyMap<string, Spot>;
  readonly pictures: readonly Picture[];
  readonly actions: readonly Action[];
  readonly described: readonly Described[];
  readonly tablesSaid: readonly TableSaid[];
  /** What covers each chart or diagram, by the relationship it is first drawn by. */
  readonly graphics: ReadonlyMap<string, Cover>;
  /** How many characters of symbol fonts stand in it, which name no character. */
  readonly symbols: number;
  /** How many things are kept here, paragraphs apart, and the characters of their texts, names and addresses. */
  readonly held: { readonly objects: number; readonly chars: number };
};

type OpenParagraph = {
  readonly number: number;
  readonly piece: number;
  readonly box: number;
  readonly cell: Cell | null;
  readonly text: Kept;
  run: number;
  /** The runs open, for what is text only inside one: a tab in a paragraph's properties is a tab stop. */
  runs: number;
  picture: boolean;
  style: string | null;
  outline: number | null;
  list: string | null;
  level: number | null;
  endHidden: boolean;
  endDeleted: boolean;
  /** The characters counted for what it states of itself, beside its text. */
  stated: number;
  /** Whether its own properties are open. */
  inProperties: boolean;
  /** What the run in hand states of itself: whether it is hidden, and its style. */
  vanish: boolean | null;
  runStyle: string | null;
  /** Whether some visible text of it is itself formatted as shown, some as hidden, some is in no style of its own, and
   * the styles others are in. */
  shown: boolean;
  hid: boolean;
  plain: boolean;
  runStyles: Set<string> | null;
};
type OpenSpot = { readonly piece: number; para: number; run: number | null };
type OpenChange = Pick<Change, "change" | "author" | "date"> & {
  readonly at: OpenSpot;
  readonly text: Kept;
  /** Whether a paragraph began since its last text: what it holds of two paragraphs is two lines. */
  parted: boolean;
};
type OpenBox = {
  readonly index: number;
  first: Spot | null;
  readonly from: Spot | null;
  /** The words of one that is drawn, which has no paragraphs. */
  readonly drawn: string | null;
  readonly cover: Cover;
};
/** An element that links while it is open, `spot` null for one that proved no link. */
type OpenLink = { readonly name: string; readonly spot: OpenSpot | null };
type OpenField = {
  readonly at: Spot | null;
  readonly code: Kept;
  told: boolean;
  /** The drop-down list of a form's field, null for a field without one; and whether the field's text shows anything. */
  list: OpenChoice | null;
  shown: boolean;
};
/** A drop-down list as it is read: the place of the entry chosen, from zero, and the entry once it is met. */
type OpenChoice = { chosen: number | null; usual: number; readonly entries: string[] };

const NOWHERE = -1;

const NO_STYLES: ReadonlySet<string> = new Set();
const SHOWN: Shows = { shown: true, hid: false, by: NO_STYLES };
const HIDDEN: Shows = { shown: false, hid: true, by: NO_STYLES };
const NO_WORDS: Shows = { shown: false, hid: false, by: NO_STYLES };

// The elements of the older drawing markup that may say what they show.
const DRAWN: ReadonlySet<string> = new Set(["shape", "rect", "roundrect", "oval", "line", "polyline", "arc", "group"]);
// Those that may be hidden, with all that stands in them: a drawing, and the shapes and groups in it.
const HIDEABLE: ReadonlySet<string> = new Set([...DRAWN, "drawing", "pict", "wsp", "wgp", "grpSp", "pic"]);
const UNSEEN = /(?:^|;)\s*visibility\s*:\s*hidden/i;
const GRAPHICS: ReadonlySet<string> = new Set(["chart", "relIds"]);

const INSERTS: ReadonlySet<string> = new Set(["ins", "moveTo"]);
const DELETES: ReadonlySet<string> = new Set(["del", "moveFrom"]);
// What never stands inside a former state of properties, so that one left open hides nothing after it.
const CONTENT: ReadonlySet<string> = new Set(["p", "r", "t", "tbl", "tr", "tc"]);

/** The character a symbol element names; empty for one of a symbol font's own codes, which name no character. */
// canon:8ghvb1 — Undetermined is a first-class answer
function symbolOf(attrs: Attributes): string {
  const hex = attrs.get("char") ?? "";
  const code = /^[0-9A-Fa-f]{4}$/.test(hex) ? Number.parseInt(hex, 16) : 0;
  return code < 0x20 || (code >= 0xd800 && code <= 0xf8ff) ? "" : String.fromCharCode(code);
}

/** The words of a field's code: each run of characters, or what stands between two quotes, where a quote or a backslash
 * is written after a backslash. */
function* wordsOf(code: string): Generator<{ readonly word: string; readonly quoted: boolean }> {
  const n = code.length;
  let i = 0;
  while (i < n) {
    if (/\s/.test(code.charAt(i))) {
      i++;
      continue;
    }
    const quoted = code.charAt(i) === '"';
    if (quoted) i++;
    // Joined from its stretches: a string grown a character at a time takes many times its size.
    const word = new Kept();
    let from = i;
    for (; i < n; i++) {
      const c = code.charAt(i);
      if (c === '"' || (!quoted && /\s/.test(c))) break;
      if (!quoted || c !== "\\" || !/["\\]/.test(code.charAt(i + 1))) continue;
      if (i > from) word.add(code.slice(from, i));
      from = ++i;
    }
    if (i > from) word.add(code.slice(from, i));
    if (quoted) i++;
    yield { word: word.text(), quoted };
  }
}

/** The address and the place in it that a field's code links to, or null for a field that is no link. */
export function linkOfField(code: string): { readonly url: string | null; readonly anchor: string | null } | null {
  let url: string | null = null;
  let anchor: string | null = null;
  let named: string | null = null;
  let first = true;
  for (const { word, quoted } of wordsOf(code)) {
    if (first) {
      if (quoted || word.toUpperCase() !== "HYPERLINK") return null;
      first = false;
    } else if (!quoted && /^\\[a-z]$/i.test(word)) named = word.slice(1).toLowerCase();
    else {
      if (named === "l") anchor ??= word;
      // `\o` and `\t` name a tip and a window.
      else if (named !== "o" && named !== "t") url ??= word;
      named = null;
    }
  }
  return url === null && anchor === null ? null : { url: url || null, anchor };
}

// The fields that start a program or fetch a file, and which word of their code after the name is an address.
const ACTS: ReadonlyMap<string, number | null> = new Map([
  ["DDE", null],
  ["DDEAUTO", null],
  ["IMPORT", 0],
  ["INCLUDE", 0],
  ["INCLUDEPICTURE", 0],
  ["INCLUDETEXT", 0],
  ["LINK", 1],
]);

/** What a field's code does when a program opens or updates the document, and the address it fetches, or null for a
 * field that does neither. */
// canon:pkj8qz — Embedded files are recorded by their hash and never run; a macro project is read for its names only
export function actionOfField(code: string): { readonly action: Action; readonly url: string | null } | null {
  let type: string | null = null;
  const named: string[] = [];
  for (const { word, quoted } of wordsOf(code)) {
    if (type === null) {
      type = word.toUpperCase();
      if (quoted || !ACTS.has(type)) return null;
    } else if (!quoted && /^\\[^\\]$/.test(word)) {
      if (named.length > 0) break;
    } else named.push(word);
  }
  if (type === null) return null;
  const at = ACTS.get(type) ?? null;
  return { action: { type, target: named.join(" ") }, url: at === null ? null : named[at] || null };
}

type Words = { readonly text: string; readonly shows: Shows };

/** The words of several paragraphs, a line each, and what says whether they are all hidden. */
export class Lines {
  private readonly lines: string[] = [];
  private shown = false;
  private hid = false;
  private readonly by = new Set<string>();
  /** `drawn` are words that are no paragraph's, and are shown. */
  constructor(drawn: string | null = null) {
    if (drawn !== null) this.add(drawn, SHOWN);
  }
  add(line: string, shows: Shows): void {
    this.lines.push(line);
    if (!isVisible(line)) return;
    this.shown ||= shows.shown;
    this.hid ||= shows.hid;
    for (const styles of shows.by) this.by.add(styles);
  }
  get words(): Words {
    return { text: this.lines.join("\n"), shows: { shown: this.shown, hid: this.hid, by: this.by } };
  }
}

/** What takes a part's paragraphs as they are read, each with its number and in their order. One that is in no text box
 * is then the taker's to keep, and to count. */
export type Taker = (para: number, one: Paragraph) => void;

/** Reads one part. `unit` is the element that divides it into pieces, null where the part is one text. `ids` are its
 * relationships' ids. With a `taker`, `paragraphs` holds only those it was not yet given. */
export class StoryReader {
  /** What the scan of the part is told to. */
  readonly reader: PartReader;
  readonly paragraphs = new Paragraphs<Cell, Told>(alike);

  private root: string | null = null;
  private readonly unit: string | null;
  private readonly ids: ReadonlySet<string>;
  private readonly gathered: Gathered;
  private readonly taker: Taker | null;
  // The words of the text boxes whose paragraphs were taken, by the box's index.
  private readonly inTaken = new Map<number, Lines>();

  private readonly open: OpenParagraph[] = [];
  private count = 0;
  private piece = NOWHERE;
  private readonly pieceOf: Omit<Piece, "text" | "shows">[] = [];
  private readonly tables = new Tables();
  private readonly boxes: OpenBox[] = [];
  private readonly inBoxes: OpenBox[] = [];
  private readonly changes: (Change & { readonly at: OpenSpot })[] = [];
  private readonly insertions: OpenChange[] = [];
  private readonly deletions: OpenChange[] = [];
  /** The deletion that text marked deleted outside any makes of itself. */
  private loose: OpenChange | null = null;
  private readonly links: Link[] = [];
  private readonly fields: OpenField[] = [];
  private readonly linking: OpenLink[] = [];
  private readonly actions: Action[] = [];
  // What was opened since the last run and is open still, and so stands at the next one.
  private readonly waiting = new Set<OpenSpot>();
  private readonly bookmarks = new Map<string, OpenSpot>();
  private readonly marks = new Map<string, Spot>();
  private readonly uses = new Map<string, Spot>();
  private readonly pictures: Picture[] = [];
  // The objects of other programs open, each with the paragraph it stands in.
  private readonly objects: { readonly para: OpenParagraph | null; embedded: boolean; pictured: boolean }[] = [];
  private readonly described: Described[] = [];
  private readonly tablesSaid: TableSaid[] = [];
  private readonly graphics = new Map<string, Cover>();
  // The drawings and shapes open, each with whether the file hides it or one around it; and the most ever open at once.
  private readonly shapes: { readonly name: string; hidden: boolean }[] = [];
  private deepest = 0;
  // What the drawing in hand was said to show: a picture repeats what its frame says.
  private said = new Set<string>();
  private symbols = 0;
  /** What is told of a paragraph all in one paragraph style, by the style. */
  private readonly inStyle = new Map<string, Shows>();
  private readonly held = { objects: 0, chars: 0 };

  private reading: "text" | "deleted" | "code" | null = null;
  private former: { readonly name: string; depth: number } | null = null;

  constructor(unit: string | null, ids: ReadonlySet<string>, gathered: Gathered, taker: Taker | null = null) {
    this.taker = taker;
    this.unit = unit;
    this.ids = ids;
    this.gathered = gathered;
    let told = false;
    const branch = oneBranch({
      open: (name, attrs, empty) => {
        told = true;
        this.opened(name, attrs, empty);
      },
      close: (name) => this.closed(name),
      text: (text) => this.told(text),
    });
    this.reader = {
      open: (name, attrs, empty) => {
        told = false;
        branch.open(name, attrs, empty);
        // A branch not read adds nothing, but a file only it uses is still embedded here.
        if (!told) this.used(attrs);
      },
      close: branch.close,
      text: branch.text,
    };
  }

  /** What the part holds, once it is scanned; `paragraphs` are then whole. */
  story(): Story {
    this.endLoose();
    while (this.open.length > 0) this.endParagraph();
    while (this.deletions.length > 0) this.endChange(this.deletions);
    while (this.insertions.length > 0) this.endChange(this.insertions);
    const words = this.words();
    const last = this.count - 1;
    // What stands between two paragraphs is placed at the one after it, and after the last, at the last. A part with
    // no paragraph has no place for either.
    if (last < 0) {
      this.bookmarks.clear();
      this.changes.length = 0;
    }
    for (const at of this.bookmarks.values()) at.para = Math.min(at.para, last);
    for (const { at } of this.changes) at.para = Math.min(at.para, last);
    for (const { text } of [...words.pieces, ...words.boxes]) this.held.chars += text.length;
    return {
      root: this.root,
      paragraphs: this.count,
      pieces: this.pieceOf.map((p, k) => ({ ...p, ...(words.pieces[k] ?? { text: "", shows: NO_WORDS }) })),
      tables: this.tables.all(),
      boxes: this.boxes.flatMap(({ index, first, from, cover }) =>
        first === null ? [] : [{ index, first, from, cover, ...(words.boxes[index] ?? { text: "", shows: NO_WORDS }) }],
      ),
      changes: this.changes,
      links: this.links,
      bookmarks: this.bookmarks,
      marks: this.marks,
      uses: this.uses,
      pictures: this.pictures,
      actions: this.actions,
      described: this.described,
      tablesSaid: this.tablesSaid,
      graphics: this.graphics,
      symbols: this.symbols,
      held: this.held,
    };
  }

  /** The words of each piece and each box, a line a paragraph; a box's are in no piece and in no box around it. */
  private words(): { readonly pieces: readonly Words[]; readonly boxes: readonly Words[] } {
    const pieces = this.pieceOf.map(() => new Lines());
    const boxes = this.boxes.map((b) => this.inTaken.get(b.index) ?? new Lines(b.drawn));
    for (const { text, of } of this.paragraphs) {
      const { piece, box, shows } = of;
      if (text !== "") (box === NOWHERE ? pieces[piece] : boxes[box])?.add(text, shows);
    }
    return { pieces: pieces.map((p) => p.words), boxes: boxes.map((b) => b.words) };
  }

  // ---- counting ----

  /** Counts a thing kept after the scan, with the texts it is kept with. */
  private holds(...texts: readonly (string | null)[]): void {
    this.gathered.object();
    this.held.objects++;
    let chars = 0;
    for (const text of texts) chars += text?.length ?? 0;
    this.gathered.text(chars);
    this.held.chars += chars;
  }

  // ---- places ----

  private get para(): OpenParagraph | null {
    return this.open.at(-1) ?? null;
  }

  /** Where the reading stands, or null outside a paragraph. */
  private here(): Spot | null {
    const { para } = this;
    return para === null ? null : { piece: para.piece, para: para.number, run: para.run < 0 ? null : para.run };
  }

  /** The place of the next run, in this paragraph or, outside one, in the next that holds a run. */
  private ahead(): OpenSpot {
    const spot = { piece: this.piece, para: this.para?.number ?? NOWHERE, run: null };
    this.waiting.add(spot);
    return spot;
  }

  /** Ends the wait of what closed: with no run in it, it stands at its paragraph alone, and between two paragraphs at
   * the one after it. */
  private settle(spot: OpenSpot): void {
    this.waiting.delete(spot);
    if (spot.para === NOWHERE) spot.para = this.count;
  }

  private used(attrs: Attributes): void {
    if (this.ids.size === 0 || this.para === null) return;
    const own = attrs.element.slice(0, attrs.element.indexOf(":") + 1);
    for (const { name, value } of attrs.all()) {
      // A relationship is named in a namespace of its own: `r:id` on `w:hyperlink`, never `w:id`.
      if (!name.includes(":") || name.startsWith(own) || !this.ids.has(value) || this.uses.has(value)) continue;
      const at = this.here();
      if (at === null) continue;
      this.holds(value);
      this.uses.set(owned(value), at);
      if (GRAPHICS.has(attrs.element.slice(own.length))) this.graphics.set(owned(value), this.cover());
    }
  }

  private mark(name: string, id: string | null): void {
    const at = this.here();
    const key = `${name} ${id ?? ""}`;
    if (id === null || at === null || this.marks.has(key)) return;
    this.holds(key);
    this.marks.set(owned(key), at);
  }

  // ---- text ----

  private told(text: string): void {
    if (this.reading === null) return;
    if (this.reading !== "code") this.symbols += symbolsIn(text);
    if (this.reading === "code") {
      const field = this.fields.at(-1);
      if (field === undefined || field.told) return;
      this.gathered.text(text.length);
      field.code.add(text);
    } else if (this.reading === "deleted" && this.deletions.length === 0) {
      this.loose ??= this.newLoose();
      this.gathered.text(text.length);
      this.change(this.loose, text);
    } else this.put(text);
  }

  // canon:pzyr5w — Text from the envelope is never presented as the document's own text
  private newLoose(): OpenChange {
    this.holds();
    const at = this.here() ?? { piece: this.piece, para: NOWHERE, run: null };
    return { change: "deletion", author: null, date: null, at: { ...at }, text: new Kept(), parted: false };
  }

  private endLoose(): void {
    if (this.loose !== null) this.keepChange(this.loose);
    this.loose = null;
  }

  /** Text goes to the deletion it stands in, and is then no part of what the document says; else to its paragraph, and
   * to each insertion open around it. */
  private put(text: string): void {
    if (text === "") return;
    const deletion = this.deletions.at(-1);
    if (deletion !== undefined) {
      this.gathered.text(text.length);
      this.change(deletion, text);
      return;
    }
    const { para } = this;
    if (para === null) return;
    const field = this.fields.at(-1);
    if (field !== undefined && isVisible(text)) field.shown = true;
    this.gathered.text(text.length);
    para.text.add(text);
    this.showsIn(para, text);
    for (const insertion of this.insertions) {
      this.gathered.text(text.length);
      this.change(insertion, text);
    }
  }

  /** Takes what the run in hand says of whether its words show. */
  private showsIn(para: OpenParagraph, text: string): void {
    const { vanish, runStyle } = para;
    if ((vanish === null && runStyle === null && para.plain) || !isVisible(text)) return;
    if (vanish === false) para.shown = true;
    else if (vanish === true) para.hid = true;
    else if (runStyle === null) para.plain = true;
    else {
      para.runStyles ??= new Set();
      para.runStyles.add(runStyle);
    }
  }

  private showsOf(para: OpenParagraph): Shows {
    const { shown, hid, plain, runStyles, style } = para;
    if (runStyles === null && !plain) return shown ? (hid ? { ...SHOWN, hid } : SHOWN) : hid ? HIDDEN : NO_WORDS;
    const own = `${style ?? ""}\u0000`;
    if (runStyles !== null) {
      // Each is a text of its own, the paragraph's style in it.
      for (const run of runStyles) this.gathered.text(own.length + run.length);
      para.stated += runStyles.size * own.length + Array.from(runStyles).reduce((n, run) => n + run.length, 0);
      if (this.gathered.refusal !== null) return NO_WORDS;
    }
    if (runStyles !== null || shown || hid)
      return {
        shown,
        hid,
        by: new Set([...(plain ? [own] : []), ...Array.from(runStyles ?? [], (run) => own + run)]),
      };
    let known = this.inStyle.get(own);
    if (known === undefined) {
      known = { shown, hid, by: new Set([own]) };
      this.inStyle.set(own, known);
    }
    return known;
  }

  /** What the file says a drawing shows, once for each drawing. */
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  private describe(...said: readonly (string | null)[]): void {
    const at = this.here();
    if (at === null) return;
    const text = said.filter((s) => s !== null && isVisible(s)).join("\n");
    if (text === "" || this.said.has(text)) return;
    this.holds(text);
    const own = owned(text);
    this.said.add(own);
    this.described.push({ at, text: own, cover: this.cover() });
  }

  /** The same of the table in hand, its caption and its description a line each. */
  private describeTable(said: string | null): void {
    const { table } = this.tables;
    if (table === null || said === null || !isVisible(said)) return;
    this.holds(said);
    let one = this.tablesSaid.at(-1);
    if (one?.table !== table) {
      one = { table, at: { piece: this.piece, para: this.count, run: null }, lines: [] };
      this.tablesSaid.push(one);
    }
    one.lines.push(owned(said));
  }

  // ---- what is not shown ----

  private openShape(name: string, attrs: Attributes): void {
    const hidden = (this.shapes.at(-1)?.hidden ?? false) || (DRAWN.has(name) && UNSEEN.test(attrs.get("style") ?? ""));
    this.shapes.push({ name, hidden });
    if (this.shapes.length <= this.deepest) return;
    this.deepest = this.shapes.length;
    this.gathered.object();
  }

  /** What may hide what is drawn here. */
  private cover(): Cover {
    const { para } = this;
    const gone = this.deletions.length > 0 || (this.shapes.at(-1)?.hidden ?? false);
    if (para === null) return { gone, run: SHOWN, box: this.inBoxes.at(-1)?.index ?? NOWHERE };
    const { vanish, style, runStyle, box } = para;
    if (vanish !== null) return { gone, run: vanish ? HIDDEN : SHOWN, box };
    return { gone, run: { ...NO_WORDS, by: new Set([`${style ?? ""}\u0000${runStyle ?? ""}`]) }, box };
  }

  private change(change: OpenChange, text: string): void {
    if (change.parted && !change.text.empty) change.text.add("\n");
    change.parted = false;
    if (change.at.para === NOWHERE && this.para !== null) change.at.para = this.para.number;
    change.text.add(text);
  }

  /** A character an element stands for, which is text only inside a run. */
  private putInRun(text: string): void {
    if ((this.para?.runs ?? 0) > 0) this.put(text);
  }

  // ---- elements ----

  private opened(name: string, attrs: Attributes, empty: boolean): void {
    this.root ??= name;
    this.endLoose();
    if (this.former !== null) {
      if (!CONTENT.has(name)) {
        if (name === this.former.name && !empty) this.former.depth++;
        return;
      }
      this.former = null;
    }
    // `pPrChange`, `tcPrChange` and their like hold properties as they were before a tracked change of them.
    if (name.endsWith("Change")) {
      if (!empty) this.former = { name, depth: 1 };
      return;
    }
    this.used(attrs);
    if (this.tables.open(name, attrs, empty)) {
      if (name === "tbl") this.holds();
      else if (name === "tc" && this.taker === null) this.gathered.paragraph();
      return;
    }
    const shape = HIDEABLE.has(name) && attrs.element.includes(":");
    if (shape) this.openShape(name, attrs);
    if (this.para?.inProperties === true && DELETES.has(name)) this.para.endDeleted = true;
    if (INSERTS.has(name)) this.openChange("insertion", this.insertions, attrs, empty);
    else if (DELETES.has(name)) this.openChange("deletion", this.deletions, attrs, empty);
    else if (name === this.unit) this.openPiece(attrs, empty);
    else this.openedInText(name, attrs, empty);
    if (shape && empty) this.shapes.pop();
  }

  private openedInText(name: string, attrs: Attributes, empty: boolean): void {
    const { para } = this;
    switch (name) {
      case "p":
        this.openParagraph(empty);
        break;
      case "r":
        if (para === null || empty) break;
        para.run++;
        para.runs++;
        para.vanish = null;
        para.runStyle = null;
        for (const spot of this.waiting) {
          if (spot.para === NOWHERE) spot.para = para.number;
          if (spot.para === para.number) spot.run = para.run;
        }
        this.waiting.clear();
        break;
      case "t":
        if (!empty) this.reading = "text";
        break;
      case "delText":
        if (!empty) this.reading = "deleted";
        break;
      case "instrText":
        if (!empty) this.reading = "code";
        break;
      case "tab":
      case "ptab":
        this.putInRun("\t");
        break;
      case "br":
      case "cr":
        this.putInRun("\n");
        break;
      case "noBreakHyphen":
        this.putInRun("-");
        break;
      case "sym":
        if ((para?.runs ?? 0) > 0 && symbolOf(attrs) === "") this.symbols++;
        this.putInRun(symbolOf(attrs));
        break;
      case "vanish":
        if (para === null) break;
        if (para.runs > 0) para.vanish = isOn(attrs);
        else para.endHidden = isOn(attrs);
        break;
      case "rStyle":
        // The style of the paragraph's own end is no run's.
        if (para !== null && para.runs > 0) para.runStyle = owned(attrs.get("val") ?? "") || null;
        break;
      case "numId":
        if (para !== null) para.list = owned(attrs.get("val") ?? "") || null;
        break;
      case "ilvl":
        if (para !== null) para.level = outlineOf(attrs.get("val"));
        break;
      case "drawing":
      case "pict":
        this.said = new Set();
        break;
      case "pPr":
        if (para !== null && para.runs === 0) para.inProperties = !empty;
        break;
      case "tblCaption":
      case "tblDescription":
        this.describeTable(attrs.get("val"));
        break;
      case "docPr":
      case "cNvPr":
        this.hideShape(attrs);
        this.describe(attrs.get("title"), attrs.get("descr"));
        break;
      case "pStyle":
        if (para === null) break;
        para.style = owned(attrs.get("val") ?? "") || null;
        this.gathered.text(para.style?.length ?? 0);
        para.stated += para.style?.length ?? 0;
        break;
      case "outlineLvl":
        if (para !== null) para.outline = outlineOf(attrs.get("val"));
        break;
      case "blip":
      case "imagedata":
        this.shows();
        break;
      case "fill": {
        // A shape or the page filled with a picture. One that repeats as a pattern is drawn, as a hatching is.
        const picture = attrs.prefixed("id") ?? attrs.prefixed("relid");
        if (picture !== null && attrs.get("type") !== "pattern") this.shows();
        break;
      }
      case "object":
        if (!empty) this.objects.push({ para, embedded: false, pictured: false });
        break;
      case "OLEObject": {
        const object = this.objects.at(-1);
        if (object !== undefined && attrs.get("Type") !== "Link") object.embedded = true;
        break;
      }
      case "txbxContent":
        if (!empty) this.openBox();
        break;
      case "textpath":
        this.drawn(attrs.get("string") ?? "");
        break;
      case "hyperlink":
        this.link(name, attrs.prefixed("id"), null, attrs.get("anchor"), empty);
        break;
      case "fldSimple": {
        const link = this.does(attrs.get("instr") ?? "");
        this.link(name, null, link?.url ?? null, link?.anchor ?? null, empty);
        break;
      }
      case "fldChar":
        this.field(attrs.get("fldCharType"));
        break;
      case "bookmarkStart": {
        const mark = attrs.get("name");
        if (mark === null || this.bookmarks.has(mark)) break;
        this.holds(mark);
        this.bookmarks.set(owned(mark), { piece: this.piece, para: para?.number ?? this.count, run: null });
        break;
      }
      case "ddList": {
        const field = this.fields.at(-1);
        if (field !== undefined) field.list = { chosen: null, usual: 0, entries: [] };
        break;
      }
      case "result":
      case "default":
      case "listEntry":
        this.choice(name, attrs.get("val") ?? "");
        break;
      case "footnoteReference":
        this.mark("footnote", attrs.get("id"));
        break;
      case "endnoteReference":
        this.mark("endnote", attrs.get("id"));
        break;
      case "commentReference":
        this.mark("comment", attrs.get("id"));
        break;
      default:
        if (DRAWN.has(name) && attrs.element.includes(":")) this.describe(attrs.get("alt"));
    }
  }

  private hideShape(attrs: Attributes): void {
    const shape = this.shapes.at(-1);
    if (shape !== undefined && /^(?:1|true)$/.test(attrs.get("hidden") ?? "")) shape.hidden = true;
  }

  private closed(name: string): void {
    this.endLoose();
    if (this.former !== null) {
      if (!CONTENT.has(name)) {
        if (name === this.former.name && --this.former.depth === 0) this.former = null;
        return;
      }
      this.former = null;
    }
    this.tables.close(name);
    if (this.shapes.at(-1)?.name === name) this.shapes.pop();
    if (name === "pPr" && this.para !== null) this.para.inProperties = false;
    if (INSERTS.has(name)) this.endChange(this.insertions);
    else if (DELETES.has(name)) this.endChange(this.deletions);
    else if (name === this.unit) this.piece = NOWHERE;
    else if (name === "p") this.endParagraph();
    else if (name === "r" && this.para !== null) this.para.runs = Math.max(0, this.para.runs - 1);
    else if (name === "t" || name === "delText" || name === "instrText") this.reading = null;
    else if (name === "txbxContent") this.inBoxes.pop();
    else if (name === "object") this.endObject();
    else if (name === this.linking.at(-1)?.name) {
      const spot = this.linking.pop()?.spot ?? null;
      if (spot !== null) this.settle(spot);
    }
  }

  private openPiece(attrs: Attributes, empty: boolean): void {
    const stated = (local: string): string | null => {
      const value = attrs.get(local);
      return value === null ? null : owned(value);
    };
    if (!empty) this.piece = this.pieceOf.length;
    const piece = {
      id: stated("id"),
      type: stated("type"),
      author: stated("author"),
      date: stated("date"),
      initials: stated("initials"),
    };
    this.holds(piece.id, piece.type, piece.author, piece.date, piece.initials);
    this.pieceOf.push(piece);
  }

  /** A picture stands here. The likeness of another program's object waits for the object's end, which tells whether the
   * file holds the object, and so states it as not opened. */
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  private shows(): void {
    const { para } = this;
    const object = this.objects.at(-1);
    if (object !== undefined && object.para === para) object.pictured = true;
    else if (para !== null) para.picture = true;
    else {
      this.holds();
      this.pictures.push({
        at: { piece: this.piece, para: NOWHERE, run: null },
        box: this.inBoxes.at(-1)?.index ?? NOWHERE,
      });
    }
  }

  private endObject(): void {
    const object = this.objects.pop();
    if (object?.pictured === true && !object.embedded) this.shows();
  }

  private openBox(): void {
    this.holds();
    const box: OpenBox = { index: this.boxes.length, first: null, from: this.here(), drawn: null, cover: this.cover() };
    this.boxes.push(box);
    this.inBoxes.push(box);
  }

  /** Words a file draws, as a watermark is: they are in no paragraph's text. */
  private drawn(words: string): void {
    const from = this.here();
    if (words === "" || from === null) return;
    this.holds();
    this.gathered.text(words.length);
    const first = { ...from, run: null };
    this.boxes.push({ index: this.boxes.length, first, from, drawn: owned(words), cover: this.cover() });
  }

  private openParagraph(empty: boolean): void {
    this.gathered.paragraph();
    const box = this.inBoxes.at(-1);
    const para: OpenParagraph = {
      number: this.count++,
      piece: this.piece,
      box: box?.index ?? NOWHERE,
      cell: this.tables.cell,
      text: new Kept(),
      run: NOWHERE,
      runs: 0,
      picture: false,
      style: null,
      outline: null,
      list: null,
      level: null,
      endHidden: false,
      endDeleted: false,
      stated: 0,
      inProperties: false,
      vanish: null,
      runStyle: null,
      shown: false,
      hid: false,
      plain: false,
      runStyles: null,
    };
    if (box !== undefined) box.first ??= { piece: para.piece, para: para.number, run: null };
    for (const change of [this.deletions.at(-1), this.insertions.at(-1)])
      if (change !== undefined) change.parted = true;
    if (empty) this.keep(para);
    else this.open.push(para);
  }

  private endParagraph(): void {
    const para = this.open.pop();
    if (para !== undefined) this.keep(para);
  }

  private keep(para: OpenParagraph): void {
    const { number, piece, box, cell, style, outline, endHidden, endDeleted } = para;
    const text = para.text.text();
    const list = para.list === null && para.level === null ? null : { list: para.list, level: para.level };
    const shows = this.showsOf(para);
    this.paragraphs.set(number, text, cell, { piece, box, style, outline, list, shows, endHidden, endDeleted });
    if (para.picture) {
      this.holds();
      this.pictures.push({ at: { piece, para: number, run: null }, box });
    }
    if (this.taker === null) return;
    this.gathered.release(0, para.stated);
    // One that another stands in has the number before it, and is given first.
    this.gives(this.taker, this.open[0]?.number ?? this.count);
  }

  private gives(taker: Taker, end: number): void {
    for (const [number, one] of this.paragraphs.taken(end)) {
      const { text, of } = one;
      if (of.box === NOWHERE) this.gathered.release(1, text.length);
      else if (text !== "") {
        let lines = this.inTaken.get(of.box);
        if (lines === undefined) {
          lines = new Lines(this.boxes[of.box]?.drawn ?? null);
          this.inTaken.set(of.box, lines);
        }
        lines.add(text, of.shows);
      }
      taker(number, one);
    }
  }

  private openChange(change: Change["change"], into: OpenChange[], attrs: Attributes, empty: boolean): void {
    // One that holds nothing marks a paragraph's end, a row or a cell, and changes no text.
    if (empty) return;
    const [author, date] = [attrs.get("author"), attrs.get("date")];
    this.holds(author, date);
    // Its words are held beside its places.
    this.gathered.paragraph();
    into.push({
      change,
      author: author === null ? null : owned(author),
      date: date === null ? null : owned(date),
      at: this.ahead(),
      text: new Kept(),
      parted: false,
    });
  }

  private endChange(from: OpenChange[]): void {
    const ended = from.pop();
    if (ended !== undefined) this.keepChange(ended);
  }

  // One with neither a run nor text in it marks a paragraph's end and changes no text.
  private keepChange({ change, author, date, at, text }: OpenChange): void {
    this.settle(at);
    if (at.run === null && text.empty) return;
    const words = text.text();
    this.held.chars += words.length;
    this.changes.push({ change, author, date, at, text: words });
  }

  /** A link an element makes, placed at its first run. */
  private link(name: string, rid: string | null, url: string | null, anchor: string | null, empty: boolean): void {
    const none = this.para === null || (rid === null && url === null && anchor === null);
    const own = (text: string | null): string | null => (text === null ? null : owned(text));
    this.holds(...(none ? [] : [rid, url, anchor]));
    const spot = none ? null : this.ahead();
    if (spot !== null) this.links.push({ at: spot, rid: own(rid), url: own(url), anchor: own(anchor) });
    if (!empty) this.linking.push({ name, spot });
    else if (spot !== null) this.settle(spot);
  }

  /** Takes what a field's code does on opening, and gives what it links to or fetches; null for neither. */
  private does(code: string): { readonly url: string | null; readonly anchor: string | null } | null {
    const link = linkOfField(code);
    if (link !== null) return link;
    const acts = actionOfField(code);
    if (acts === null) return null;
    this.holds(acts.action.target);
    this.actions.push(acts.action);
    return acts.url === null ? null : { url: acts.url, anchor: null };
  }

  /** Takes what a form's drop-down list states: its entries, and which of them is chosen, or else is so at first. */
  private choice(name: string, value: string): void {
    const list = this.fields.at(-1)?.list;
    if (list === null || list === undefined) return;
    if (name === "listEntry") {
      this.gathered.object();
      this.gathered.text(value.length);
      list.entries.push(owned(value));
    } else if (/^\d{1,9}$/.test(value)) list[name === "result" ? "chosen" : "usual"] = Number(value);
  }

  /** A field's code stands between its beginning and its separator, or its end where it has no result. A form's list
   * shows the entry chosen, which most programs write nowhere else. */
  // canon:x48v7a — Every document is held whole and its text read whole, every part searchable and citable
  private field(part: string | null): void {
    if (part === "begin") {
      this.gathered.object();
      this.fields.push({ at: this.here(), code: new Kept(), told: false, list: null, shown: false });
      return;
    }
    const field = this.fields.at(-1);
    if (field === undefined) return;
    if (!field.told) {
      field.told = true;
      const code = field.code.text();
      // What a field is read with is let go with it; what is kept of it is counted by itself.
      this.gathered.release(0, code.length);
      const link = this.does(code);
      if (link !== null && field.at !== null) {
        this.holds(link.url, link.anchor);
        this.links.push({ at: field.at, rid: null, url: link.url, anchor: link.anchor });
      }
    }
    if (part !== "end") return;
    this.fields.pop();
    const { list, shown } = field;
    if (list !== null && !shown) this.put(list.entries[list.chosen ?? list.usual] ?? "");
    const entries = list?.entries ?? [];
    this.gathered.release(
      2 + 2 * entries.length,
      entries.reduce((n, entry) => n + entry.length, 0),
    );
  }
}
