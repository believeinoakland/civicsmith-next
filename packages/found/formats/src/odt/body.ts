// The body of an OpenDocument text: its paragraphs in order, table cells' included, each by its index from zero; the
// pieces that hang in it (notes, comments, text boxes) and the changes it tracks, each apart from the paragraph it
// stands in; its tables, its links and the places they name.

import type { TableRead } from "../../contract.ts";
import { owned } from "../docx/kept.ts";
import { type Change, Changes } from "../odf/changes.ts";
import { CHANGE_OBJECTS, type Into, type Reach } from "../odf/document.ts";
import { Hiding } from "../odf/hidden.ts";
import {
  type Drawn,
  Frames,
  Holder,
  LINKS,
  type Made,
  type Missed,
  type Paragraph,
  Piece,
  repeated,
  unsigned,
  Walk,
} from "../odf/walk.ts";
import type { Attributes } from "../office/scan.ts";
import { type Element, isVisible, Parted, paraPlace, tablePlace } from "../units.ts";

/** A table as it is walked: its number, its rows and columns so far, repeats included, and the cell open in it. */
type Table = {
  readonly index: number;
  rows: number;
  columns: number;
  row: number;
  column: number;
  /** The column of the cell open, `undefined` outside one. */
  cell: number | undefined;
  /** Whether a picture stands behind it or a part of it. */
  pictured: boolean;
};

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

/** The pieces that were units when content was first cited. One of them that stands in no other keeps the plain name of
 * its paragraph whatever else hangs there. */
const CITED_FIRST: ReadonlySet<string> = new Set(["text:note", "office:annotation", "draw:text-box"]);

// A figure repeats have carried past what a number holds exactly is no figure.
const counted = (n: number): number | null => (Number.isSafeInteger(n) ? n : null);

export class TextBody extends Walk {
  /** The body's paragraphs that hide some of their words. */
  readonly parted = new Parted();
  /** The pieces outside the body, in the order they open. */
  readonly pieces: Piece[] = [];
  /** Those of them that take their names after every other. */
  readonly later = new Set<Piece>();
  /** What is said of pictures, named apart from every other piece, and of tables, each with its table's number. */
  readonly pictureTexts = new Map<Piece, number | null>();
  readonly changes: Changes;
  /** The change in whose deleted words each comment on them stands. */
  readonly inChange = new Map<Piece, Change>();
  readonly links: Made[] = [];
  readonly missed: Missed[] = [];
  /** The place each embedded object is drawn at, by its member's name as the part writes it. */
  readonly objects = new Map<string, Drawn>();
  readonly tables: Table[] = [];
  /** How many tables it has, asked for or not. */
  tableCount = 0;
  /** The paragraph each bookmark stands in, and each named table. */
  readonly bookmarks = new Map<string, number>();
  readonly tableNames = new Map<string, number>();
  /** Whether the part holds the body of a text at all. */
  found = false;

  /** The place of a piece, once every piece has one. */
  private readonly placeOf: (piece: Piece) => Element["place"] | null;
  private readonly body = new Holder();
  private para = -1;
  private inBody = false;
  // Bodies within the body, which no file has: their ends are not its end.
  private nested = 0;
  // How many notes and comments are open: their paragraphs are none of the body's.
  private apart = 0;
  // How many of the pieces of `CITED_FIRST` are open.
  private citedFirst = 0;
  private readonly openTables: Table[] = [];
  private readonly frames = new Frames();
  private readonly headings: (number | null | undefined)[] = [];

  private readonly reach: Reach;
  private readonly tellsLink: Into["linked"];
  private readonly window: Into["window"];
  private readonly ofMasters: Into["styles"];
  // Made once the body begins, before which the part's own styles stand.
  private hiding: Hiding | null = null;

  constructor(
    part: string,
    gathered: ConstructorParameters<typeof Walk>[1],
    placeOf: TextBody["placeOf"],
    { window, styles, lists, reach, linked }: Into,
  ) {
    super(part, gathered, lists);
    this.window = window;
    this.ofMasters = this.others = styles;
    this.placeOf = placeOf;
    this.reach = reach;
    this.tellsLink = linked;
    this.changes = new Changes(
      gathered,
      this.holders,
      (kind, signed) => new Piece(kind, part, null, signed),
      reach.asks,
    );
  }

  /** The body's paragraphs, empty ones and those of its text boxes included. */
  get paragraphs(): number {
    return this.para + 1;
  }

  get reached(): number {
    return this.para + 1;
  }
  get declared(): number {
    return this.changes.count;
  }

  /** Whether what is named by this paragraph is asked for; what stands before any goes with the first. */
  asks(para: number | null): boolean {
    const at = para ?? 0;
    return at >= this.reach.from && at < this.reach.to;
  }
  /** The same of a change, by where it is marked. */
  asksChange({ id }: Change): boolean {
    const { reach, changes } = this;
    if (reach.asks === null) return true;
    const at = id === null ? undefined : changes.marks.get(id);
    return reach.unmarked ? at === undefined : at !== undefined && this.asks(at);
  }
  protected override get asked(): boolean {
    const { holder } = this;
    return holder instanceof Piece ? !holder.passing : this.asks(this.here);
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

  /** Whether a paragraph that opens here is one of the body's, with a number. */
  private get slots(): boolean {
    return !this.changes.declaring && this.apart === 0 && this.paragraphsOpen === 0;
  }

  protected override paragraphOpens(name: string, attrs: Attributes): Holder | null {
    const { holder } = this;
    // What a declaration of changes holds outside a change's own words is no text.
    if (holder === null || (!(holder instanceof Piece) && (holder !== this.body || this.changes.declaring)))
      return null;
    if (this.slots) {
      this.para++;
      if (holder instanceof Piece && this.unsettled.has(holder)) {
        holder.para = this.para;
        this.settles(holder);
      }
    }
    const level = attrs.get("outline-level")?.trim() ?? "";
    this.headings.push(name === "text:p" ? undefined : /^[1-9]\d{0,3}$/.test(level) ? Number(level) : null);
    if (holder instanceof Piece) this.lineEnds.push(this.lineOf(holder));
    this.changes.opened();
    return holder;
  }

  private readonly lineEnds: ((paragraph: Paragraph) => void)[] = [];

  protected override paragraphCloses(holder: Holder, paragraph: Paragraph): void {
    const heading = this.headings.pop();
    const { text } = paragraph;
    if (this.paragraphsOpen > 0) this.changes.closed();
    if (holder instanceof Piece) {
      this.lineEnds.pop()?.(paragraph);
      return;
    }
    // A paragraph within a paragraph is no OpenDocument: its words are the outer one's, so no number moves.
    const outer = holder.paragraphs.at(-1);
    if (outer !== undefined) {
      if (text !== "") outer.exact(text);
      outer.picture ||= paragraph.picture;
      // The fewer go to the more, since a file may put paragraphs in one another as deep as it likes.
      const [more, fewer] =
        (outer.rests?.size ?? 0) < (paragraph.rests?.size ?? 0)
          ? [paragraph.rests, outer.rests]
          : [outer.rests, paragraph.rests];
      for (const stretch of fewer ?? []) more?.add(stretch);
      outer.rests = more;
      return;
    }
    const { para } = this;
    // Its words are the window's to count, where that keeps them.
    this.gathered.release(0, text.length);
    if (paragraph.picture && this.asks(para)) this.misses(paraPlace(para));
    if (!isVisible(text)) return;
    this.hiding ??= new Hiding([this.styles, ...this.ofMasters]);
    const words = this.hiding.of(this.styles.rests(paragraph.rests));
    if (words === "part") this.parted.add(para);
    const { number } = paragraph;
    const more = { ...(words === "all" ? { hidden: true } : {}), ...(number === "" ? {} : { lead: number }) };
    const table = this.openTables.at(-1);
    if (table !== undefined && table.cell !== undefined) {
      const cell = { table: table.index, row: table.row, column: table.cell };
      this.window.take({ kind: "table-cell", para, text, cell, ...more });
    } else if (heading !== undefined) this.window.take({ kind: "heading", para, text, level: heading, ...more });
    else if (words === "all" || number !== "") this.window.take({ kind: "body", para, text, ...more });
    else this.window.take({ kind: "body", para, text });
  }

  // ---- everything else ----

  protected override enter(name: string, attrs: Attributes): void {
    if (!this.inBody) {
      if (name !== "office:text") {
        this.styles.see(name, attrs, (chars) => this.gathered.text(chars));
        return;
      }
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
      // One within a change's declaration is that change's.
      const within = this.changes.declaring ? this.holder : null;
      const piece = new Piece("comment", this.part, within === null ? this.here : null, unsigned());
      this.opens(name, piece, within);
      const { declaredLast } = this.changes;
      if (within !== null && !piece.passing && declaredLast !== null) this.inChange.set(piece, declaredLast);
      this.apart++;
      this.changes.remarks++;
      return;
    }
    if (this.changes.declaring) {
      this.changes.enter(name, attrs);
      this.frames.enter(name);
      const { holder } = this;
      if (holder instanceof Piece && name.startsWith("draw:") && this.behind(name, attrs)) holder.picture = true;
      if ((name === "draw:object" || name === "draw:object-ole") && holder instanceof Piece)
        // What a deletion drew is at the paragraph it is marked at, known at the end.
        this.object(attrs.get("href"), () => (holder.para === null ? null : paraPlace(holder.para)));
      return;
    }
    if (name === "text:tracked-changes") {
      this.changes.declaring = true;
      return;
    }
    if (name === "text:note") {
      const kind = attrs.get("note-class") === "endnote" ? "endnote" : "footnote";
      this.opens(name, new Piece(kind, this.part, this.here));
      this.apart++;
      return;
    }
    this.draws(name, attrs);
    if (LINKS.has(name)) this.linked(attrs.get("href"));
    else if (name.startsWith("table:")) this.tabled(name, attrs);
    else if (name === "text:bookmark" || name === "text:bookmark-start") {
      const bookmark = attrs.get("name");
      if (
        bookmark !== null &&
        this.para >= 0 &&
        !this.bookmarks.has(bookmark) &&
        this.reach.names?.has(bookmark) !== false
      ) {
        this.keeps(bookmark);
        this.bookmarks.set(bookmark, this.para);
      }
    } else if (name.startsWith("text:change")) {
      const id = attrs.get("change-id");
      this.changes.mark(name, id, this.here);
      const { marked } = this.reach;
      if (marked === null || id === null || marked.has(id) || !this.asks(this.here)) return;
      this.gathered.spend(CHANGE_OBJECTS, id.length);
      marked.add(owned(id));
    }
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
      this.closes(name);
      this.apart--;
      this.changes.remarks--;
      return;
    }
    if (this.changes.declaring) {
      // A picture among deleted words is stated with them, wherever the change turns out to be marked.
      const { holder } = this;
      if (this.frames.leave(name) && holder instanceof Piece) holder.picture = true;
      if (name === "text:deletion" && holder !== null) this.pictured(holder);
      this.changes.leave(name);
      return;
    }
    if (name === "text:note") {
      this.closes(name);
      this.apart--;
    } else if (SHAPES.has(name)) {
      this.closes(name);
    } else if (this.frames.leave(name)) this.pictures();
    else if (name === "table:table") this.openTables.pop();
    else if (name === "table:table-cell" || name === "table:covered-table-cell") {
      const table = this.openTables.at(-1);
      if (table !== undefined) table.cell = undefined;
    }
  }

  protected override described(text: string, table: boolean): void {
    if (!this.inBody || (this.changes.declaring ? !this.asked : !this.asks(this.here))) return;
    this.gathered.object();
    const piece = new Piece("picture-text", this.part, this.changes.declaring ? null : this.here);
    piece.lines.push(text);
    piece.cover = this.cover();
    this.pieces.push(piece);
    this.pictureTexts.set(piece, table ? (this.openTables.at(-1)?.index ?? null) : null);
  }

  /** A piece opens, `within` the declaration of a change, or null. */
  private opens(name: string, piece: Piece, within: Holder | null = null): void {
    const later = !CITED_FIRST.has(name) || this.citedFirst > 0;
    if (CITED_FIRST.has(name)) this.citedFirst++;
    this.holders.push(piece);
    const settled = within !== null || !this.slots;
    if (within !== null) piece.passing = within.passing;
    else piece.passing = settled ? !this.asks(piece.para) : (piece.para ?? 0) >= this.reach.to;
    if (piece.passing) return;
    // With what is made of it, its place, its words and who signed it, it has the memory of five paragraphs.
    this.gathered.spend(5, 0);
    if (later) this.later.add(piece);
    this.pieces.push(piece);
    if (!settled) this.unsettled.set(piece, { links: this.links.length, missed: this.missed.length });
  }

  // The pieces that a paragraph of their own may yet name, one after the paragraph they open at, and what was kept
  // before each.
  private readonly unsettled = new Map<Piece, { readonly links: number; readonly missed: number }>();

  /** A piece has its paragraph: one that is not asked for is let go. */
  private settles(piece: Piece): void {
    const before = this.unsettled.get(piece);
    if (before === undefined) return;
    this.unsettled.delete(piece);
    if (this.asks(piece.para)) return;
    piece.passing = true;
    this.gathered.release(3, 0);
    this.later.delete(piece);
    this.pieces.splice(this.pieces.lastIndexOf(piece), 1);
    this.gathered.release(2 * (this.links.length - before.links + this.missed.length - before.missed), 0);
    this.links.length = before.links;
    this.missed.length = before.missed;
  }

  private closes(name: string): void {
    if (CITED_FIRST.has(name)) this.citedFirst--;
    const piece = this.holders.pop();
    piece?.closes();
    if (piece instanceof Piece) this.settles(piece);
    // A picture's own paragraphs are its caption, and most have none.
    if (piece !== undefined && name !== "draw:image") this.pictured(piece);
  }

  private draws(name: string, attrs: Attributes): void {
    this.frames.enter(name);
    if ((name.startsWith("draw:") || name === "text:section") && this.behind(name, attrs)) this.pictures();
    if (name === "draw:object" || name === "draw:object-ole") {
      this.object(attrs.get("href"), this.place());
      return;
    }
    if (!SHAPES.has(name)) return;
    const box = new Piece("text-box", this.part, this.here);
    box.cover = this.cover();
    this.opens(name, box);
  }

  /** An object drawn: one with no address is written in the markup itself. */
  private object(href: string | null, at: Drawn["at"]): void {
    if (href !== null) this.drawn(href, at);
    else if (this.asked) {
      this.gathered.object();
      this.missed.push({ code: "part-not-opened", at });
    }
  }
  private drawn(href: string, at: Drawn["at"]): void {
    if (this.objects.has(href)) return;
    this.keeps(href);
    this.objects.set(href, { at, cover: this.cover() });
  }

  protected override shown(holder: Holder, paragraph: Paragraph): void {
    (holder instanceof Piece ? holder : paragraph).picture = true;
  }

  /** A picture stands here, in a paragraph, a piece or the body itself. */
  private pictures(): void {
    const { holder } = this;
    const paragraph = holder?.paragraphs.at(-1);
    if (holder instanceof Piece) holder.picture = true;
    else if (paragraph !== undefined) paragraph.picture = true;
    else if (this.asks(this.here)) this.misses(null);
  }

  /** A piece that shows a picture is stated, at the paragraph it hangs at. */
  private pictured(piece: Holder): void {
    // One of a tracked change has its paragraph at the end, where that change is told to be asked for or not.
    if (!(piece instanceof Piece) || piece.passing || !piece.picture) return;
    this.gathered.object();
    const at: Missed["at"] = () => (piece.para === null ? null : paraPlace(piece.para));
    const change = this.changes.declaring ? this.changes.declaredLast : null;
    const asked = change === null ? {} : { asked: () => this.asksChange(change) };
    this.missed.push({ code: "picture-unread", at, ...asked });
  }

  private misses(place: Element["place"] | null): void {
    this.gathered.object();
    this.missed.push({ code: "picture-unread", at: () => place });
  }

  private linked(href: string | null): void {
    if (href === null) return;
    this.tellsLink(href);
    if (!this.asked) return;
    this.keeps(href);
    this.links.push({ href: owned(href), from: this.place() });
  }

  // ---- tables ----

  private tabled(name: string, attrs: Attributes): void {
    this.tableOpens(name, attrs);
    const table = this.openTables.at(-1);
    if (table === undefined || table.pictured || !this.behind(name, attrs)) return;
    table.pictured = true;
    if (this.asks(this.here)) this.misses(tablePlace(table.index));
  }

  private tableOpens(name: string, attrs: Attributes): void {
    if (name === "table:table") {
      const table: Table = {
        index: this.tableCount++,
        rows: 0,
        columns: 0,
        row: 0,
        column: 0,
        cell: undefined,
        pictured: false,
      };
      const stated = attrs.get("name");
      if (stated !== null && !this.tableNames.has(stated) && this.reach.names?.has(stated) !== false) {
        this.keeps(stated);
        this.tableNames.set(stated, table.index);
      }
      if (this.asks(this.here)) {
        this.gathered.object();
        this.tables.push(table);
      }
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
      table.cell = column;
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

  protected override took(_holder: Holder, text: string): void {
    this.changes.took(text);
  }
}
