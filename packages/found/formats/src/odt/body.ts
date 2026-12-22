// The body of an OpenDocument text: its paragraphs in order, table cells' included, each by its index from zero; the
// pieces that hang in it (notes, comments, text boxes) and the changes it tracks, each apart from the paragraph it
// stands in; its tables, its links and the places they name.

import type { TableRead } from "../../contract.ts";
import { cellName, GRID_COLUMNS, GRID_ROWS } from "../address.ts";
import { Holder, LINKS, type Made, type Missed, type Paragraph, Piece, unsigned, Walk } from "../odf/walk.ts";
import type { Attributes } from "../office/scan.ts";
import { type Element, isVisible, paraPlace, tablePlace } from "../units.ts";

/** A table as it is walked: its number, its rows and columns so far, repeats included, and the cell open in it. */
type Table = {
  readonly index: number;
  rows: number;
  columns: number;
  row: number;
  column: number;
  /** `undefined` outside a cell, `null` in one past any grid. */
  cell: string | null | undefined;
};

/** A change the document tracks: what its declaration states, and the words deleted, which stand there; the words
 * inserted stand in the body between two marks. */
export type Change = {
  readonly id: string | null;
  readonly change: "insertion" | "deletion";
  readonly deleted: Piece;
  /** What its author wrote of it, signed as it is; `null` for nothing. */
  comment: Piece | null;
};

type Inserted = { readonly holder: Holder; text: string; ended: boolean };

/** The drawings that hold words of their own, as a text box does. */
const SHAPES: ReadonlySet<string> = new Set([
  "draw:text-box",
  "draw:custom-shape",
  "draw:rect",
  "draw:ellipse",
  "draw:circle",
  "draw:line",
  "draw:polyline",
  "draw:polygon",
  "draw:regular-polygon",
  "draw:path",
  "draw:connector",
  "draw:measure",
  "draw:caption",
  "draw:image",
]);

// A repeat as a file states it; one it states wrongly is one.
const repeated = (value: string | null): number => {
  const n = value !== null && /^\d{1,15}$/.test(value.trim()) ? Number(value) : 1;
  return n > 0 ? n : 1;
};
// A figure repeats have carried past what a number holds exactly is no figure.
const counted = (n: number): number | null => (Number.isSafeInteger(n) ? n : null);

export class TextBody extends Walk {
  /** The body's paragraphs that show something. */
  readonly elements: Element[] = [];
  /** The pieces outside the body, in the order they open. */
  readonly pieces: Piece[] = [];
  readonly changes: Change[] = [];
  readonly links: Made[] = [];
  readonly missed: Missed[] = [];
  /** The place each embedded object is drawn at, by its member's name as the part writes it. */
  readonly objects = new Map<string, () => Element["place"] | null>();
  readonly tables: Table[] = [];
  /** The paragraph each bookmark stands in, and each named table. */
  readonly bookmarks = new Map<string, number>();
  readonly tableNames = new Map<string, number>();
  /** The paragraph each change is marked at, `null` for one marked before any. */
  readonly marks = new Map<string, number | null>();
  /** Whether the part holds the body of a text at all. */
  found = false;

  /** The place of a piece, once every piece has one. */
  private readonly placeOf: (piece: Piece) => Element["place"] | null;
  private readonly body = new Holder();
  private para = -1;
  private inBody = false;
  // Bodies within the body, which no file has: their ends are not its end.
  private nested = 0;
  // The declaration of tracked changes, whose words are not the document's as it stands.
  private tracked = false;
  // How many notes and comments are open: their paragraphs are none of the body's.
  private apart = 0;
  private region: string | null = null;
  private readonly opened: boolean[] = [];
  private readonly openTables: Table[] = [];
  private readonly frames: { picture: boolean; object: boolean }[] = [];
  private readonly headings: (number | null | undefined)[] = [];
  private readonly inserted = new Map<string, Inserted>();
  private readonly running = new Set<Inserted>();

  constructor(part: string, gathered: ConstructorParameters<typeof Walk>[1], placeOf: TextBody["placeOf"]) {
    super(part, gathered);
    this.placeOf = placeOf;
  }

  /** The body's paragraphs, empty ones and those of its text boxes included. */
  get paragraphs(): number {
    return this.para + 1;
  }

  /** The words inserted between a change's two marks, `null` where either is missing. */
  insertedText(id: string | null): string | null {
    const words = id === null ? undefined : this.inserted.get(id);
    return words?.ended === true ? words.text : null;
  }

  private get here(): number | null {
    return this.para < 0 ? null : this.para;
  }

  /** The place of what stands here: the piece's whose words these are, or the paragraph's. */
  private place(): () => Element["place"] | null {
    const { holder, here } = this;
    const para = here === null ? null : paraPlace(here);
    return holder instanceof Piece ? () => this.placeOf(holder) ?? para : () => para;
  }

  // ---- paragraphs ----

  protected override paragraphOpens(name: string, attrs: Attributes): Holder | null {
    const { holder } = this;
    // What a declaration of changes holds outside a change's own words is no text.
    if (holder === null || (!(holder instanceof Piece) && (holder !== this.body || this.tracked))) return null;
    const slotted = !this.tracked && this.apart === 0 && this.paragraphsOpen === 0;
    if (slotted) {
      this.para++;
      if (holder instanceof Piece && holder.lines.length === 0) holder.para = this.para;
    }
    const level = attrs.get("outline-level")?.trim() ?? "";
    this.headings.push(name === "text:p" ? undefined : /^[1-9]\d{0,3}$/.test(level) ? Number(level) : null);
    if (holder instanceof Piece) this.lineEnds.push(this.lineOf(holder));
    for (const words of this.running) this.adds(words, holder, words.text === "" ? "" : "\n");
    return holder;
  }

  private readonly lineEnds: ((text: string) => void)[] = [];

  protected override paragraphCloses(holder: Holder, paragraph: Paragraph): void {
    const heading = this.headings.pop();
    const { text } = paragraph;
    if (holder instanceof Piece) {
      this.lineEnds.pop()?.(text);
      return;
    }
    // A paragraph within a paragraph is no OpenDocument: its words are the outer one's, so no number moves.
    const outer = holder.paragraphs.at(-1);
    if (outer !== undefined) {
      if (text !== "") outer.exact(text);
      outer.picture ||= paragraph.picture;
      outer.box ||= paragraph.box;
      return;
    }
    const place = paraPlace(this.para);
    if (!isVisible(text)) {
      if (paragraph.picture && !paragraph.box) this.misses(place);
      return;
    }
    this.gathered.object();
    const table = this.openTables.at(-1);
    if (table !== undefined && table.cell !== undefined)
      this.elements.push({
        kind: "table-cell",
        place,
        text,
        cell: table.cell === null ? tablePlace(table.index) : tablePlace(table.index, table.cell),
      });
    else if (heading !== undefined) this.elements.push({ kind: "heading", place, text, level: heading });
    else this.elements.push({ kind: "body", place, text });
  }

  // ---- everything else ----

  protected override enter(name: string, attrs: Attributes): void {
    if (!this.inBody) {
      if (name !== "office:text") return;
      this.inBody = true;
      this.found = true;
      this.holders.push(this.body);
      return;
    }
    if (name === "office:text") {
      this.nested++;
      return;
    }
    if (name === "office:annotation") {
      this.opens(new Piece("comment", this.part, this.tracked ? null : this.here, unsigned()));
      this.apart++;
      return;
    }
    if (this.tracked) {
      this.declares(name, attrs);
      return;
    }
    if (name === "text:tracked-changes") {
      this.tracked = true;
      return;
    }
    if (name === "text:note") {
      const kind = attrs.get("note-class") === "endnote" ? "endnote" : "footnote";
      this.opens(new Piece(kind, this.part, this.here));
      this.apart++;
      return;
    }
    this.draws(name, attrs);
    if (LINKS.has(name)) this.linked(attrs.get("href"));
    else if (name.startsWith("table:")) this.tabled(name, attrs);
    else if (name === "text:bookmark" || name === "text:bookmark-start") {
      const bookmark = attrs.get("name");
      if (bookmark !== null && this.para >= 0 && !this.bookmarks.has(bookmark)) {
        this.gathered.object();
        this.bookmarks.set(bookmark, this.para);
      }
    } else if (name.startsWith("text:change")) this.marked(name, attrs.get("change-id"));
  }

  protected override leave(name: string): void {
    if (!this.inBody) return;
    if (name === "office:text") {
      if (this.nested > 0) {
        this.nested--;
        return;
      }
      this.inBody = false;
      this.holders.length = 0;
      return;
    }
    if (name === "office:annotation") {
      this.holders.pop();
      this.apart--;
      return;
    }
    if (this.tracked) {
      if (name === "text:tracked-changes") this.tracked = false;
      else if (name === "text:changed-region") this.region = null;
      else if (DECLARED.has(name) && this.opened.pop() === true) this.holders.pop();
      return;
    }
    if (name === "text:note") {
      this.holders.pop();
      this.apart--;
    } else if (SHAPES.has(name)) {
      const box = this.holders.pop();
      // A picture's own paragraphs are its caption, and most have none.
      if (box !== undefined && name !== "draw:image") this.pictured(box);
    } else if (name === "draw:frame") {
      const frame = this.frames.pop();
      // The picture beside an object is the object's own likeness.
      if (frame?.picture && !frame.object) this.pictures();
    } else if (name === "table:table") this.openTables.pop();
    else if (name === "table:table-cell" || name === "table:covered-table-cell") {
      const table = this.openTables.at(-1);
      if (table !== undefined) table.cell = undefined;
    }
  }

  private opens(piece: Piece): void {
    this.gathered.object();
    this.pieces.push(piece);
    this.holders.push(piece);
  }

  private draws(name: string, attrs: Attributes): void {
    if (name === "draw:frame") this.frames.push({ picture: false, object: false });
    const frame = this.frames.at(-1);
    if (name === "draw:object" || name === "draw:object-ole") {
      if (frame !== undefined) frame.object = true;
      this.gathered.object();
      const href = attrs.get("href");
      const at = this.place();
      if (href === null) this.missed.push({ code: "part-not-opened", at });
      else if (!this.objects.has(href)) this.objects.set(href, at);
      return;
    }
    if (!SHAPES.has(name)) return;
    if (name === "draw:image" && frame !== undefined) frame.picture = true;
    const paragraph = this.holder?.paragraphs.at(-1);
    if (paragraph !== undefined && name !== "draw:image") paragraph.box = true;
    this.opens(new Piece("text-box", this.part, this.here));
  }

  /** A picture stands here, in a paragraph, a piece or the body itself. */
  private pictures(): void {
    const { holder } = this;
    const paragraph = holder?.paragraphs.at(-1);
    if (holder instanceof Piece) holder.picture = true;
    else if (paragraph !== undefined) paragraph.picture = true;
    else this.misses(null);
  }

  /** A box whose only content is a picture is stated, at the paragraph it stands in. */
  private pictured(box: Holder): void {
    if (!(box instanceof Piece) || !box.picture || box.lines.some(isVisible)) return;
    this.misses(box.para === null ? null : paraPlace(box.para));
  }

  private misses(place: Element["place"] | null): void {
    this.gathered.object();
    this.missed.push({ code: "picture-unread", at: () => place });
  }

  private linked(href: string | null): void {
    if (href === null) return;
    this.gathered.object();
    this.gathered.text(href.length);
    this.links.push({ href, from: this.place() });
  }

  // ---- tables ----

  private tabled(name: string, attrs: Attributes): void {
    if (name === "table:table") {
      this.gathered.object();
      const table: Table = { index: this.tables.length, rows: 0, columns: 0, row: 0, column: 0, cell: undefined };
      const stated = attrs.get("name");
      if (stated !== null && !this.tableNames.has(stated)) this.tableNames.set(stated, table.index);
      this.tables.push(table);
      this.openTables.push(table);
      return;
    }
    const table = this.openTables.at(-1);
    if (table === undefined) return;
    if (name === "table:table-column") table.columns += repeated(attrs.get("number-columns-repeated"));
    else if (name === "table:table-row") {
      table.row = table.rows + 1;
      table.rows += repeated(attrs.get("number-rows-repeated"));
      table.column = 0;
    } else if (name === "table:table-cell" || name === "table:covered-table-cell") {
      const column = table.column + 1;
      table.cell = table.row > GRID_ROWS || column > GRID_COLUMNS ? null : cellName(table.row, column);
      table.column += repeated(attrs.get("number-columns-repeated"));
    }
  }

  /** The tables in the order they open, nested ones included, each repeat of a row or a column counted. */
  get tablesRead(): readonly TableRead[] {
    return this.tables.map((t) => ({
      place: tablePlace(t.index),
      rows: counted(t.rows),
      columns: t.columns === 0 ? null : counted(t.columns),
    }));
  }

  // ---- tracked changes ----

  private declares(name: string, attrs: Attributes): void {
    if (name === "text:changed-region") {
      this.region = attrs.get("id");
      return;
    }
    if (!DECLARED.has(name)) return;
    if (name === "office:change-info") {
      // What its author wrote of a change is a comment, signed as the change is.
      const change = this.holder instanceof Piece ? this.changes.at(-1) : undefined;
      if (change === undefined) this.holders.push(new Holder());
      else {
        change.comment ??= new Piece("comment", this.part, null, change.deleted.signed);
        this.holders.push(change.comment);
      }
      this.opened.push(true);
      return;
    }
    if (name === "text:format-change") {
      this.holders.push(new Holder());
      this.opened.push(true);
      return;
    }
    this.gathered.object();
    const deleted = new Piece("tracked-deletion", this.part, null, unsigned());
    this.changes.push({
      id: this.region,
      change: name === "text:deletion" ? "deletion" : "insertion",
      deleted,
      comment: null,
    });
    this.holders.push(deleted);
    this.opened.push(true);
  }

  private marked(name: string, id: string | null): void {
    if (id === null) return;
    const { holder } = this;
    if (name === "text:change-end") {
      const words = this.inserted.get(id);
      if (words === undefined) return;
      words.ended = true;
      this.running.delete(words);
      return;
    }
    if (!this.marks.has(id)) {
      this.gathered.object();
      this.marks.set(id, this.here);
    }
    if (name === "text:change-start" && holder !== null && !this.inserted.has(id)) {
      const words: Inserted = { holder, text: "", ended: false };
      this.inserted.set(id, words);
      this.running.add(words);
    }
  }

  protected override took(holder: Holder, text: string): void {
    for (const words of this.running) this.adds(words, holder, text);
  }

  // A change's words are kept once more for it, so they are counted again; and one is counted for each change running,
  // so no number of them makes the work grow past the limit. A piece within the change has its words for itself.
  private adds(words: Inserted, holder: Holder, text: string): void {
    const own = words.holder === holder;
    this.gathered.text(own ? Math.max(1, text.length) : 1);
    if (own) words.text += text;
  }
}

const DECLARED: ReadonlySet<string> = new Set([
  "text:insertion",
  "text:deletion",
  "text:format-change",
  "office:change-info",
]);
