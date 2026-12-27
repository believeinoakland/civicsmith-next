// The text of an OpenDocument part's master pages, in `styles.xml`: a text document's headers and footers, and what a
// deck's masters carry behind its slides; and apart from it the comments and tracked changes that stand in them.

import type { DocumentLink, UnitKind, UnreadCode } from "../../contract.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import { type CellAt, isVisible, joined, NOTHING, type Said, saidOf } from "../units.ts";
import { Changes } from "./changes.ts";
import { Frames, type Holder, LINKS, type Made, type Paragraph, Piece, type Signed, unsigned, Walk } from "./walk.ts";

const lineSaid = (text: string, number: string | undefined, cell: CellAt | undefined): Said =>
  saidOf([text], new Map(number === undefined ? [] : [[0, number]]), new Map(cell === undefined ? [] : [[0, cell]]));

const RUNNING = /^(?:style|loext):((header|footer)(?:-left|-first)?)$/;

/** A piece of a master page: named by its page and what it is there. */
export class MasterPiece extends Piece {
  readonly name: string;
  constructor(kind: UnitKind, part: string, name: string, signed: Signed | null = null) {
    super(kind, part, null, signed);
    this.name = name;
  }
  /** Its paragraphs. Of a page's own text, those that show something: a master is mostly empty ones, and fields each
   * page fills in. */
  override get said(): Said {
    if (this.signed !== null) return super.said;
    const said = (line: string, k: number) => lineSaid(line, this.numbers.get(k), this.cells.get(k));
    return joined(this.lines.map((line, k) => (isVisible(line) ? said(line, k) : NOTHING)));
  }
}

export class Masters extends Walk {
  readonly pieces: MasterPiece[] = [];
  readonly changes: Changes;
  readonly links: Made[] = [];
  /** What was not read, and the piece it stands in; null for what is behind a whole page. */
  readonly missed: { readonly code: UnreadCode; readonly in: MasterPiece | null }[] = [];
  /** The piece each embedded object is drawn in, by its member's name as the part writes it. */
  readonly objects = new Map<string, MasterPiece>();
  /** The piece each bookmark stands in. */
  readonly bookmarks = new Map<string, MasterPiece>();
  /** Whether the part is one of a document's styles at all. */
  found = false;

  private readonly deck: boolean;
  private readonly placeOf: (piece: Piece) => DocumentLink["from"];
  // The master page's name, and the piece of its own text the walk stands in.
  private page: string | null = null;
  private own: MasterPiece | null = null;
  // The element that holds that text, and how many of its name are open within it, which no file has.
  private slot = "";
  private nested = 0;
  private readonly frames = new Frames();
  private readonly lineEnds: ((paragraph: Paragraph) => void)[] = [];
  constructor(part: string, gathered: Gathered, deck: boolean, placeOf: Masters["placeOf"]) {
    super(part, gathered, [], deck);
    this.deck = deck;
    this.placeOf = placeOf;
    this.changes = new Changes(gathered, this.holders, (kind, signed) =>
      this.piece(kind, kind === "comment" ? "comment" : "deletion", signed),
    );
  }

  private isPage(name: string): boolean {
    return name === "style:master-page" || (this.deck && name === "style:handout-master");
  }

  /** The piece of a master page the walk stands in. */
  private get here(): MasterPiece | null {
    const { holder } = this;
    return holder instanceof MasterPiece ? holder : this.own;
  }

  protected override enter(name: string, attrs: Attributes): void {
    if (name === "office:document-styles") this.found = true;
    if (this.own === null) {
      // What stands outside a page's text is no text of the document.
      this.styles.see(name, attrs, (chars) => this.gathered.text(chars));
      this.begins(name, attrs);
      return;
    }
    if (name === this.slot) {
      this.nested++;
      return;
    }
    if (name === "office:annotation") {
      this.holders.push(this.piece("comment", "comment", unsigned()));
      this.changes.remarks++;
      return;
    }
    if (this.changes.declaring) {
      this.changes.enter(name, attrs);
      this.frames.enter(name);
      this.backed(name, attrs);
      return;
    }
    if (name === "text:tracked-changes") {
      this.changes.declaring = true;
      return;
    }
    this.frames.enter(name);
    this.backed(name, attrs);
    const { here } = this;
    const href = attrs.get("href");
    if (LINKS.has(name) && href !== null && here !== null) {
      this.keeps(href);
      this.links.push({ href, from: () => this.placeOf(here) });
    } else if (name === "draw:object" || name === "draw:object-ole") this.drawn(href);
    else if (name === "text:bookmark" || name === "text:bookmark-start") {
      const bookmark = attrs.get("name");
      if (bookmark === null || here === null || this.bookmarks.has(bookmark)) return;
      this.keeps(bookmark);
      this.bookmarks.set(bookmark, here);
    } else if (name.startsWith("text:change")) this.changes.mark(name, attrs.get("change-id"), null);
  }

  private begins(name: string, attrs: Attributes): void {
    if (this.isPage(name)) {
      this.page = attrs.get("name") ?? (name === "style:master-page" ? "master" : "handout");
      this.keeps(this.page);
      if (this.deck) this.owns(name, "master-text", "master");
      if (!this.behind(name, attrs)) return;
      if (this.own !== null) this.own.picture = true;
      else {
        this.gathered.object();
        this.missed.push({ code: "picture-unread", in: null });
      }
      return;
    }
    const running = this.deck || this.page === null ? null : RUNNING.exec(name);
    if (running !== null) this.owns(name, running[2] === "header" ? "header" : "footer", running[1] ?? "");
  }

  protected override leave(name: string): void {
    if (this.own === null) {
      if (this.isPage(name)) this.page = null;
      return;
    }
    if (name === this.slot) {
      if (this.nested > 0) {
        this.nested--;
        return;
      }
      this.pictured(this.own);
      this.own = null;
      this.holders.length = 0;
      return;
    }
    if (name === "office:annotation") {
      this.pictured(this.holders.pop());
      this.changes.remarks--;
      return;
    }
    if (this.frames.leave(name) && this.here !== null) this.here.picture = true;
    if (!this.changes.declaring) return;
    if (name === "text:deletion") this.pictured(this.holder ?? undefined);
    this.changes.leave(name);
  }

  /** An element whose style puts a picture behind it is shown where the walk stands. */
  private backed(name: string, attrs: Attributes): void {
    if (this.here !== null && this.behind(name, attrs)) this.here.picture = true;
  }

  // ---- pieces ----

  private piece(kind: UnitKind, what: string, signed: Signed | null): MasterPiece {
    this.gathered.object();
    const name = this.own === null ? `${this.page} (${what})` : `${this.own.name.slice(0, -1)}, ${what})`;
    this.gathered.text(name.length);
    const piece = new MasterPiece(kind, this.part, name, signed);
    this.pieces.push(piece);
    return piece;
  }

  protected override described(text: string, table: boolean): void {
    if (this.own === null) return;
    const piece = this.piece("picture-text", table ? "table" : "picture", null);
    piece.lines.push(text);
    piece.cover = this.cover();
  }

  /** The page's own text begins, in the element `slot`. */
  private owns(slot: string, kind: UnitKind, what: string): void {
    this.slot = slot;
    this.own = this.piece(kind, what, null);
    this.holders.push(this.own);
  }

  private drawn(href: string | null): void {
    const { here } = this;
    if (here === null) return;
    this.keeps(href ?? "");
    if (href === null) this.missed.push({ code: "part-not-opened", in: here });
    else if (!this.objects.has(href)) this.objects.set(href, here);
  }

  /** A piece that shows a picture is stated. */
  private pictured(piece: Holder | undefined): void {
    if (!(piece instanceof MasterPiece) || !piece.picture) return;
    this.gathered.object();
    this.missed.push({ code: "picture-unread", in: piece });
  }

  // ---- paragraphs ----

  protected override paragraphOpens(): Holder | null {
    const { holder } = this;
    if (!(holder instanceof Piece) || (this.changes.declaring && holder === this.own)) return null;
    this.lineEnds.push(this.lineOf(holder));
    this.changes.opened();
    return holder;
  }

  protected override paragraphCloses(_holder: Holder, paragraph: Paragraph): void {
    this.lineEnds.pop()?.(paragraph);
    if (this.paragraphsOpen > 0) this.changes.closed();
  }

  protected override took(_holder: Holder, text: string): void {
    this.changes.took(text);
  }
}
