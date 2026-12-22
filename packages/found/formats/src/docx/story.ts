// The one reading of a Word part that holds text: the body, the notes, the comments, a header or a footer, all written
// in the same markup. In one pass it gives the part's paragraphs with their text, and the places of everything a
// document hangs on them: tables, text boxes, tracked changes, links, bookmarks, pictures and the marks of notes.
//
// A paragraph's number is its place in the part as its element opens, in a table's cell or a text box alike. A
// paragraph can hold another, since a text box stands inside a run: the inner one takes the next number, and the outer
// goes on after it. Runs are numbered within their paragraph wherever they stand, inside a link or a change too.

import type { TableRead } from "../../contract.ts";
import type { Gathered } from "../office/parts.ts";
import { type Attributes, oneBranch, type PartReader } from "../office/scan.ts";
import { isVisible } from "../units.ts";
import { Kept, owned } from "./kept.ts";
import { outlineOf } from "./styles.ts";
import { type Cell, Tables } from "./tables.ts";

/** A place in a part: the paragraph by its number and the run in it, both from zero, and the piece (a note, a comment)
 * the paragraph is in, -1 in a part that is one text. */
export type Spot = { readonly piece: number; readonly para: number; readonly run: number | null };

/** A paragraph as read, one of a text box with its box's index and else -1. */
export type Paragraph = {
  readonly piece: number;
  readonly box: number;
  readonly cell: Cell | null;
  readonly text: string;
  readonly style: string | null;
  readonly outline: number | null;
};

/** A note, a comment, or the whole of a header or footer: what its element states, each null where it does not. */
export type Piece = {
  readonly id: string | null;
  readonly type: string | null;
  readonly author: string | null;
  readonly date: string | null;
  readonly initials: string | null;
  readonly text: string;
};

/** A text box: its first paragraph's place, the place in the text around it that it hangs from, and its words. */
export type Box = { readonly first: Spot; readonly from: Spot | null; readonly text: string };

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
  /** The paragraphs whose only content is a picture. */
  readonly pictures: readonly Spot[];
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
};
type OpenSpot = { readonly piece: number; para: number; run: number | null };
type OpenChange = Pick<Change, "change" | "author" | "date"> & {
  readonly at: OpenSpot;
  readonly text: Kept;
  /** Whether a paragraph began since its last text: what it holds of two paragraphs is two lines. */
  parted: boolean;
};
type OpenBox = { readonly index: number; first: Spot | null; readonly from: Spot | null };
type OpenField = { readonly at: Spot | null; readonly code: Kept; told: boolean };

const NOWHERE = -1;

const INSERTS: ReadonlySet<string> = new Set(["ins", "moveTo"]);
const DELETES: ReadonlySet<string> = new Set(["del", "moveFrom"]);
// What never stands inside a former state of properties, so that one left open hides nothing after it.
const CONTENT: ReadonlySet<string> = new Set(["p", "r", "t", "tbl", "tr", "tc"]);

/** The character a symbol element names; empty for one of a symbol font's own codes, which name no character. */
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
    let word = "";
    for (i += quoted ? 1 : 0; i < n; i++) {
      const c = code.charAt(i);
      if (c === '"' || (!quoted && /\s/.test(c))) break;
      if (quoted && c === "\\" && /["\\]/.test(code.charAt(i + 1))) word += code.charAt(++i);
      else word += c;
    }
    if (quoted) i++;
    yield { word, quoted };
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

/** Reads one part. `unit` is the element that divides it into pieces, null where the part is one text. `ids` are its
 * relationships' ids. */
export class StoryReader {
  /** What the scan of the part is told to. */
  readonly reader: PartReader;
  readonly paragraphs: Paragraph[] = [];

  private root: string | null = null;
  private readonly unit: string | null;
  private readonly ids: ReadonlySet<string>;
  private readonly gathered: Gathered;

  private readonly open: OpenParagraph[] = [];
  private count = 0;
  private piece = NOWHERE;
  private readonly pieceOf: Omit<Piece, "text">[] = [];
  private readonly tables = new Tables();
  private readonly boxes: OpenBox[] = [];
  private readonly inBoxes: OpenBox[] = [];
  private readonly changes: Change[] = [];
  private readonly insertions: OpenChange[] = [];
  private readonly deletions: OpenChange[] = [];
  private readonly links: Link[] = [];
  private readonly fields: OpenField[] = [];
  // What was opened since the last run and so stands at the next one.
  private waiting: OpenSpot[] = [];
  private readonly bookmarks = new Map<string, OpenSpot>();
  private readonly marks = new Map<string, Spot>();
  private readonly uses = new Map<string, Spot>();
  private readonly pictures: Spot[] = [];

  private reading: "text" | "deleted" | "code" | null = null;
  private former: { readonly name: string; depth: number } | null = null;

  constructor(unit: string | null, ids: ReadonlySet<string>, gathered: Gathered) {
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
      text: (text) => this.said(text),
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
    while (this.open.length > 0) this.endParagraph();
    while (this.deletions.length > 0) this.endChange(this.deletions);
    while (this.insertions.length > 0) this.endChange(this.insertions);
    const words = this.words();
    const last = this.count - 1;
    // A bookmark between two paragraphs names the one after it, and after the last, the last.
    for (const [name, at] of this.bookmarks)
      if (last < 0) this.bookmarks.delete(name);
      else at.para = Math.min(at.para, last);
    return {
      root: this.root,
      paragraphs: this.count,
      pieces: this.pieceOf.map((p, k) => ({ ...p, text: words.pieces[k] ?? "" })),
      tables: this.tables.all(),
      boxes: this.boxes.flatMap(({ index, first, from }) =>
        first === null ? [] : [{ first, from, text: words.boxes[index] ?? "" }],
      ),
      changes: this.changes,
      links: this.links,
      bookmarks: this.bookmarks,
      marks: this.marks,
      uses: this.uses,
      pictures: this.pictures,
    };
  }

  /** The words of each piece and each box, a line a paragraph; a box's are in no piece and in no box around it. */
  private words(): { readonly pieces: readonly string[]; readonly boxes: readonly string[] } {
    const pieces: string[][] = this.pieceOf.map(() => []);
    const boxes: string[][] = this.boxes.map(() => []);
    for (const { piece, box, text } of this.paragraphs)
      if (text !== "") (box === NOWHERE ? pieces[piece] : boxes[box])?.push(text);
    return { pieces: pieces.map((p) => p.join("\n")), boxes: boxes.map((b) => b.join("\n")) };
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
    this.waiting.push(spot);
    return spot;
  }

  private used(attrs: Attributes): void {
    if (this.ids.size === 0 || this.para === null) return;
    const own = attrs.element.slice(0, attrs.element.indexOf(":") + 1);
    for (const { name, value } of attrs.all()) {
      // A relationship is named in a namespace of its own: `r:id` on `w:hyperlink`, never `w:id`.
      if (!name.includes(":") || name.startsWith(own) || !this.ids.has(value) || this.uses.has(value)) continue;
      const at = this.here();
      if (at !== null) this.uses.set(owned(value), at);
    }
  }

  private mark(name: string, id: string | null): void {
    const at = this.here();
    const key = `${name} ${id ?? ""}`;
    if (id === null || at === null || this.marks.has(key)) return;
    this.gathered.object();
    this.marks.set(owned(key), at);
  }

  // ---- text ----

  private said(text: string): void {
    if (this.reading === null) return;
    if (this.reading === "code") {
      const field = this.fields.at(-1);
      if (field === undefined || field.told) return;
      this.gathered.text(text.length);
      field.code.add(text);
    } else this.put(text);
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
    this.gathered.text(text.length);
    para.text.add(text);
    for (const insertion of this.insertions) {
      this.gathered.text(text.length);
      this.change(insertion, text);
    }
  }

  private change(change: OpenChange, text: string): void {
    if (change.parted && !change.text.empty) change.text.add("\n");
    change.parted = false;
    change.text.add(text);
  }

  /** A character an element stands for, which is text only inside a run. */
  private putInRun(text: string): void {
    if ((this.para?.runs ?? 0) > 0) this.put(text);
  }

  // ---- elements ----

  private opened(name: string, attrs: Attributes, empty: boolean): void {
    this.root ??= name;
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
      if (name === "tbl" || name === "tc") this.gathered.object();
      return;
    }
    if (INSERTS.has(name)) this.openChange("insertion", this.insertions, attrs, empty);
    else if (DELETES.has(name)) this.openChange("deletion", this.deletions, attrs, empty);
    else if (name === this.unit) this.openPiece(attrs, empty);
    else this.openedInText(name, attrs, empty);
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
        for (const spot of this.waiting) {
          if (spot.para === NOWHERE) spot.para = para.number;
          if (spot.para === para.number) spot.run = para.run;
        }
        this.waiting = [];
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
        this.putInRun(symbolOf(attrs));
        break;
      case "pStyle":
        if (para !== null) para.style = owned(attrs.get("val") ?? "") || null;
        break;
      case "outlineLvl":
        if (para !== null) para.outline = outlineOf(attrs.get("val"));
        break;
      case "blip":
      case "imagedata":
        if (para !== null) para.picture = true;
        break;
      case "txbxContent":
        if (!empty) this.openBox();
        break;
      case "hyperlink":
        this.link(attrs.prefixed("id"), null, attrs.get("anchor"));
        break;
      case "fldSimple": {
        const link = linkOfField(attrs.get("instr") ?? "");
        if (link !== null) this.link(null, link.url, link.anchor);
        break;
      }
      case "fldChar":
        this.field(attrs.get("fldCharType"));
        break;
      case "bookmarkStart": {
        const mark = attrs.get("name");
        if (mark === null || this.bookmarks.has(mark)) break;
        this.gathered.object();
        this.bookmarks.set(owned(mark), { piece: this.piece, para: para?.number ?? this.count, run: null });
        break;
      }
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
    }
  }

  private closed(name: string): void {
    if (this.former !== null) {
      if (!CONTENT.has(name)) {
        if (name === this.former.name && --this.former.depth === 0) this.former = null;
        return;
      }
      this.former = null;
    }
    this.tables.close(name);
    if (INSERTS.has(name)) this.endChange(this.insertions);
    else if (DELETES.has(name)) this.endChange(this.deletions);
    else if (name === this.unit) this.piece = NOWHERE;
    else if (name === "p") this.endParagraph();
    else if (name === "r" && this.para !== null) this.para.runs = Math.max(0, this.para.runs - 1);
    else if (name === "t" || name === "delText" || name === "instrText") this.reading = null;
    else if (name === "txbxContent") this.inBoxes.pop();
  }

  private openPiece(attrs: Attributes, empty: boolean): void {
    this.gathered.object();
    const stated = (local: string): string | null => {
      const value = attrs.get(local);
      return value === null ? null : owned(value);
    };
    if (!empty) this.piece = this.pieceOf.length;
    this.pieceOf.push({
      id: stated("id"),
      type: stated("type"),
      author: stated("author"),
      date: stated("date"),
      initials: stated("initials"),
    });
  }

  private openBox(): void {
    this.gathered.object();
    const box: OpenBox = { index: this.boxes.length, first: null, from: this.here() };
    this.boxes.push(box);
    this.inBoxes.push(box);
  }

  private openParagraph(empty: boolean): void {
    this.gathered.object();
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
    const { number, piece, box, cell, style, outline } = para;
    const text = para.text.text();
    this.paragraphs[number] = { piece, box, cell, text, style, outline };
    if (para.picture && !isVisible(text)) this.pictures.push({ piece, para: number, run: null });
  }

  private openChange(change: Change["change"], into: OpenChange[], attrs: Attributes, empty: boolean): void {
    // One that holds nothing marks a paragraph's end, a row or a cell, and changes no text.
    if (empty) return;
    this.gathered.object();
    const [author, date] = [attrs.get("author"), attrs.get("date")];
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
    if (ended === undefined || ended.at.run === null) return;
    const { change, author, date, at, text } = ended;
    this.changes.push({ change, author, date, at, text: text.text() });
  }

  private link(rid: string | null, url: string | null, anchor: string | null): void {
    this.gathered.object();
    if (this.para === null || (rid === null && url === null && anchor === null)) return;
    const own = (text: string | null): string | null => (text === null ? null : owned(text));
    this.links.push({ at: this.ahead(), rid: own(rid), url: own(url), anchor: own(anchor) });
  }

  /** A field's code stands between its beginning and its separator, or its end where it has no result. */
  private field(part: string | null): void {
    if (part === "begin") {
      this.gathered.object();
      this.fields.push({ at: this.here(), code: new Kept(), told: false });
      return;
    }
    const field = this.fields.at(-1);
    if (field === undefined) return;
    if (!field.told) {
      field.told = true;
      const link = linkOfField(field.code.text());
      if (link !== null && field.at !== null) {
        this.gathered.object();
        this.links.push({ at: field.at, rid: null, url: link.url, anchor: link.anchor });
      }
    }
    if (part === "end") this.fields.pop();
  }
}
