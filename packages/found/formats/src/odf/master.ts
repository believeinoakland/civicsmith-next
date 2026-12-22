// The text of an OpenDocument part's master pages, in `styles.xml`: a text document's headers and footers, and what a
// deck's masters carry behind its slides.

import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import { isVisible } from "../units.ts";
import { DECK_NO_TEXT, type Holder, LINKS, type Made, type Paragraph, Piece, Walk } from "./walk.ts";

const RUNNING = /^(?:style|loext):((header|footer)(?:-left|-first)?)$/;

/** A piece of a master page: named by its page and what it is there. */
export class MasterPiece extends Piece {
  readonly name: string;
  constructor(kind: "header" | "footer" | "master-text", part: string, name: string) {
    super(kind, part, null);
    this.name = name;
  }
  /** Its paragraphs that show something: a master is mostly empty ones, and fields each page fills in. */
  override get text(): string {
    return this.lines.filter(isVisible).join("\n");
  }
}

export class Masters extends Walk {
  readonly pieces: MasterPiece[] = [];
  readonly links: Made[] = [];
  private readonly deck: boolean;
  private readonly placeOf: (piece: Piece) => ReturnType<Made["from"]>;
  private page: string | null = null;
  private readonly lineEnds: ((text: string) => void)[] = [];
  constructor(part: string, gathered: Gathered, deck: boolean, placeOf: Masters["placeOf"]) {
    super(part, gathered, deck ? DECK_NO_TEXT : undefined);
    this.deck = deck;
    this.placeOf = placeOf;
  }

  protected override enter(name: string, attrs: Attributes): void {
    const { deck, part } = this;
    if (name === "style:master-page" || (deck && name === "style:handout-master")) {
      this.page = attrs.get("name") ?? (name === "style:master-page" ? "master" : "handout");
      if (deck) this.opens(new MasterPiece("master-text", part, `${this.page} (master)`));
      return;
    }
    const running = deck || this.page === null ? null : RUNNING.exec(name);
    if (running !== null)
      this.opens(
        new MasterPiece(running[2] === "header" ? "header" : "footer", part, `${this.page} (${running[1] ?? ""})`),
      );
    const { holder } = this;
    if (!LINKS.has(name) || !(holder instanceof Piece)) return;
    const href = attrs.get("href");
    if (href === null) return;
    this.gathered.object();
    this.gathered.text(href.length);
    this.links.push({ href, from: () => this.placeOf(holder) });
  }

  protected override leave(name: string): void {
    if (name === "style:master-page" || (this.deck && name === "style:handout-master")) {
      this.page = null;
      this.holders.length = 0;
    } else if (!this.deck && RUNNING.test(name)) this.holders.pop();
  }

  private opens(piece: MasterPiece): void {
    this.gathered.object();
    this.pieces.push(piece);
    this.holders.push(piece);
  }

  protected override paragraphOpens(): Holder | null {
    const { holder } = this;
    if (holder !== null) this.lineEnds.push(this.lineOf(holder));
    return holder;
  }

  protected override paragraphCloses(_holder: Holder, paragraph: Paragraph): void {
    this.lineEnds.pop()?.(paragraph.text);
  }
}
