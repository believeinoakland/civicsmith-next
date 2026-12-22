// The slides of an OpenDocument deck, in the order the file holds them, which is the deck's own: each slide's shapes
// numbered as they open, its text outside its text boxes, and what hangs on it: its text boxes, its speaker notes and
// its comments; and the headers and footers the file states once for the slides that show them.

import type { Extent } from "@civicsmith/found-passages";
import type { UnitKind } from "../../contract.ts";
import { DECK_NO_TEXT, Holder, LINKS, type Made, type Missed, Paragraph, Piece, unsigned, Walk } from "../odf/walk.ts";
import type { Gathered } from "../office/parts.ts";
import type { Attributes } from "../office/scan.ts";
import { isVisible, slidePlace } from "../units.ts";

/** The drawings a slide's shapes are numbered over. A shape's number is part of the addresses of what is cited on it, so
 * the list does not change: another drawing's words are the slide's, under no number of their own. */
const NUMBERED: ReadonlySet<string> = new Set([
  "draw:frame",
  "draw:custom-shape",
  "draw:rect",
  "draw:ellipse",
  "draw:circle",
  "draw:line",
  "draw:polyline",
  "draw:polygon",
  "draw:path",
  "draw:connector",
  "draw:measure",
  "draw:caption",
  "draw:g",
  "draw:page-thumbnail",
  "draw:control",
  "draw:object",
  "draw:image",
]);

const RUNNING: ReadonlyMap<string, readonly [UnitKind, string]> = new Map([
  ["presentation:header-decl", ["header", "header"]],
  ["presentation:footer-decl", ["footer", "footer"]],
  ["presentation:date-time-decl", ["footer", "date"]],
]);

/** A shape's own words: the paragraphs in it that are in no shape within it. */
export class Shape extends Holder {
  /** Its number on the slide; `null` for the slide's words outside every numbered shape. */
  readonly number: number | null;
  /** Whether it is a frame that is no placeholder of the slide's layout: a text box in it is then a free one. */
  readonly frame: boolean;
  /** Whether it is a free text box. */
  box = false;
  /** Whether it draws an object or a table, whose likeness a picture beside it is. */
  object = false;
  constructor(number: number | null, frame: boolean) {
    super();
    this.number = number;
    this.frame = frame;
  }
}

/** The words of several shapes, one after another, those that hold none left out. */
export const textOf = (shapes: readonly Holder[]): string =>
  shapes
    .map((s) => s.text)
    .filter((t) => t !== "")
    .join("\n");

/** A slide's speaker notes: the words of its boxes, then those outside any. */
export class Notes extends Piece {
  readonly boxes: Holder[] = [];
  override get text(): string {
    return [textOf(this.boxes), this.lines.join("\n")].filter((t) => t !== "").join("\n");
  }
}

export type Slide = {
  readonly number: number;
  readonly hidden: boolean;
  readonly shapes: Shape[];
  /** How many shapes are numbered. */
  count: number;
  notes: Notes | null;
  readonly comments: Piece[];
};

type Around = { readonly href: string | null; placed: boolean };

export class Deck extends Walk {
  readonly slides: Slide[] = [];
  /** The headers and footers stated for the whole deck, and the name the slides ask each by. */
  readonly running: { readonly piece: Piece; readonly name: string }[] = [];
  readonly links: Made[] = [];
  readonly missed: Missed[] = [];
  readonly objects = new Map<string, () => Extent | null>();
  readonly names = new Map<string, number>();
  /** Whether the part holds the body of a deck at all. */
  found = false;

  private readonly placeOf: (piece: Piece) => Extent | null;
  private inBody = false;
  // Bodies within the body, which no file has: their ends are not its end.
  private nested = 0;
  private slide: Slide | null = null;
  // Whether a page's style hides it, by the style's name.
  private readonly hides = new Map<string, boolean>();
  private style: string | null = null;
  private readonly lineEnds: ((text: string) => void)[] = [];
  // Each link open, and those of them around shapes that no shape has opened in yet: the first to open is what such a
  // link is of.
  private readonly around: Around[] = [];
  private waiting: Around[] = [];
  private readonly pictures: number[] = [];

  constructor(part: string, gathered: Gathered, placeOf: Deck["placeOf"]) {
    super(part, gathered, DECK_NO_TEXT);
    this.placeOf = placeOf;
  }

  // ---- paragraphs ----

  protected override paragraphOpens(): Holder | null {
    let { holder } = this;
    const { slide } = this;
    if (holder === null) {
      if (slide === null) return null;
      // Words on the slide in no numbered shape are the slide's, where they stand among its shapes.
      holder = new Shape(null, false);
      this.gathered.object();
      slide.shapes.push(holder as Shape);
      this.loose = holder;
      this.holders.push(holder);
    }
    this.lineEnds.push(this.lineOf(holder));
    return holder;
  }

  private loose: Holder | null = null;

  protected override paragraphCloses(holder: Holder, paragraph: Paragraph): void {
    this.lineEnds.pop()?.(paragraph.text);
    if (holder === this.loose && holder.paragraphs.length === 0) {
      this.loose = null;
      this.holders.pop();
    }
  }

  // ---- everything else ----

  protected override enter(name: string, attrs: Attributes): void {
    if (!this.inBody) {
      this.styled(name, attrs);
      return;
    }
    if (name === "office:presentation") {
      this.nested++;
      return;
    }
    const running = RUNNING.get(name);
    if (running !== undefined && this.slide === null) {
      const [kind, what] = running;
      this.gathered.object();
      const piece = new Piece(kind, this.part, null);
      this.running.push({ piece, name: `${attrs.get("name") ?? what} (${what})` });
      this.holders.push(piece);
      this.reopen(piece);
      return;
    }
    if (name === "draw:page") {
      this.paged(attrs);
      return;
    }
    const { slide } = this;
    if (slide === null) return;
    if (name === "presentation:notes") {
      this.gathered.object();
      slide.notes ??= new Notes("speaker-note", this.part, null);
      this.holders.push(slide.notes);
      return;
    }
    const { notes } = slide;
    if (name === "office:annotation") {
      this.gathered.object();
      const comment = new Piece("comment", this.part, null, unsigned());
      slide.comments.push(comment);
      this.holders.push(comment);
      return;
    }
    if (LINKS.has(name) || name === "presentation:event-listener") {
      this.linked(name, attrs);
      return;
    }
    // The shapes of a slide's notes have no number of the slide's; a box of them is a box of the notes.
    if (notes !== null && this.holders[0] === notes) {
      if (name !== "draw:text-box") return;
      const box = new Holder();
      this.gathered.object();
      notes.boxes.push(box);
      this.holders.push(box);
      return;
    }
    this.shaped(name, attrs, slide);
  }

  protected override leave(name: string): void {
    if (!this.inBody) {
      if (name === "style:style") this.style = null;
      return;
    }
    if (name === "office:presentation") {
      if (this.nested > 0) this.nested--;
      else this.inBody = false;
      return;
    }
    if (RUNNING.has(name) && this.slide === null) {
      const piece = this.holders.pop();
      const words = piece?.paragraphs.pop();
      if (piece !== undefined && words !== undefined) {
        piece.lines.push(words.text);
        this.paragraphsOpen--;
      }
      return;
    }
    if (name === "draw:page") {
      this.turned();
      return;
    }
    const { slide } = this;
    if (slide === null) return;
    if (name === "presentation:notes" || name === "office:annotation") this.holders.pop();
    else if (name === "text:a" || name === "draw:a") {
      const link = this.around.pop();
      if (link === undefined || link.placed) return;
      this.waiting.pop();
      if (link.href !== null) this.links.push({ href: link.href, from: this.place() });
    } else if (slide.notes !== null && this.holders[0] === slide.notes) {
      if (name === "draw:text-box") this.holders.pop();
    } else if (NUMBERED.has(name)) this.holders.pop();
  }

  /** A declaration's words stand in it with no paragraph of their own. */
  private reopen(piece: Piece): void {
    piece.paragraphs.push(new Paragraph());
    this.paragraphsOpen++;
  }

  private styled(name: string, attrs: Attributes): void {
    if (name === "office:presentation") {
      this.inBody = true;
      this.found = true;
    } else if (name === "style:style" && attrs.get("family") === "drawing-page") this.style = attrs.get("name");
    else if (name === "style:drawing-page-properties" && this.style !== null) {
      const visibility = attrs.get("visibility");
      if (visibility === null) return;
      this.gathered.object();
      this.hides.set(this.style, visibility === "hidden");
    }
  }

  private paged(attrs: Attributes): void {
    // A page within a page is no deck: it ends the one it stands in.
    this.turned();
    this.gathered.object();
    const own = attrs.get("visibility");
    const hidden = own === null ? this.hides.get(attrs.get("style-name") ?? "") === true : own === "hidden";
    const number = this.slides.length + 1;
    const slide: Slide = { number, hidden, shapes: [], count: 0, notes: null, comments: [] };
    this.slides.push(slide);
    this.slide = slide;
    const name = attrs.get("name");
    if (name !== null && !this.names.has(name)) this.names.set(name, number);
  }

  private turned(): void {
    const { slide } = this;
    if (slide === null) return;
    // A slide that shows nothing but pictures is one whose text, if it has any, is unread.
    if (this.pictures.length > 0 && !slide.shapes.some((s) => isVisible(s.text)))
      for (const shape of this.pictures) {
        const place = slidePlace(slide.number, shape);
        this.gathered.object();
        this.missed.push({ code: "picture-unread", at: () => place });
      }
    this.pictures.length = 0;
    this.around.length = 0;
    this.waiting = [];
    this.holders.length = 0;
    this.slide = null;
  }

  private shaped(name: string, attrs: Attributes, slide: Slide): void {
    const within = this.holder;
    if (name === "draw:text-box") {
      if (within instanceof Shape && within.frame) within.box = true;
      return;
    }
    if (NUMBERED.has(name)) {
      this.gathered.object();
      const shape = new Shape(slide.count++, name === "draw:frame" && attrs.get("class") === null);
      slide.shapes.push(shape);
      if (this.waiting.length > 0) {
        const place = slidePlace(slide.number, shape.number);
        for (const link of this.waiting) {
          link.placed = true;
          if (link.href !== null) this.links.push({ href: link.href, from: () => place });
        }
        this.waiting = [];
      }
      this.holders.push(shape);
    }
    if (name === "draw:object" || name === "draw:object-ole") {
      if (within instanceof Shape) within.object = true;
      const href = attrs.get("href");
      const place = slidePlace(slide.number, within instanceof Shape ? within.number : null);
      this.gathered.object();
      if (href === null) this.missed.push({ code: "part-not-opened", at: () => place });
      else if (!this.objects.has(href)) this.objects.set(href, () => place);
    } else if (name === "draw:image" && within instanceof Shape) {
      // A picture beside an object or a table is that one's own likeness.
      if (!within.object && within.number !== null) this.pictures.push(within.number);
    } else if (name === "table:table" && within instanceof Shape) within.object = true;
  }

  // ---- links ----

  /** The place of what stands here: the innermost shape, the piece whose words these are, or the slide. */
  private place(): Made["from"] {
    const { slide } = this;
    const number = slide?.number ?? 1;
    const notes = slide?.notes ?? null;
    const outer = this.holders[0];
    const piece = outer instanceof Piece ? outer : null;
    if (piece !== null) {
      const place = slidePlace(number);
      return () => this.placeOf(piece === notes ? notes : piece) ?? place;
    }
    const shape = this.holders.findLast((h) => h instanceof Shape && h.number !== null);
    const place = slidePlace(number, shape instanceof Shape ? shape.number : null);
    return () => place;
  }

  private linked(name: string, attrs: Attributes): void {
    const href = attrs.get("href");
    // What a click on a shape does is a link where it shows a slide or a document.
    const follows = name !== "presentation:event-listener" || attrs.get("action") === "show";
    if (href !== null && follows) {
      this.gathered.object();
      this.gathered.text(href.length);
    }
    const opens = name === "text:a" || name === "draw:a";
    // Words are a link where they stand; a link outside a paragraph is of the shape it wraps.
    const wraps = opens && this.paragraphsOpen === 0;
    if (opens) {
      const link = { href, placed: !wraps };
      this.around.push(link);
      if (wraps) this.waiting.push(link);
    }
    if (href !== null && follows && !wraps) this.links.push({ href, from: this.place() });
  }
}
